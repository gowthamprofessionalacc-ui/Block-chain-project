"use client";

import Link from "next/link";
import WalletButton from "@/components/wallet/WalletButton";
import DeviceCard from "@/components/devices/DeviceCard";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { useAccount } from "wagmi";
import { useTotalDevices, useTotalAttestations } from "@/hooks/useDevices";
import { useUserDevices } from "@/hooks/useUserDevices";

export default function DashboardPage() {
  const { isConnected, address } = useAccount();
  const { data: totalDevices } = useTotalDevices();
  const { data: totalAttestations } = useTotalAttestations();
  const {
    devices: userDevices,
    isLoading: devicesLoading,
  } = useUserDevices();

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
            href="/devices/register"
            className="text-sm text-gray-400 hover:text-electric transition"
          >
            Register Device
          </Link>
          <Link
            href="/attest"
            className="text-sm text-gray-400 hover:text-electric transition"
          >
            Attest Reading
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

      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-white mb-8">Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <div className="p-6 bg-navy-light/50 border border-navy-lighter rounded-xl backdrop-blur">
            <p className="text-sm text-gray-400 mb-1">Total Devices</p>
            <p className="text-3xl font-bold text-white">
              {totalDevices?.toString() ?? "—"}
            </p>
          </div>
          <div className="p-6 bg-navy-light/50 border border-navy-lighter rounded-xl backdrop-blur">
            <p className="text-sm text-gray-400 mb-1">Total Attestations</p>
            <p className="text-3xl font-bold text-electric">
              {totalAttestations?.toString() ?? "—"}
            </p>
          </div>
          <div className="p-6 bg-navy-light/50 border border-navy-lighter rounded-xl backdrop-blur">
            <p className="text-sm text-gray-400 mb-1">Your Devices</p>
            <p className="text-3xl font-bold text-white">
              {isConnected ? userDevices.length : "—"}
            </p>
          </div>
          <div className="p-6 bg-navy-light/50 border border-navy-lighter rounded-xl backdrop-blur">
            <p className="text-sm text-gray-400 mb-1">Your Wallet</p>
            <p className="text-lg font-mono text-white truncate">
              {isConnected
                ? `${address?.slice(0, 6)}...${address?.slice(-4)}`
                : "Not connected"}
            </p>
          </div>
        </div>

        {isConnected ? (
          <>
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              <Link
                href="/devices/register"
                className="p-6 bg-navy-light/50 border border-navy-lighter rounded-xl hover:border-electric/50 transition group"
              >
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-electric transition">
                  Register New Device
                </h3>
                <p className="text-gray-400 text-sm">
                  Mint an ERC-721 NFT representing your IoT device on-chain.
                </p>
              </Link>
              <Link
                href="/attest"
                className="p-6 bg-navy-light/50 border border-navy-lighter rounded-xl hover:border-electric/50 transition group"
              >
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-electric transition">
                  Attest a Reading
                </h3>
                <p className="text-gray-400 text-sm">
                  Record a sensor reading hash as an immutable on-chain
                  attestation.
                </p>
              </Link>
            </div>

            {/* Your Devices */}
            <div className="mb-10">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">
                  Your Devices
                </h2>
                <Link
                  href="/devices/register"
                  className="text-sm text-electric hover:underline"
                >
                  + Register New
                </Link>
              </div>

              {devicesLoading ? (
                <div className="flex items-center justify-center py-12 gap-3">
                  <LoadingSpinner size="md" />
                  <span className="text-gray-400">Loading devices...</span>
                </div>
              ) : userDevices.length === 0 ? (
                <div className="text-center py-12 bg-navy-light/50 border border-navy-lighter rounded-xl">
                  <p className="text-gray-400 mb-4">
                    You haven&apos;t registered any devices yet.
                  </p>
                  <Link
                    href="/devices/register"
                    className="px-5 py-2.5 bg-electric text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition"
                  >
                    Register Your First Device
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {userDevices.map((device) => (
                    <DeviceCard
                      key={device.tokenId}
                      tokenId={device.tokenId}
                      name={device.name}
                      deviceType={device.deviceType}
                      location={device.location}
                      owner={device.owner}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-12 bg-navy-light/50 border border-navy-lighter rounded-xl">
            <p className="text-gray-400 mb-4">
              Connect your wallet to get started.
            </p>
            <WalletButton />
          </div>
        )}
      </main>
    </div>
  );
}
