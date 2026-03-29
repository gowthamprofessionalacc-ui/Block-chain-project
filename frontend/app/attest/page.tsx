"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAccount } from "wagmi";
import WalletButton from "@/components/wallet/WalletButton";
import SensorSimulator from "@/components/sensors/SensorSimulator";
import PhoneSensorCapture from "@/components/sensors/PhoneSensorCapture";
import AttestButton from "@/components/attestation/AttestButton";
import HashDisplay from "@/components/attestation/HashDisplay";

type DataSource = "simulator" | "phone";

export default function AttestPage() {
  const { isConnected } = useAccount();
  const searchParams = useSearchParams();
  const initialDeviceId = searchParams.get("deviceId");

  const [deviceId, setDeviceId] = useState(initialDeviceId || "0");
  const [dataSource, setDataSource] = useState<DataSource>("simulator");
  const [selectedReading, setSelectedReading] = useState<{
    data: Record<string, unknown>;
    hash: `0x${string}`;
  } | null>(null);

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
          <Link
            href="/verify"
            className="text-sm text-gray-400 hover:text-electric transition"
          >
            Verify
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

        <h1 className="text-3xl font-bold text-white mb-2">
          Attest Sensor Reading
        </h1>
        <p className="text-gray-400 mb-8">
          Simulate or capture sensor data, then record its hash on-chain as an
          immutable attestation.
        </p>

        {!isConnected ? (
          <div className="text-center py-12 bg-navy-light/50 border border-navy-lighter rounded-xl">
            <p className="text-gray-400 mb-4">
              Connect your wallet to attest readings.
            </p>
            <WalletButton />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: Data Source */}
            <div>
              {/* Device ID selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Device Token ID
                </label>
                <input
                  type="number"
                  min={0}
                  value={deviceId}
                  onChange={(e) => setDeviceId(e.target.value)}
                  className="w-full px-4 py-3 bg-navy-lighter border border-gray-700 rounded-lg text-white font-mono focus:outline-none focus:border-electric transition"
                />
              </div>

              {/* Source toggle */}
              <div className="flex gap-1 bg-navy-lighter rounded-lg p-1 mb-6">
                <button
                  onClick={() => {
                    setDataSource("simulator");
                    setSelectedReading(null);
                  }}
                  className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition ${
                    dataSource === "simulator"
                      ? "bg-electric text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Simulator
                </button>
                <button
                  onClick={() => {
                    setDataSource("phone");
                    setSelectedReading(null);
                  }}
                  className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition ${
                    dataSource === "phone"
                      ? "bg-electric text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Phone Sensors
                </button>
              </div>

              {dataSource === "simulator" ? (
                <SensorSimulator
                  deviceId={Number(deviceId)}
                  onReadingReady={(data, hash) =>
                    setSelectedReading({ data, hash })
                  }
                />
              ) : (
                <PhoneSensorCapture
                  deviceId={Number(deviceId)}
                  onReadingReady={(data, hash) =>
                    setSelectedReading({ data, hash })
                  }
                />
              )}
            </div>

            {/* Right: Attestation */}
            <div>
              <div className="sticky top-10 space-y-6">
                <h2 className="text-xl font-semibold text-white">
                  Attestation
                </h2>

                {selectedReading ? (
                  <>
                    <div className="bg-navy-light/50 border border-navy-lighter rounded-xl p-5 space-y-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Device Token ID
                        </p>
                        <p className="text-white font-mono">#{deviceId}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Source</p>
                        <p className="text-gray-300 text-sm capitalize">
                          {dataSource === "phone"
                            ? "Phone Sensors"
                            : "Simulator"}
                        </p>
                      </div>
                      <HashDisplay hash={selectedReading.hash} />
                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Reading Data
                        </p>
                        <pre className="text-xs font-mono text-gray-400 bg-navy-lighter rounded-lg p-3 overflow-x-auto max-h-48">
                          {JSON.stringify(selectedReading.data, null, 2)}
                        </pre>
                      </div>
                    </div>

                    <AttestButton
                      deviceTokenId={Number(deviceId)}
                      dataHash={selectedReading.hash}
                      readingData={selectedReading.data}
                    />
                  </>
                ) : (
                  <div className="bg-navy-light/50 border border-navy-lighter rounded-xl p-8 text-center">
                    <p className="text-gray-500">
                      {dataSource === "simulator"
                        ? 'Adjust the sensor sliders, then click "Use This Reading for Attestation" to prepare your on-chain attestation.'
                        : "Capture a sensor snapshot, then use it for attestation."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
