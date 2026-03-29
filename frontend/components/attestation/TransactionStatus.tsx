"use client";

import EtherscanLink from "@/components/ui/EtherscanLink";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

interface TransactionStatusProps {
  txHash?: `0x${string}`;
  isConfirming: boolean;
  isConfirmed: boolean;
  error: Error | null;
  blockNumber?: bigint;
  onRetry?: () => void;
}

export default function TransactionStatus({
  txHash,
  isConfirming,
  isConfirmed,
  error,
  blockNumber,
  onRetry,
}: TransactionStatusProps) {
  if (error) {
    return (
      <div className="p-4 bg-failed/10 border border-failed/30 rounded-lg">
        <p className="text-failed text-sm font-medium mb-1">
          Transaction Failed
        </p>
        <p className="text-failed/80 text-xs mb-3">
          {error.message.includes("User rejected")
            ? "Transaction was rejected in your wallet."
            : error.message.includes("Hash already attested")
              ? "This data hash has already been attested on-chain."
              : error.message.includes("Not device owner")
                ? "You are not the owner of this device."
                : error.message.slice(0, 200)}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="text-xs text-failed border border-failed/30 rounded px-3 py-1 hover:bg-failed/10 transition"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  if (txHash && isConfirming) {
    return (
      <div className="p-4 bg-pending/10 border border-pending/30 rounded-lg flex items-center gap-3">
        <LoadingSpinner size="sm" />
        <div>
          <p className="text-pending text-sm font-medium">
            Waiting for confirmation...
          </p>
          <EtherscanLink hash={txHash} />
        </div>
      </div>
    );
  }

  if (isConfirmed && txHash) {
    return (
      <div className="p-4 bg-verified/10 border border-verified/30 rounded-lg">
        <p className="text-verified font-medium mb-1">
          Reading attested on-chain!
        </p>
        <div className="flex items-center gap-4 text-sm">
          <EtherscanLink hash={txHash} />
          {blockNumber && (
            <span className="text-gray-500 font-mono text-xs">
              Block #{blockNumber.toString()}
            </span>
          )}
        </div>
      </div>
    );
  }

  return null;
}
