"use client";

import { useMemo, useState } from "react";
import { usePhoneSensors } from "@/hooks/usePhoneSensors";
import { hashSensorReading } from "@/lib/hashing";

interface PhoneSensorCaptureProps {
  deviceId: number;
  onReadingReady?: (reading: Record<string, unknown>, hash: `0x${string}`) => void;
}

export default function PhoneSensorCapture({
  deviceId,
  onReadingReady,
}: PhoneSensorCaptureProps) {
  const {
    isSupported,
    permissionState,
    requestPermission,
    liveData,
    snapshot,
    captureSnapshot,
    clearSnapshot,
    isCapturing,
  } = usePhoneSensors();
  const [copied, setCopied] = useState(false);

  // Build reading from snapshot or live data
  const activeData = snapshot || liveData;
  const reading = useMemo(
    () => ({
      deviceId,
      type: "phone-sensor" as const,
      acceleration: activeData.acceleration,
      rotationRate: activeData.rotationRate,
      orientation: activeData.orientation,
      timestamp: activeData.timestamp,
    }),
    [deviceId, activeData]
  );

  const dataHash = useMemo(() => hashSensorReading(reading), [reading]);

  function copyHash() {
    navigator.clipboard.writeText(dataHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Desktop fallback
  if (!isSupported || permissionState === "unsupported") {
    return (
      <div className="bg-navy-lighter/50 border border-navy-lighter rounded-xl p-8 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-pending/20 flex items-center justify-center text-2xl">
          &#x1F4F1;
        </div>
        <h3 className="text-white font-semibold text-lg">
          Phone Sensors Not Available
        </h3>
        <p className="text-gray-400 text-sm max-w-md mx-auto">
          Open this page on a mobile device to capture real accelerometer,
          gyroscope, and orientation data. Use Chrome DevTools device emulation
          for development.
        </p>
        <p className="text-gray-500 text-xs">
          Tip: Switch to the Simulator tab to generate sensor data manually.
        </p>
      </div>
    );
  }

  // Permission denied
  if (permissionState === "denied") {
    return (
      <div className="bg-failed/10 border border-failed/30 rounded-xl p-6 text-center">
        <p className="text-failed font-medium mb-2">
          Sensor Permission Denied
        </p>
        <p className="text-gray-400 text-sm">
          Please allow motion sensor access in your browser settings, then
          reload the page.
        </p>
      </div>
    );
  }

  // Need to request permission
  if (!isCapturing) {
    return (
      <div className="bg-navy-lighter/50 border border-navy-lighter rounded-xl p-8 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-electric/20 flex items-center justify-center text-2xl">
          &#x1F4F1;
        </div>
        <h3 className="text-white font-semibold text-lg">
          Enable Phone Sensors
        </h3>
        <p className="text-gray-400 text-sm">
          Tap below to request access to your device&apos;s motion and
          orientation sensors.
        </p>
        <button
          onClick={requestPermission}
          className="px-6 py-3 bg-electric text-white font-medium rounded-lg hover:bg-blue-600 transition"
        >
          Enable Sensors
        </button>
      </div>
    );
  }

  // Live sensor display
  return (
    <div className="space-y-6">
      {/* Status bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-verified animate-pulse" />
          <span className="text-sm text-verified font-medium">
            {snapshot ? "Snapshot Captured" : "Live — 10Hz"}
          </span>
        </div>
        {snapshot ? (
          <button
            onClick={clearSnapshot}
            className="text-xs text-gray-400 hover:text-white border border-gray-600 rounded px-3 py-1 transition"
          >
            Clear Snapshot
          </button>
        ) : (
          <button
            onClick={captureSnapshot}
            className="text-xs text-electric border border-electric/50 rounded px-3 py-1 hover:bg-electric/10 transition"
          >
            Capture Snapshot
          </button>
        )}
      </div>

      {/* Sensor Values */}
      <div className="grid grid-cols-1 gap-4">
        {/* Acceleration */}
        <div className="bg-navy-lighter/50 border border-navy-lighter rounded-xl p-4">
          <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-3">
            Acceleration (m/s²)
          </h4>
          <div className="grid grid-cols-3 gap-4">
            <SensorValue label="X" value={activeData.acceleration.x} color="text-red-400" />
            <SensorValue label="Y" value={activeData.acceleration.y} color="text-green-400" />
            <SensorValue label="Z" value={activeData.acceleration.z} color="text-blue-400" />
          </div>
        </div>

        {/* Rotation Rate */}
        <div className="bg-navy-lighter/50 border border-navy-lighter rounded-xl p-4">
          <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-3">
            Rotation Rate (°/s)
          </h4>
          <div className="grid grid-cols-3 gap-4">
            <SensorValue label="α" value={activeData.rotationRate.alpha} color="text-red-400" />
            <SensorValue label="β" value={activeData.rotationRate.beta} color="text-green-400" />
            <SensorValue label="γ" value={activeData.rotationRate.gamma} color="text-blue-400" />
          </div>
        </div>

        {/* Orientation */}
        <div className="bg-navy-lighter/50 border border-navy-lighter rounded-xl p-4">
          <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-3">
            Orientation (°)
          </h4>
          <div className="grid grid-cols-3 gap-4">
            <SensorValue label="α" value={activeData.orientation.alpha} color="text-red-400" />
            <SensorValue label="β" value={activeData.orientation.beta} color="text-green-400" />
            <SensorValue label="γ" value={activeData.orientation.gamma} color="text-blue-400" />
          </div>
        </div>
      </div>

      {/* JSON Preview */}
      <div>
        <h3 className="text-sm font-medium text-gray-400 mb-2">
          Reading JSON
        </h3>
        <pre className="bg-navy-lighter border border-navy-lighter rounded-xl p-4 text-sm font-mono text-gray-300 overflow-x-auto max-h-48">
          {JSON.stringify(reading, null, 2)}
        </pre>
      </div>

      {/* Hash */}
      <div>
        <h3 className="text-sm font-medium text-gray-400 mb-2">
          Keccak256 Hash
        </h3>
        <div className="flex items-center gap-2 bg-navy-lighter border border-navy-lighter rounded-xl p-4">
          <code className="text-sm font-mono text-electric flex-1 truncate">
            {dataHash}
          </code>
          <button
            onClick={copyHash}
            className="text-xs text-gray-400 hover:text-white border border-gray-600 rounded px-2 py-1 transition flex-shrink-0"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      {/* Use Reading Button */}
      {onReadingReady && snapshot && (
        <button
          onClick={() => onReadingReady(reading, dataHash)}
          className="w-full py-3 bg-electric text-white font-medium rounded-lg hover:bg-blue-600 transition"
        >
          Use This Reading for Attestation
        </button>
      )}

      {onReadingReady && !snapshot && (
        <p className="text-center text-gray-500 text-sm">
          Capture a snapshot first before attesting.
        </p>
      )}
    </div>
  );
}

function SensorValue({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="text-center">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`font-mono text-sm ${color}`}>{value.toFixed(3)}</p>
    </div>
  );
}
