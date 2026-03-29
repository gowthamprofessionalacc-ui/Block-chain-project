"use client";

import Link from "next/link";
import { useDeviceAttestationCount } from "@/hooks/useDevices";

interface DeviceCardProps {
  tokenId: number;
  name: string;
  deviceType: string;
  location: string;
  owner: string;
}

export default function DeviceCard({
  tokenId,
  name,
  deviceType,
  location,
  owner,
}: DeviceCardProps) {
  const { data: attestationCount } = useDeviceAttestationCount(BigInt(tokenId));

  return (
    <Link href={`/devices/${tokenId}`}>
      <div className="border border-navy-lighter rounded-xl p-5 bg-navy-light/50 backdrop-blur hover:border-electric/50 transition cursor-pointer">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-lg bg-electric/20 flex items-center justify-center">
            <span className="text-electric font-bold text-sm">#{tokenId}</span>
          </div>
          <span className="text-xs text-gray-500 font-mono">
            {owner.slice(0, 6)}...{owner.slice(-4)}
          </span>
        </div>
        <h3 className="text-white font-semibold text-lg mb-1">{name}</h3>
        <p className="text-gray-400 text-sm mb-3">{deviceType}</p>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">{location}</span>
          <span className="text-electric font-medium">
            {attestationCount?.toString() ?? "0"} readings
          </span>
        </div>
      </div>
    </Link>
  );
}
