export interface TemperatureReading {
  deviceId: number;
  type: "temperature";
  value: number;
  unit: "celsius";
  timestamp: number;
}

export interface VibrationReading {
  deviceId: number;
  type: "vibration";
  x: number;
  y: number;
  z: number;
  unit: "m/s2";
  timestamp: number;
}

export interface TiltReading {
  deviceId: number;
  type: "tilt";
  pitch: number;
  roll: number;
  unit: "degrees";
  timestamp: number;
}

export interface MultiSensorReading {
  deviceId: number;
  type: "multi";
  temperature: number;
  humidity: number;
  pressure: number;
  timestamp: number;
}

export type SensorReadingData =
  | TemperatureReading
  | VibrationReading
  | TiltReading
  | MultiSensorReading;

export const DEVICE_TYPES = [
  "Temperature Sensor",
  "Vibration Sensor",
  "Tilt Sensor",
  "Multi-Sensor",
  "Accelerometer",
  "Humidity Sensor",
  "Pressure Sensor",
] as const;

export type DeviceType = (typeof DEVICE_TYPES)[number];
