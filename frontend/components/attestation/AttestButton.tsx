"use client";

import { useEffect, useRef } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { SENSOR_SEAL_ABI } from "@/lib/contracts/abi";
import { CONTRACT_ADDRESS } from "@/lib/contracts/config";
import { saveSensorReading } from "@/lib/supabase/queries";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import TransactionStatus from "./TransactionStatus";

interface AttestButtonProps {
  deviceTokenId: number;
  dataHash: `0x${string}`;
  readingData?: Record<string, unknown>;
  disabled?: boolean;
}

export default function AttestButton({
  deviceTokenId,
  dataHash,
  readingData,
  disabled,
}: AttestButtonProps) {
  const savedToSupabase = useRef(false);

  const {
    writeContract,
    data: txHash,
    isPending: isWriting,
    error: writeError,
    reset,
  } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    data: receipt,
  } = useWaitForTransactionReceipt({ hash: txHash });

  // Save to Supabase after on-chain confirmation
  useEffect(() => {
    if (isConfirmed && txHash && receipt && !savedToSupabase.current) {
      savedToSupabase.current = true;
      saveSensorReading({
        token_id: deviceTokenId,
        data_hash: dataHash,
        reading_data: readingData || {},
        source: "simulator",
        attested: true,
        tx_hash: txHash,
        block_number: Number(receipt.blockNumber),
      });
    }
  }, [isConfirmed, txHash, receipt, deviceTokenId, dataHash, readingData]);

  function handleAttest() {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: SENSOR_SEAL_ABI,
      functionName: "attestReading",
      args: [BigInt(deviceTokenId), dataHash],
    });
  }

  return (
    <div className="space-y-4">
      <button
        onClick={handleAttest}
        disabled={disabled || isWriting || isConfirming || isConfirmed}
        className="w-full py-3 bg-verified text-white font-medium rounded-lg hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isWriting || isConfirming ? (
          <>
            <LoadingSpinner size="sm" />
            {isWriting ? "Confirm in Wallet..." : "Waiting for block..."}
          </>
        ) : isConfirmed ? (
          "Attested!"
        ) : (
          "Attest Reading On-Chain"
        )}
      </button>

      <TransactionStatus
        txHash={txHash}
        isConfirming={isConfirming}
        isConfirmed={isConfirmed}
        error={writeError}
        blockNumber={receipt?.blockNumber}
        onRetry={() => {
          reset();
          handleAttest();
        }}
      />
    </div>
  );
}
