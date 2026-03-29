"use client";

import { useReadContract, useAccount } from "wagmi";
import { SENSOR_SEAL_ABI } from "@/lib/contracts/abi";
import { CONTRACT_ADDRESS } from "@/lib/contracts/config";

export function useTotalDevices() {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "totalDevices",
  });
}

export function useTotalAttestations() {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "totalAttestations",
  });
}

export function useDeviceOwner(tokenId: bigint) {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "ownerOf",
    args: [tokenId],
  });
}

export function useDeviceTokenURI(tokenId: bigint) {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "tokenURI",
    args: [tokenId],
  });
}

export function useDeviceAttestationCount(tokenId: bigint) {
  return useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "getDeviceAttestationCount",
    args: [tokenId],
  });
}
