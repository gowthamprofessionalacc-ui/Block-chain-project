"use client";

import { useState, useMemo, useCallback } from "react";
import { hashSensorReading } from "@/lib/hashing";

export type SensorTab = "temperature" | "vibration" | "tilt" | "multi";

export interface SimulatorState {
  temperature: number;
  vibration: { x: number; y: number; z: number };
  tilt: { pitch: number; roll: number };
  multi: { temperature: number; humidity: number; pressure: number };
}

const INITIAL_STATE: SimulatorState = {
  temperature: 22.5,
  vibration: { x: 0, y: 0, z: 9.81 },
  tilt: { pitch: 0, roll: 0 },
  multi: { temperature: 22.5, humidity: 55, pressure: 1013.25 },
};

export function useSensorSimulator(deviceId: number) {
  const [activeTab, setActiveTab] = useState<SensorTab>("temperature");
  const [state, setState] = useState<SimulatorState>(INITIAL_STATE);

  const reading = useMemo(() => {
    const timestamp = Math.floor(Date.now() / 1000);
    switch (activeTab) {
      case "temperature":
        return {
          deviceId,
          type: "temperature" as const,
          value: state.temperature,
          unit: "celsius" as const,
          timestamp,
        };
      case "vibration":
        return {
          deviceId,
          type: "vibration" as const,
          x: state.vibration.x,
          y: state.vibration.y,
          z: state.vibration.z,
          unit: "m/s2" as const,
          timestamp,
        };
      case "tilt":
        return {
          deviceId,
          type: "tilt" as const,
          pitch: state.tilt.pitch,
          roll: state.tilt.roll,
          unit: "degrees" as const,
          timestamp,
        };
      case "multi":
        return {
          deviceId,
          type: "multi" as const,
          temperature: state.multi.temperature,
          humidity: state.multi.humidity,
          pressure: state.multi.pressure,
          timestamp,
        };
    }
  }, [activeTab, state, deviceId]);

  const dataHash = useMemo(() => hashSensorReading(reading), [reading]);

  const setTemperature = useCallback((value: number) => {
    setState((s) => ({ ...s, temperature: value }));
  }, []);

  const setVibration = useCallback((axis: "x" | "y" | "z", value: number) => {
    setState((s) => ({
      ...s,
      vibration: { ...s.vibration, [axis]: value },
    }));
  }, []);

  const setTilt = useCallback((axis: "pitch" | "roll", value: number) => {
    setState((s) => ({
      ...s,
      tilt: { ...s.tilt, [axis]: value },
    }));
  }, []);

  const setMulti = useCallback(
    (field: "temperature" | "humidity" | "pressure", value: number) => {
      setState((s) => ({
        ...s,
        multi: { ...s.multi, [field]: value },
      }));
    },
    []
  );

  const randomize = useCallback(() => {
    const noise = (base: number, range: number) =>
      base + (Math.random() - 0.5) * range;

    setState((s) => {
      switch (activeTab) {
        case "temperature":
          return { ...s, temperature: noise(s.temperature, 5) };
        case "vibration":
          return {
            ...s,
            vibration: {
              x: noise(s.vibration.x, 2),
              y: noise(s.vibration.y, 2),
              z: noise(s.vibration.z, 2),
            },
          };
        case "tilt":
          return {
            ...s,
            tilt: {
              pitch: noise(s.tilt.pitch, 10),
              roll: noise(s.tilt.roll, 10),
            },
          };
        case "multi":
          return {
            ...s,
            multi: {
              temperature: noise(s.multi.temperature, 3),
              humidity: Math.max(0, Math.min(100, noise(s.multi.humidity, 10))),
              pressure: noise(s.multi.pressure, 5),
            },
          };
      }
    });
  }, [activeTab]);

  return {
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
  };
}
