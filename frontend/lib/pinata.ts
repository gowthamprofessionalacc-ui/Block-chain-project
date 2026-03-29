interface DeviceMetadata {
  name: string;
  description: string;
  image: string;
  attributes: { trait_type: string; value: string }[];
}

export async function uploadMetadataToPinata(
  metadata: DeviceMetadata
): Promise<string> {
  const res = await fetch("/api/pinata", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(metadata),
  });

  if (!res.ok) {
    throw new Error("Failed to upload metadata to IPFS");
  }

  const data = await res.json();
  return `ipfs://${data.IpfsHash}`;
}

export function buildDeviceMetadata(
  name: string,
  deviceType: string,
  location: string
): DeviceMetadata {
  return {
    name,
    description: `SensorSeal registered IoT device: ${name}`,
    image: "ipfs://QmPlaceholderDeviceImage",
    attributes: [
      { trait_type: "Device Type", value: deviceType },
      { trait_type: "Location", value: location },
      { trait_type: "Registered", value: new Date().toISOString() },
    ],
  };
}
