"use client";

import { useDeviceAttestations } from "@/hooks/useAttestations";
import EtherscanLink from "@/components/ui/EtherscanLink";

interface DeviceTimelineProps {
  tokenId: number;
}

export default function DeviceTimeline({ tokenId }: DeviceTimelineProps) {
  const { data: attestations, isLoading } = useDeviceAttestations(
    BigInt(tokenId)
  );

  if (isLoading) {
    return <p className="text-gray-500 text-sm">Loading attestations...</p>;
  }

  if (!attestations || attestations.length === 0) {
    return (
      <p className="text-gray-500 text-sm">No attestations recorded yet.</p>
    );
  }

  return (
    <div className="space-y-4">
      {[...attestations].reverse().map((attestation, i) => (
        <div
          key={i}
          className="flex items-start gap-4 p-4 bg-navy-lighter/50 border border-navy-lighter rounded-lg"
        >
          <div className="w-2 h-2 mt-2 rounded-full bg-verified flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-300 font-mono truncate">
              {attestation.dataHash}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {new Date(
                Number(attestation.timestamp) * 1000
              ).toLocaleString()}{" "}
              &middot; by{" "}
              <span className="font-mono">
                {attestation.attestedBy.slice(0, 6)}...
                {attestation.attestedBy.slice(-4)}
              </span>
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
