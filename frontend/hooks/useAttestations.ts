"use client";

import { useReadContract } from "wagmi";
import { SENSOR_SEAL_ABI } from "@/lib/contracts/abi";
import { CONTRACT_ADDRESS } from "@/lib/contracts/config";

export function useDeviceAttestations(tokenId: bigint) {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "getDeviceAttestations",
    args: [tokenId],
  });
}

export function useVerifyReading(dataHash: `0x${string}` | undefined) {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "verifyReading",
    args: dataHash ? [dataHash] : undefined,
    query: {
      enabled: !!dataHash,
    },
  });
}
