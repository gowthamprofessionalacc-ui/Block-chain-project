"use client";

import Link from "next/link";
import WalletButton from "@/components/wallet/WalletButton";
import RegisterForm from "@/components/devices/RegisterForm";

export default function RegisterDevicePage() {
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

      <main className="max-w-2xl mx-auto px-6 py-10">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-sm text-gray-500 hover:text-electric transition"
          >
            &larr; Back to Dashboard
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-white mb-2">
          Register New Device
        </h1>
        <p className="text-gray-400 mb-8">
          Mint an ERC-721 NFT to represent your IoT device on the blockchain.
          Once registered, you can attest sensor readings from this device.
        </p>

        <div className="bg-navy-light/50 border border-navy-lighter rounded-xl p-6 backdrop-blur">
          <RegisterForm />
        </div>
      </main>
    </div>
  );
}
