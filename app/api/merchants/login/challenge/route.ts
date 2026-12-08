// app/api/merchants/login/challenge/route.ts
import { randomBytes } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import type { PoolClient } from 'pg';
import pool from '@/lib/db';
import {
  LOGIN_CHALLENGE_TTL_SECONDS,
  MAX_OPEN_CHALLENGES,
  buildLoginTypedData,
  normalizeWalletAddress,
} from '@/lib/wallet-login';
import { getLoginChainId } from '@/lib/wallet-login-server';

const fail = (status: number, error: string) =>
  NextResponse.json({ success: false, error }, { status });

/**
 * Step one of wallet login: issues a single-use message for the wallet to sign. It answers the same way
 * whether or not the wallet belongs to a merchant, so it cannot be used to find out who is registered.
 */
export async function POST(request: NextRequest) {
  let client: PoolClient | undefined;

  try {
    const body = await request.json().catch(() => ({}));
    const wallet = normalizeWalletAddress(typeof body?.walletAddress === 'string' ? body.walletAddress : '');
    if (!wallet) return fail(400, 'A valid wallet address is required');

    client = await pool.connect();

    await client.query(`DELETE FROM wallet_login_challenges WHERE expires_at < NOW() - INTERVAL '1 day'`);

    const open = await client.query(
      `SELECT COUNT(*)::int AS open
         FROM wallet_login_challenges
        WHERE wallet_address = $1 AND used_at IS NULL AND expires_at > NOW()`,
      [wallet]
    );
    if (open.rows[0].open >= MAX_OPEN_CHALLENGES) {
      return fail(429, 'Too many sign-in attempts. Wait a few minutes and try again.');
    }

    const nonce = `0x${randomBytes(16).toString('hex')}`;
    const expires = Math.floor(Date.now() / 1000) + LOGIN_CHALLENGE_TTL_SECONDS;

    await client.query(
      `INSERT INTO wallet_login_challenges (nonce, wallet_address, expires_at)
       VALUES ($1, $2, to_timestamp($3))`,
      [nonce, wallet, expires]
    );

    return NextResponse.json({
      success: true,
      nonce,
      typedData: buildLoginTypedData({ wallet, nonce, expires, chainId: getLoginChainId() }),
    });
  } catch (error) {
    console.error('Error issuing wallet login challenge:', error instanceof Error ? error.message : 'Unknown error');
    return fail(500, 'Failed to start wallet sign-in');
  } finally {
    client?.release();
  }
}
