"use client";

interface AccelerometerSliderProps {
  x: number;
  y: number;
  z: number;
  onChange: (axis: "x" | "y" | "z", value: number) => void;
}

export default function AccelerometerSlider({
  x,
  y,
  z,
  onChange,
}: AccelerometerSliderProps) {
  const axes = [
    { label: "X", key: "x" as const, value: x, color: "text-red-400" },
    { label: "Y", key: "y" as const, value: y, color: "text-green-400" },
    { label: "Z", key: "z" as const, value: z, color: "text-blue-400" },
  ];

  return (
    <div className="space-y-5">
      {axes.map((axis) => (
        <div key={axis.key} className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">
              Accel {axis.label}
            </label>
            <span className={`text-sm font-mono ${axis.color}`}>
              {axis.value.toFixed(3)} G
            </span>
          </div>
          <input
            type="range"
            min={-4}
            max={4}
            step={0.001}
            value={axis.value}
            onChange={(e) => onChange(axis.key, parseFloat(e.target.value))}
            className="w-full h-2 bg-navy-lighter rounded-lg appearance-none cursor-pointer accent-electric"
          />
        </div>
      ))}
      <div className="flex justify-between text-xs text-gray-600">
        <span>-4 G</span>
        <span>4 G</span>
      </div>
    </div>
  );
}
