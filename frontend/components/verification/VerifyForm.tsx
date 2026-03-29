"use client";

import { useState, useEffect, useRef } from "react";
import { useReadContract, useAccount } from "wagmi";
import { keccak256, toHex } from "viem";
import { SENSOR_SEAL_ABI } from "@/lib/contracts/abi";
import { CONTRACT_ADDRESS } from "@/lib/contracts/config";
import { logVerification } from "@/lib/supabase/queries";
import VerificationResult from "./VerificationResult";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

type InputMode = "json" | "hash";

const EXAMPLE_JSON = JSON.stringify(
  {
    deviceId: 0,
    type: "temperature",
    unit: "celsius",
    value: 22.5,
    timestamp: 1234567890,
  },
  null,
  2
);

export default function VerifyForm() {
  const [mode, setMode] = useState<InputMode>("json");
  const [jsonInput, setJsonInput] = useState("");
  const [hashInput, setHashInput] = useState("");
  const [queryHash, setQueryHash] = useState<`0x${string}` | undefined>();
  const [computedHash, setComputedHash] = useState<string>("");
  const { address } = useAccount();
  const loggedRef = useRef<string | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
  } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "verifyReading",
    args: queryHash ? [queryHash] : undefined,
    query: { enabled: !!queryHash },
  });

  function handleVerify() {
    if (mode === "hash") {
      const trimmed = hashInput.trim();
      if (trimmed.startsWith("0x") && trimmed.length === 66) {
        setQueryHash(trimmed as `0x${string}`);
        setComputedHash(trimmed);
      }
    } else {
      try {
        const parsed = JSON.parse(jsonInput);
        const sorted = JSON.stringify(
          parsed,
          Object.keys(parsed).sort()
        );
        const hash = keccak256(toHex(sorted));
        setQueryHash(hash);
        setComputedHash(hash);
      } catch {
        // JSON parse error handled by UI
      }
    }
  }

  function loadExample() {
    setMode("json");
    setJsonInput(EXAMPLE_JSON);
  }

  const hasResult = !!queryHash && !!data && !isLoading;

  // Log verification to Supabase
  useEffect(() => {
    if (hasResult && computedHash && loggedRef.current !== computedHash) {
      loggedRef.current = computedHash;
      logVerification({
        data_hash: computedHash,
        verified_by: address,
        result: data[0],
      });
    }
  }, [hasResult, computedHash, address, data]);

  return (
    <div className="space-y-6">
      {/* Mode Selector */}
      <div className="flex gap-1 bg-navy-lighter rounded-lg p-1">
        <button
          onClick={() => setMode("json")}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition ${
            mode === "json"
              ? "bg-electric text-white"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Paste JSON Data
        </button>
        <button
          onClick={() => setMode("hash")}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition ${
            mode === "hash"
              ? "bg-electric text-white"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Paste Hash Directly
        </button>
      </div>

      {/* Input Area */}
      {mode === "json" ? (
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Sensor Reading JSON
          </label>
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='{"deviceId": 0, "type": "temperature", "value": 22.5, ...}'
            rows={8}
            className="w-full px-4 py-3 bg-navy-lighter border border-gray-700 rounded-lg text-white font-mono text-sm placeholder-gray-600 focus:outline-none focus:border-electric transition resize-none"
          />
          {jsonInput && (() => {
            try {
              JSON.parse(jsonInput);
              return null;
            } catch {
              return (
                <p className="text-failed text-xs mt-1">Invalid JSON</p>
              );
            }
          })()}
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Data Hash (bytes32)
          </label>
          <input
            type="text"
            value={hashInput}
            onChange={(e) => setHashInput(e.target.value)}
            placeholder="0x..."
            className="w-full px-4 py-3 bg-navy-lighter border border-gray-700 rounded-lg text-white font-mono text-sm placeholder-gray-600 focus:outline-none focus:border-electric transition"
          />
          {hashInput &&
            !(
              hashInput.trim().startsWith("0x") &&
              hashInput.trim().length === 66
            ) && (
              <p className="text-failed text-xs mt-1">
                Hash must be 66 characters starting with 0x
              </p>
            )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleVerify}
          disabled={
            isLoading ||
            (mode === "json" && !jsonInput.trim()) ||
            (mode === "hash" && !hashInput.trim())
          }
          className="px-6 py-3 bg-electric text-white font-medium rounded-lg hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="sm" />
              Checking...
            </>
          ) : (
            "Verify On-Chain"
          )}
        </button>
        <button
          onClick={loadExample}
          className="px-4 py-3 text-sm border border-gray-600 text-gray-400 rounded-lg hover:border-electric hover:text-electric transition"
        >
          Try an example
        </button>
      </div>

      {/* Computed Hash Preview (JSON mode) */}
      {mode === "json" && computedHash && queryHash && (
        <div>
          <p className="text-xs text-gray-500 mb-1">Computed Hash</p>
          <p className="text-electric font-mono text-sm truncate">
            {computedHash}
          </p>
        </div>
      )}

      {/* Result */}
      {isLoading && (
        <div className="flex items-center gap-3 text-gray-400">
          <LoadingSpinner size="md" />
          <span>Querying blockchain...</span>
        </div>
      )}

      {isError && (
        <div className="p-4 bg-failed/10 border border-failed/30 rounded-lg">
          <p className="text-failed text-sm">
            Error querying contract: {error?.message.slice(0, 200)}
          </p>
        </div>
      )}

      {hasResult && (
        <VerificationResult
          exists={data[0]}
          attestation={data[0] ? data[1] : undefined}
          hash={computedHash}
        />
      )}
    </div>
  );
}
