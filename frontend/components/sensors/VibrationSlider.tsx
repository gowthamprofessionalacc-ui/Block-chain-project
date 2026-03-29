"use client";

interface VibrationSliderProps {
  x: number;
  y: number;
  z: number;
  onChange: (axis: "x" | "y" | "z", value: number) => void;
}

export default function VibrationSlider({
  x,
  y,
  z,
  onChange,
}: VibrationSliderProps) {
  const axes = [
    { label: "X-Axis", key: "x" as const, value: x, color: "text-red-400" },
    { label: "Y-Axis", key: "y" as const, value: y, color: "text-green-400" },
    { label: "Z-Axis", key: "z" as const, value: z, color: "text-blue-400" },
  ];

  return (
    <div className="space-y-5">
      {axes.map((axis) => (
        <div key={axis.key} className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">
              {axis.label}
            </label>
            <span className={`text-sm font-mono ${axis.color}`}>
              {axis.value.toFixed(2)} m/s²
            </span>
          </div>
          <input
            type="range"
            min={-20}
            max={20}
            step={0.01}
            value={axis.value}
            onChange={(e) => onChange(axis.key, parseFloat(e.target.value))}
            className="w-full h-2 bg-navy-lighter rounded-lg appearance-none cursor-pointer accent-electric"
          />
        </div>
      ))}
      <div className="flex justify-between text-xs text-gray-600">
        <span>-20 m/s²</span>
        <span>20 m/s²</span>
      </div>
    </div>
  );
}
