import { keccak256, toHex } from "viem";

export interface SensorReading {
  [key: string]: unknown;
}

/**
 * Hash a sensor reading object using keccak256.
 * Keys are sorted alphabetically for deterministic results.
 */
export function hashSensorReading(reading: SensorReading): `0x${string}` {
  const sorted = JSON.stringify(reading, Object.keys(reading).sort());
  return keccak256(toHex(sorted));
}
