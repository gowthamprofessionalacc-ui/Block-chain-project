"use client";

interface TiltSliderProps {
  pitch: number;
  roll: number;
  onChange: (axis: "pitch" | "roll", value: number) => void;
}

export default function TiltSlider({
  pitch,
  roll,
  onChange,
}: TiltSliderProps) {
  const axes = [
    { label: "Pitch", key: "pitch" as const, value: pitch },
    { label: "Roll", key: "roll" as const, value: roll },
  ];

  return (
    <div className="space-y-5">
      {axes.map((axis) => (
        <div key={axis.key} className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">
              {axis.label}
            </label>
            <span className="text-sm font-mono text-electric">
              {axis.value.toFixed(1)}°
            </span>
          </div>
          <input
            type="range"
            min={-180}
            max={180}
            step={0.1}
            value={axis.value}
            onChange={(e) => onChange(axis.key, parseFloat(e.target.value))}
            className="w-full h-2 bg-navy-lighter rounded-lg appearance-none cursor-pointer accent-electric"
          />
        </div>
      ))}
      <div className="flex justify-between text-xs text-gray-600">
        <span>-180°</span>
        <span>180°</span>
      </div>
    </div>
  );
}
