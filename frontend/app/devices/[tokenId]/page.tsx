"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import WalletButton from "@/components/wallet/WalletButton";
import DeviceTimeline from "@/components/devices/DeviceTimeline";
import {
  useDeviceOwner,
  useDeviceTokenURI,
  useDeviceAttestationCount,
} from "@/hooks/useDevices";

export default function DeviceDetailPage() {
  const params = useParams();
  const tokenId = Number(params.tokenId);
  const { data: owner, isLoading: ownerLoading } = useDeviceOwner(
    BigInt(tokenId)
  );
  const { data: tokenURI } = useDeviceTokenURI(BigInt(tokenId));
  const { data: attestationCount } = useDeviceAttestationCount(
    BigInt(tokenId)
  );

  // Parse metadata from data URI or show raw
  let metadata: { name?: string; attributes?: { trait_type: string; value: string }[] } = {};
  if (tokenURI && tokenURI.startsWith("data:application/json;base64,")) {
    try {
      metadata = JSON.parse(atob(tokenURI.replace("data:application/json;base64,", "")));
    } catch {
      // ignore parse errors
    }
  }

  const deviceName = metadata.name || `Device #${tokenId}`;
  const attributes = metadata.attributes || [];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-navy-lighter">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-electric flex items-center justify-center">
            <span className="text-white font-bold text-sm">SS</span>
          </div>
          <span className="text-xl font-semibold text-white">SensorSeal</span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="text-sm text-gray-400 hover:text-electric transition"
          >
            Dashboard
          </Link>
          <WalletButton />
        </nav>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-sm text-gray-500 hover:text-electric transition"
          >
            &larr; Back to Dashboard
          </Link>
        </div>

        {ownerLoading ? (
          <p className="text-gray-400">Loading device...</p>
        ) : !owner ? (
          <div className="text-center py-12">
            <p className="text-failed text-lg">Device #{tokenId} not found.</p>
          </div>
        ) : (
          <>
            {/* Device Info */}
            <div className="bg-navy-light/50 border border-navy-lighter rounded-xl p-6 backdrop-blur mb-8">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-1">
                    {deviceName}
                  </h1>
                  <p className="text-gray-400 font-mono text-sm">
                    Token ID: {tokenId}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-electric/20 flex items-center justify-center">
                  <span className="text-electric font-bold">#{tokenId}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Owner</p>
                  <p className="text-white font-mono text-sm truncate">
                    {owner}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Attestations</p>
                  <p className="text-electric font-bold text-lg">
                    {attestationCount?.toString() ?? "0"}
                  </p>
                </div>
                {attributes.map((attr) => (
                  <div key={attr.trait_type}>
                    <p className="text-xs text-gray-500 mb-1">
                      {attr.trait_type}
                    </p>
                    <p className="text-white text-sm">{attr.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mb-8">
              <Link
                href={`/attest?deviceId=${tokenId}`}
                className="px-5 py-2.5 bg-electric text-white font-medium rounded-lg hover:bg-blue-600 transition text-sm"
              >
                Attest New Reading
              </Link>
            </div>

            {/* Timeline */}
            <h2 className="text-xl font-semibold text-white mb-4">
              Attestation History
            </h2>
            <DeviceTimeline tokenId={tokenId} />
          </>
        )}
      </main>
    </div>
  );
}
