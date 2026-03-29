"use client";

interface EtherscanLinkProps {
  hash: string;
  type?: "tx" | "address" | "token";
  label?: string;
}

export default function EtherscanLink({
  hash,
  type = "tx",
  label,
}: EtherscanLinkProps) {
  const baseUrl = "https://sepolia.etherscan.io";
  const url = `${baseUrl}/${type}/${hash}`;
  const truncated = `${hash.slice(0, 6)}...${hash.slice(-4)}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="font-mono text-electric hover:underline text-sm"
    >
      {label || truncated}
    </a>
  );
}
