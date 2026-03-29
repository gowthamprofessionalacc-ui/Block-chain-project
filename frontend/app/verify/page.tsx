import Link from "next/link";
import VerifyForm from "@/components/verification/VerifyForm";

export default function VerifyPage() {
  return (
    <div className="min-h-screen">
      {/* Header — NO wallet button needed */}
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
            href="/attest"
            className="text-sm text-gray-400 hover:text-electric transition"
          >
            Attest
          </Link>
        </nav>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-white mb-2">
          Verify Sensor Data
        </h1>
        <p className="text-gray-400 mb-2">
          Check if a sensor reading has been attested on the blockchain. No
          wallet connection required.
        </p>
        <p className="text-sm text-gray-500 mb-8">
          Paste the full JSON data to compute its hash, or paste a hash
          directly. The contract&apos;s <code className="text-electric font-mono">verifyReading()</code> function
          is a free view call &mdash; no gas needed.
        </p>

        <VerifyForm />
      </main>
    </div>
  );
}
