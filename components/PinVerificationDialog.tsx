"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Lock, X } from "lucide-react";
import { PinField } from "@/components/auth/pin-field";
import { verifyPin } from "@/lib/wallet-auth-integration"; // Adjust import path

interface PinVerificationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (pin: string) => void; // Callback with verified plain PIN
  storedPinCode: string; // From privateinfo.pin_code
}

export const PinVerificationDialog: React.FC<PinVerificationDialogProps> = ({
  isOpen,
  onClose,
  onVerify,
  storedPinCode,
}) => {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async () => {
    if (!pin || pin.length < 4) {
      setError("Enter a valid PIN (4-32 characters)");
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const result = await verifyPin(pin, storedPinCode);
      if (result.success) {
        onVerify(pin); // Pass plain PIN to parent
        onClose();
      } else {
        setError(result.error || "Invalid PIN");
        setPin(""); // Clear input on failure
      }
    } catch (err) {
      setError("Verification failed. Try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center flex items-center justify-center">
            <Lock className="h-5 w-5 mr-2" />
            Enter Your PIN
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            Enter your 6-digit PIN to authorize this payment.
          </p>
          <PinField value={pin} onChange={setPin} label="Your 6-digit PIN" invalid={!!error} autoFocus />
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isVerifying}
            >
              <X className="h-4 w-4 mr-1" />
              Cancel
            </Button>
            <Button
              onClick={handleVerify}
              disabled={!pin || isVerifying}
              className="flex-1"
            >
              {isVerifying ? "Verifying..." : "Verify"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
