"use client";

import { useState } from "react";

interface HashDisplayProps {
  hash: string;
  label?: string;
}

export default function HashDisplay({ hash, label = "Data Hash" }: HashDisplayProps) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <div className="flex items-center gap-2">
        <code className="text-sm font-mono text-electric truncate">{hash}</code>
        <button
          onClick={copy}
          className="text-xs text-gray-400 hover:text-white border border-gray-600 rounded px-2 py-1 transition flex-shrink-0"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
}
