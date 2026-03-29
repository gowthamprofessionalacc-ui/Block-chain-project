"use client";

import { useEffect, useState } from "react";
import { useAccount, useReadContract, useReadContracts } from "wagmi";
import { SENSOR_SEAL_ABI } from "@/lib/contracts/abi";
import { CONTRACT_ADDRESS } from "@/lib/contracts/config";

export interface DeviceInfo {
  tokenId: number;
  owner: string;
  tokenURI: string;
  name: string;
  deviceType: string;
  location: string;
}

function parseTokenURI(tokenURI: string): {
  name: string;
  deviceType: string;
  location: string;
} {
  const defaults = { name: "Unknown Device", deviceType: "Sensor", location: "" };
  if (!tokenURI) return defaults;

  try {
    let json: string;
    if (tokenURI.startsWith("data:application/json;base64,")) {
      json = atob(tokenURI.replace("data:application/json;base64,", ""));
    } else {
      return defaults;
    }

    const parsed = JSON.parse(json);
    const attrs = parsed.attributes || [];
    const getAttr = (key: string) =>
      attrs.find((a: { trait_type: string; value: string }) => a.trait_type === key)?.value || "";

    return {
      name: parsed.name || defaults.name,
      deviceType: getAttr("Device Type") || defaults.deviceType,
      location: getAttr("Location") || defaults.location,
    };
  } catch {
    return defaults;
  }
}

export function useUserDevices() {
  const { address, isConnected } = useAccount();
  const [devices, setDevices] = useState<DeviceInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { data: totalDevices } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "totalDevices",
  });

  const count = totalDevices ? Number(totalDevices) : 0;

  // Build batch calls for ownerOf + tokenURI for all tokens
  const contracts = [];
  for (let i = 0; i < count; i++) {
    contracts.push({
      address: CONTRACT_ADDRESS,
      abi: SENSOR_SEAL_ABI,
      functionName: "ownerOf" as const,
      args: [BigInt(i)],
    });
    contracts.push({
      address: CONTRACT_ADDRESS,
      abi: SENSOR_SEAL_ABI,
      functionName: "tokenURI" as const,
      args: [BigInt(i)],
    });
  }

  const { data: results, isLoading: batchLoading } = useReadContracts({
    contracts: contracts as any,
    query: { enabled: count > 0 },
  });

  useEffect(() => {
    if (!results || !address || !isConnected) {
      setDevices([]);
      return;
    }

    setIsLoading(true);
    const userDevices: DeviceInfo[] = [];

    for (let i = 0; i < count; i++) {
      const ownerResult = results[i * 2];
      const uriResult = results[i * 2 + 1];

      if (ownerResult?.status !== "success" || uriResult?.status !== "success")
        continue;

      const owner = ownerResult.result as string;
      const tokenURI = uriResult.result as string;

      if (owner.toLowerCase() === address.toLowerCase()) {
        const metadata = parseTokenURI(tokenURI);
        userDevices.push({
          tokenId: i,
          owner,
          tokenURI,
          ...metadata,
        });
      }
    }

    setDevices(userDevices);
    setIsLoading(false);
  }, [results, address, isConnected, count]);

  return {
    devices,
    isLoading: batchLoading || isLoading,
    totalDevices: count,
  };
}

export function useAllDevices() {
  const [devices, setDevices] = useState<DeviceInfo[]>([]);

  const { data: totalDevices } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SENSOR_SEAL_ABI,
    functionName: "totalDevices",
  });

  const count = totalDevices ? Number(totalDevices) : 0;

  const contracts = [];
  for (let i = 0; i < count; i++) {
    contracts.push({
      address: CONTRACT_ADDRESS,
      abi: SENSOR_SEAL_ABI,
      functionName: "ownerOf" as const,
      args: [BigInt(i)],
    });
    contracts.push({
      address: CONTRACT_ADDRESS,
      abi: SENSOR_SEAL_ABI,
      functionName: "tokenURI" as const,
      args: [BigInt(i)],
    });
  }

  const { data: results, isLoading } = useReadContracts({
    contracts: contracts as any,
    query: { enabled: count > 0 },
  });

  useEffect(() => {
    if (!results) {
      setDevices([]);
      return;
    }

    const allDevices: DeviceInfo[] = [];

    for (let i = 0; i < count; i++) {
      const ownerResult = results[i * 2];
      const uriResult = results[i * 2 + 1];

      if (ownerResult?.status !== "success" || uriResult?.status !== "success")
        continue;

      const owner = ownerResult.result as string;
      const tokenURI = uriResult.result as string;
      const metadata = parseTokenURI(tokenURI);

      allDevices.push({
        tokenId: i,
        owner,
        tokenURI,
        ...metadata,
      });
    }

    setDevices(allDevices);
  }, [results, count]);

  return { devices, isLoading, totalDevices: count };
}
