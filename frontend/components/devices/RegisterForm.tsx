"use client";

import { useState, useEffect, useRef } from "react";
import {
  useWriteContract,
  useWaitForTransactionReceipt,
  useAccount,
  useReadContract,
} from "wagmi";
import { SENSOR_SEAL_ABI } from "@/lib/contracts/abi";
import { CONTRACT_ADDRESS } from "@/lib/contracts/config";
import { DEVICE_TYPES } from "@/lib/sensors";
import { saveDevice } from "@/lib/supabase/queries";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EtherscanLink from "@/components/ui/EtherscanLink";

export default function RegisterForm() {
  const { isConnected, address } = useAccount();
  const [name, setName] = useState("");
  const [deviceType, setDeviceType] = useState(DEVICE_TYPES[0]);
  const [location, setLocation] = useState("");
  const savedToSupabase = useRef(false);

  const {
    writeContract,
    data: txHash,
    isPending: isWriting,
    error: writeError,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash: txHash });

  // Read totalDevices to infer the token ID after confirmation
  const { data: totalDevices } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "totalDevices",
    query: { enabled: isConfirmed },
  });

  // Save to Supabase after on-chain confirmation
  useEffect(() => {
    if (isConfirmed && txHash && address && totalDevices && !savedToSupabase.current) {
      savedToSupabase.current = true;
      const tokenId = Number(totalDevices) - 1;
      saveDevice({
        token_id: tokenId,
        owner_address: address.toLowerCase(),
        name,
        device_type: deviceType,
        location,
        tx_hash: txHash,
      });
    }
  }, [isConfirmed, txHash, address, totalDevices, name, deviceType, location]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    // Build a simple metadata URI (in production, upload to IPFS first)
    const metadata = JSON.stringify({
      name,
      description: `SensorSeal device: ${name}`,
      attributes: [
        { trait_type: "Device Type", value: deviceType },
        { trait_type: "Location", value: location },
        { trait_type: "Registered", value: new Date().toISOString() },
      ],
    });
    const tokenURI = `data:application/json;base64,${btoa(metadata)}`;

    writeContract({
      address: CONTRACT_ADDRESS,
      abi: SENSOR_SEAL_ABI,
      functionName: "registerDevice",
      args: [tokenURI],
    });
  }

  if (!isConnected) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">
          Connect your wallet to register a device.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto space-y-6">
      {/* Device Name */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Device Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Warehouse Temp Sensor #1"
          className="w-full px-4 py-3 bg-navy-lighter border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-electric transition"
          required
        />
      </div>

      {/* Device Type */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Device Type
        </label>
        <select
          value={deviceType}
          onChange={(e) => setDeviceType(e.target.value as typeof deviceType)}
          className="w-full px-4 py-3 bg-navy-lighter border border-gray-700 rounded-lg text-white focus:outline-none focus:border-electric transition"
        >
          {DEVICE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* Location */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Location
        </label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g., Building A, Floor 3"
          className="w-full px-4 py-3 bg-navy-lighter border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-electric transition"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isWriting || isConfirming || !name.trim()}
        className="w-full py-3 bg-electric text-white font-medium rounded-lg hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isWriting || isConfirming ? (
          <>
            <LoadingSpinner size="sm" />
            {isWriting ? "Confirm in Wallet..." : "Waiting for confirmation..."}
          </>
        ) : (
          "Register Device (Mint NFT)"
        )}
      </button>

      {/* Status */}
      {writeError && (
        <div className="p-4 bg-failed/10 border border-failed/30 rounded-lg">
          <p className="text-failed text-sm">
            {writeError.message.includes("User rejected")
              ? "Transaction rejected by user."
              : writeError.message.slice(0, 200)}
          </p>
        </div>
      )}

      {txHash && !isConfirmed && (
        <div className="p-4 bg-pending/10 border border-pending/30 rounded-lg flex items-center gap-3">
          <LoadingSpinner size="sm" />
          <div>
            <p className="text-pending text-sm font-medium">
              Transaction pending...
            </p>
            <EtherscanLink hash={txHash} />
          </div>
        </div>
      )}

      {isConfirmed && txHash && (
        <div className="p-4 bg-verified/10 border border-verified/30 rounded-lg">
          <p className="text-verified font-medium mb-1">
            Device registered successfully!
          </p>
          <EtherscanLink hash={txHash} />
        </div>
      )}
    </form>
  );
}
