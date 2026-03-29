"use client";

import { useState } from "react";
import {
  useSensorSimulator,
  SensorTab,
} from "@/hooks/useSensorSimulator";
import TemperatureSlider from "./TemperatureSlider";
import VibrationSlider from "./VibrationSlider";
import TiltSlider from "./TiltSlider";

interface SensorSimulatorProps {
  deviceId: number;
  onReadingReady?: (reading: Record<string, unknown>, hash: `0x${string}`) => void;
}

const TABS: { key: SensorTab; label: string }[] = [
  { key: "temperature", label: "Temperature" },
  { key: "vibration", label: "Vibration" },
  { key: "tilt", label: "Tilt" },
  { key: "multi", label: "Multi-Sensor" },
];

export default function SensorSimulator({
  deviceId,
  onReadingReady,
}: SensorSimulatorProps) {
  const {
    activeTab,
    setActiveTab,
    state,
    reading,
    dataHash,
    setTemperature,
    setVibration,
    setTilt,
    setMulti,
    randomize,
  } = useSensorSimulator(deviceId);

  const [copied, setCopied] = useState(false);

  function copyHash() {
    navigator.clipboard.writeText(dataHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 bg-navy-lighter rounded-lg p-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition ${
              activeTab === tab.key
                ? "bg-electric text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Slider Area */}
      <div className="bg-navy-lighter/50 border border-navy-lighter rounded-xl p-5">
        {activeTab === "temperature" && (
          <TemperatureSlider
            value={state.temperature}
            onChange={setTemperature}
          />
        )}
        {activeTab === "vibration" && (
          <VibrationSlider
            x={state.vibration.x}
            y={state.vibration.y}
            z={state.vibration.z}
            onChange={setVibration}
          />
        )}
        {activeTab === "tilt" && (
          <TiltSlider
            pitch={state.tilt.pitch}
            roll={state.tilt.roll}
            onChange={setTilt}
          />
        )}
        {activeTab === "multi" && (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-300">Temperature</label>
                <span className="text-sm font-mono text-electric">
                  {state.multi.temperature.toFixed(1)} °C
                </span>
              </div>
              <input
                type="range"
                min={-40}
                max={80}
                step={0.1}
                value={state.multi.temperature}
                onChange={(e) => setMulti("temperature", parseFloat(e.target.value))}
                className="w-full h-2 bg-navy-lighter rounded-lg appearance-none cursor-pointer accent-electric"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-300">Humidity</label>
                <span className="text-sm font-mono text-verified">
                  {state.multi.humidity.toFixed(1)} %
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={0.1}
                value={state.multi.humidity}
                onChange={(e) => setMulti("humidity", parseFloat(e.target.value))}
                className="w-full h-2 bg-navy-lighter rounded-lg appearance-none cursor-pointer accent-verified"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-300">Pressure</label>
                <span className="text-sm font-mono text-pending">
                  {state.multi.pressure.toFixed(2)} hPa
                </span>
              </div>
              <input
                type="range"
                min={900}
                max={1100}
                step={0.01}
                value={state.multi.pressure}
                onChange={(e) => setMulti("pressure", parseFloat(e.target.value))}
                className="w-full h-2 bg-navy-lighter rounded-lg appearance-none cursor-pointer accent-pending"
              />
            </div>
          </div>
        )}

        {/* Randomize Button */}
        <button
          onClick={randomize}
          className="mt-4 px-4 py-2 text-sm border border-gray-600 text-gray-300 rounded-lg hover:border-electric hover:text-electric transition"
        >
          Randomize
        </button>
      </div>

      {/* JSON Preview */}
      <div>
        <h3 className="text-sm font-medium text-gray-400 mb-2">
          Reading JSON
        </h3>
        <pre className="bg-navy-lighter border border-navy-lighter rounded-xl p-4 text-sm font-mono text-gray-300 overflow-x-auto">
          {JSON.stringify(reading, null, 2)}
        </pre>
      </div>

      {/* Live Hash */}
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

      {/* Use This Reading Button */}
      {onReadingReady && (
        <button
          onClick={() => onReadingReady(reading, dataHash)}
          className="w-full py-3 bg-electric text-white font-medium rounded-lg hover:bg-blue-600 transition"
        >
          Use This Reading for Attestation
        </button>
      )}
    </div>
  );
}
