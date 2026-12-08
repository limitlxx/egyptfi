// app/api/merchants/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import type { PoolClient } from 'pg';
import pool from '@/lib/db';
import { decideLogin, type LoginCaller } from '@/lib/merchant-login';
import {
  buildLoginTypedData,
  isLoginNonce,
  normalizeWalletAddress,
  parseSignature,
} from '@/lib/wallet-login';
import {
  WalletLoginUnavailableError,
  claimChallenge,
  getLoginChainId,
  verifyLoginSignature,
} from '@/lib/wallet-login-server';

interface LoginRequest {
  email?: string;
  walletAddress?: string;
  /** Wallet login only: the felts returned by `account.signMessage`, and the nonce of the challenge signed. */
  signature?: unknown;
  nonce?: unknown;
}

const fail = (status: number, error: string) =>
  NextResponse.json({ success: false, error }, { status });

/** The caller's identity, read from the Clerk session on the server. Nothing in the body is trusted for this. */
async function readCaller(): Promise<LoginCaller> {
  const { userId } = await auth();
  if (!userId) return { clerkUserId: null, verifiedEmails: [] };

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const verifiedEmails = user.emailAddresses
    .filter((address) => address.verification?.status === 'verified')
    .map((address) => address.emailAddress);
  return { clerkUserId: userId, verifiedEmails };
}

export async function POST(request: NextRequest) {
  let client: PoolClient | undefined;

  try {
    const data: LoginRequest = await request.json().catch(() => ({}));
    const email = typeof data.email === 'string' ? data.email.trim() : '';
    const walletAddress = typeof data.walletAddress === 'string' ? data.walletAddress.trim() : '';

    if (!email && !walletAddress) {
      return fail(400, 'Email or wallet address is required');
    }
    const method = email ? 'email' : 'wallet';
    const wallet = method === 'wallet' ? normalizeWalletAddress(walletAddress) : null;
    const signature = method === 'wallet' ? parseSignature(data.signature) : null;
    if (method === 'wallet' && (!wallet || !signature || !isLoginNonce(data.nonce))) {
      return fail(400, 'Sign in with your wallet to continue');
    }

    const caller = await readCaller();
    if (method === 'email' && !caller.clerkUserId) {
      return fail(401, 'Sign in to continue');
    }

    client = await pool.connect();

    if (method === 'wallet' && wallet && signature && isLoginNonce(data.nonce)) {
      // The signature is the proof of ownership, so it is checked before any merchant is looked up.
      const expires = await claimChallenge(client, data.nonce, wallet);
      if (expires === null) {
        return fail(401, 'This sign-in request expired. Try again.');
      }
      let verified: boolean;
      try {
        const typedData = buildLoginTypedData({ wallet, nonce: data.nonce, expires, chainId: getLoginChainId() });
        verified = await verifyLoginSignature(typedData, signature, wallet);
      } catch (error) {
        if (error instanceof WalletLoginUnavailableError) {
          return fail(503, 'Wallet sign-in is not available right now. Try again later.');
        }
        throw error;
      }
      if (!verified) {
        return fail(401, "We couldn't verify your wallet signature. Make sure your account is deployed, then try again.");
      }
    }

    const merchantResult = await client.query(
      `SELECT
        id,
        wallet_address,
        business_name,
        business_email,
        webhook,
        business_logo,
        phone,
        is_verified,
        local_currency,
        clerk_user_id,
        created_at
       FROM merchants
       WHERE ${method === 'email' ? 'LOWER(business_email) = LOWER($1)' : "LOWER(REGEXP_REPLACE(wallet_address, '^0x0*', '')) = $1"}`,
      [method === 'email' ? email : (wallet as string).slice(2)]
    );

    if (merchantResult.rows.length === 0) {
      return fail(
        404,
        method === 'email'
          ? 'No merchant found with this email address'
          : 'No merchant found for this wallet address'
      );
    }

    const merchant = merchantResult.rows[0];

    const decision = decideLogin(method, merchant, caller);
    if (!decision.allowed) {
      return fail(decision.status, decision.error);
    }

    if (!merchant.is_verified) {
      return fail(403, 'Merchant account is not verified');
    }

    if (decision.linkClerkUser && caller.clerkUserId) {
      await client.query(
        `UPDATE merchants SET clerk_user_id = $1 WHERE id = $2 AND clerk_user_id IS NULL`,
        [caller.clerkUserId, merchant.id]
      );
    }

    const apiKeysResult = await client.query(
      `SELECT public_key
       FROM api_keys
       WHERE merchant_id = $1`,
      [merchant.id]
    );

    const testnetKey = apiKeysResult.rows.find(key => key.public_key.startsWith('pk_test_'));
    const mainnetKey = apiKeysResult.rows.find(key => key.public_key.startsWith('pk_live_'));

    if (!testnetKey || !mainnetKey) {
      return fail(500, 'API keys not found. Contact support or re-register.');
    }

    await client.query(
      `INSERT INTO merchant_activity_logs
       (merchant_id, activity_type, description, created_at)
       VALUES ($1, $2, $3, NOW())`,
      [merchant.id, 'login', `Successful ${method}-based login`]
    );

    return NextResponse.json({
      success: true,
      message: 'Login successful',
      merchant: {
        id: merchant.id,
        wallet_address: merchant.wallet_address,
        business_name: merchant.business_name,
        business_email: merchant.business_email,
        webhook: merchant.webhook,
        phone: merchant.phone,
        local_currency: merchant.local_currency,
        business_logo: merchant.business_logo,
        created_at: merchant.created_at,
        apikeys: {
          testnet: { public_key: testnetKey.public_key },
          mainnet: { public_key: mainnetKey.public_key },
        },
      },
    });
  } catch (error) {
    console.error('Error processing login:', error instanceof Error ? error.message : 'Unknown error');
    return fail(500, 'Failed to process login');
  } finally {
    client?.release();
  }
}
