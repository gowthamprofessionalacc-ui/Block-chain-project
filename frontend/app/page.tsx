import WalletButton from "@/components/wallet/WalletButton";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-navy-lighter">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-electric flex items-center justify-center">
            <span className="text-white font-bold text-sm">SS</span>
          </div>
          <span className="text-xl font-semibold text-white">SensorSeal</span>
        </div>
        <WalletButton />
      </header>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
          Tamper-Proof IoT
          <br />
          <span className="text-electric">Data Attestation</span>
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mb-10">
          Register your IoT devices as NFTs, record sensor readings as
          immutable on-chain attestations, and let anyone verify data
          authenticity — all powered by blockchain.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-electric text-white font-medium rounded-lg hover:bg-blue-600 transition"
          >
            Launch Dashboard
          </Link>
          <Link
            href="/verify"
            className="px-6 py-3 border border-gray-600 text-gray-300 font-medium rounded-lg hover:border-electric hover:text-electric transition"
          >
            Verify Data
          </Link>
        </div>

        {/* Stats preview */}
        <div className="mt-16 grid grid-cols-3 gap-8 text-center">
          <div>
            <p className="text-3xl font-bold text-white">NFT</p>
            <p className="text-sm text-gray-500 mt-1">Device Registry</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-electric">Keccak256</p>
            <p className="text-sm text-gray-500 mt-1">Hash Attestation</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-verified">Public</p>
            <p className="text-sm text-gray-500 mt-1">Verification</p>
          </div>
        </div>
      </section>
    </main>
  );
}
