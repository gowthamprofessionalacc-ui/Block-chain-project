"use client";

interface AttestationData {
  deviceTokenId: bigint;
  dataHash: `0x${string}`;
  timestamp: bigint;
  attestedBy: `0x${string}`;
}

interface VerificationResultProps {
  exists: boolean;
  attestation?: AttestationData;
  hash: string;
}

export default function VerificationResult({
  exists,
  attestation,
  hash,
}: VerificationResultProps) {
  if (exists && attestation) {
    return (
      <div className="bg-verified/10 border border-verified/30 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-verified/20 flex items-center justify-center text-lg">
            &#x2705;
          </div>
          <div>
            <h3 className="text-verified font-semibold text-lg">
              Verified On-Chain
            </h3>
            <p className="text-verified/70 text-sm">
              This data hash has been attested and is immutably recorded on the
              blockchain.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <p className="text-xs text-gray-500 mb-1">Device Token ID</p>
            <p className="text-white font-mono">
              #{attestation.deviceTokenId.toString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Attested By</p>
            <p className="text-white font-mono text-sm truncate">
              {attestation.attestedBy}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Timestamp</p>
            <p className="text-white text-sm">
              {new Date(
                Number(attestation.timestamp) * 1000
              ).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Data Hash</p>
            <p className="text-electric font-mono text-sm truncate">{hash}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-failed/10 border border-failed/30 rounded-xl p-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-failed/20 flex items-center justify-center text-lg">
          &#x274C;
        </div>
        <div>
          <h3 className="text-failed font-semibold text-lg">Not Found</h3>
          <p className="text-failed/70 text-sm">
            This data hash has not been attested on the blockchain. The data may
            be tampered with or was never recorded.
          </p>
        </div>
      </div>
      <div className="mt-4">
        <p className="text-xs text-gray-500 mb-1">Searched Hash</p>
        <p className="text-gray-400 font-mono text-sm truncate">{hash}</p>
      </div>
    </div>
  );
}
