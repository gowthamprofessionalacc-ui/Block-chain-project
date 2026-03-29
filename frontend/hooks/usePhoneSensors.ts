"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export interface PhoneSensorData {
  acceleration: { x: number; y: number; z: number };
  rotationRate: { alpha: number; beta: number; gamma: number };
  orientation: { alpha: number; beta: number; gamma: number };
  timestamp: number;
}

const ZERO_SENSOR: PhoneSensorData = {
  acceleration: { x: 0, y: 0, z: 0 },
  rotationRate: { alpha: 0, beta: 0, gamma: 0 },
  orientation: { alpha: 0, beta: 0, gamma: 0 },
  timestamp: 0,
};

export function usePhoneSensors() {
  const [isSupported, setIsSupported] = useState(false);
  const [permissionState, setPermissionState] = useState<
    "prompt" | "granted" | "denied" | "unsupported"
  >("prompt");
  const [liveData, setLiveData] = useState<PhoneSensorData>(ZERO_SENSOR);
  const [snapshot, setSnapshot] = useState<PhoneSensorData | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const liveRef = useRef<PhoneSensorData>(ZERO_SENSOR);

  // Check support on mount
  useEffect(() => {
    const hasMotion = typeof DeviceMotionEvent !== "undefined";
    const hasOrientation = typeof DeviceOrientationEvent !== "undefined";
    setIsSupported(hasMotion || hasOrientation);
    if (!hasMotion && !hasOrientation) {
      setPermissionState("unsupported");
    }
  }, []);

  // Request permission (required on iOS 13+)
  const requestPermission = useCallback(async () => {
    try {
      // iOS requires explicit permission request
      if (
        typeof DeviceMotionEvent !== "undefined" &&
        "requestPermission" in DeviceMotionEvent &&
        typeof (DeviceMotionEvent as any).requestPermission === "function"
      ) {
        const motionResult = await (DeviceMotionEvent as any).requestPermission();
        if (motionResult !== "granted") {
          setPermissionState("denied");
          return;
        }
      }

      if (
        typeof DeviceOrientationEvent !== "undefined" &&
        "requestPermission" in DeviceOrientationEvent &&
        typeof (DeviceOrientationEvent as any).requestPermission === "function"
      ) {
        const orientResult = await (DeviceOrientationEvent as any).requestPermission();
        if (orientResult !== "granted") {
          setPermissionState("denied");
          return;
        }
      }

      setPermissionState("granted");
      setIsCapturing(true);
    } catch {
      // On non-iOS, permission is implicitly granted
      setPermissionState("granted");
      setIsCapturing(true);
    }
  }, []);

  // Start listening to sensor events
  useEffect(() => {
    if (!isCapturing || permissionState !== "granted") return;

    let lastUpdate = 0;
    const THROTTLE_MS = 100; // 10Hz update

    function handleMotion(e: DeviceMotionEvent) {
      const now = Date.now();
      if (now - lastUpdate < THROTTLE_MS) return;
      lastUpdate = now;

      const acc = e.accelerationIncludingGravity;
      const rot = e.rotationRate;

      liveRef.current = {
        ...liveRef.current,
        acceleration: {
          x: round(acc?.x ?? 0),
          y: round(acc?.y ?? 0),
          z: round(acc?.z ?? 0),
        },
        rotationRate: {
          alpha: round(rot?.alpha ?? 0),
          beta: round(rot?.beta ?? 0),
          gamma: round(rot?.gamma ?? 0),
        },
        timestamp: Math.floor(now / 1000),
      };

      setLiveData({ ...liveRef.current });
    }

    function handleOrientation(e: DeviceOrientationEvent) {
      liveRef.current = {
        ...liveRef.current,
        orientation: {
          alpha: round(e.alpha ?? 0),
          beta: round(e.beta ?? 0),
          gamma: round(e.gamma ?? 0),
        },
      };
    }

    window.addEventListener("devicemotion", handleMotion);
    window.addEventListener("deviceorientation", handleOrientation);

    return () => {
      window.removeEventListener("devicemotion", handleMotion);
      window.removeEventListener("deviceorientation", handleOrientation);
    };
  }, [isCapturing, permissionState]);

  const captureSnapshot = useCallback(() => {
    setSnapshot({ ...liveRef.current, timestamp: Math.floor(Date.now() / 1000) });
  }, []);

  const clearSnapshot = useCallback(() => {
    setSnapshot(null);
  }, []);

  return {
    isSupported,
    permissionState,
    requestPermission,
    liveData,
    snapshot,
    captureSnapshot,
    clearSnapshot,
    isCapturing,
  };
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}
