import { supabase, isSupabaseConfigured } from "./client";

const NOOP = { data: null, error: null };
const NOOP_LIST = { data: [] as never[], error: null };

// ─── Devices ────────────────────────────────────────────────────

export async function saveDevice(device: {
  token_id: number;
  owner_address: string;
  name: string;
  device_type: string;
  location: string;
  metadata_ipfs_uri?: string;
  tx_hash?: string;
}) {
  if (!isSupabaseConfigured) return NOOP;

  const { data, error } = await supabase
    .from("devices")
    .insert(device)
    .select()
    .single();

  if (error) console.error("Error saving device:", error);
  return { data, error };
}

export async function getDevicesByOwner(ownerAddress: string) {
  if (!isSupabaseConfigured) return NOOP_LIST;

  const { data, error } = await supabase
    .from("devices")
    .select("*")
    .eq("owner_address", ownerAddress.toLowerCase())
    .order("created_at", { ascending: false });

  if (error) console.error("Error fetching devices:", error);
  return { data: data ?? [], error };
}

export async function getDeviceByTokenId(tokenId: number) {
  if (!isSupabaseConfigured) return NOOP;

  const { data, error } = await supabase
    .from("devices")
    .select("*")
    .eq("token_id", tokenId)
    .single();

  if (error && error.code !== "PGRST116")
    console.error("Error fetching device:", error);
  return { data, error };
}

// ─── Sensor Readings ────────────────────────────────────────────

export async function saveSensorReading(reading: {
  token_id: number;
  data_hash: string;
  reading_data: Record<string, unknown>;
  source?: string;
  attested?: boolean;
  tx_hash?: string;
  block_number?: number;
}) {
  if (!isSupabaseConfigured) return NOOP;

  // Look up device_id from token_id
  const { data: device } = await getDeviceByTokenId(reading.token_id);

  const { data, error } = await supabase
    .from("sensor_readings")
    .insert({
      ...reading,
      device_id: device?.id ?? null,
    })
    .select()
    .single();

  if (error) console.error("Error saving reading:", error);
  return { data, error };
}

export async function markReadingAttested(
  dataHash: string,
  txHash: string,
  blockNumber: number
) {
  if (!isSupabaseConfigured) return NOOP;

  const { data, error } = await supabase
    .from("sensor_readings")
    .update({
      attested: true,
      tx_hash: txHash,
      block_number: blockNumber,
    })
    .eq("data_hash", dataHash)
    .select()
    .single();

  if (error) console.error("Error updating reading:", error);
  return { data, error };
}

export async function getReadingsByDevice(tokenId: number) {
  if (!isSupabaseConfigured) return NOOP_LIST;

  const { data, error } = await supabase
    .from("sensor_readings")
    .select("*")
    .eq("token_id", tokenId)
    .order("created_at", { ascending: false });

  if (error) console.error("Error fetching readings:", error);
  return { data: data ?? [], error };
}

export async function getReadingByHash(dataHash: string) {
  if (!isSupabaseConfigured) return NOOP;

  const { data, error } = await supabase
    .from("sensor_readings")
    .select("*")
    .eq("data_hash", dataHash)
    .single();

  if (error && error.code !== "PGRST116")
    console.error("Error fetching reading:", error);
  return { data, error };
}

// ─── Verification Logs ──────────────────────────────────────────

export async function logVerification(log: {
  data_hash: string;
  verified_by?: string;
  result: boolean;
}) {
  if (!isSupabaseConfigured) return NOOP;

  const { data, error } = await supabase
    .from("verification_logs")
    .insert(log)
    .select()
    .single();

  if (error) console.error("Error logging verification:", error);
  return { data, error };
}
