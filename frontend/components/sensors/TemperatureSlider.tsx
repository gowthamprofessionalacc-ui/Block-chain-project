"use client";

interface TemperatureSliderProps {
  value: number;
  onChange: (value: number) => void;
}

export default function TemperatureSlider({
  value,
  onChange,
}: TemperatureSliderProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">
          Temperature
        </label>
        <span className="text-sm font-mono text-electric">{value.toFixed(1)} °C</span>
      </div>
      <input
        type="range"
        min={-40}
        max={80}
        step={0.1}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-navy-lighter rounded-lg appearance-none cursor-pointer accent-electric"
      />
      <div className="flex justify-between text-xs text-gray-600">
        <span>-40 °C</span>
        <span>80 °C</span>
      </div>
    </div>
  );
}
