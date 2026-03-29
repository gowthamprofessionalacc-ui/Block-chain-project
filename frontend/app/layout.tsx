import type { Metadata } from "next";
import dynamic from "next/dynamic";
import "./globals.css";

const Web3Provider = dynamic(() => import("@/providers/Web3Provider"), {
  ssr: false,
});

export const metadata: Metadata = {
  title: "SensorSeal — IoT Data Attestation",
  description:
    "Create tamper-proof certificates for IoT sensor readings on the blockchain.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased min-h-screen">
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  );
}
