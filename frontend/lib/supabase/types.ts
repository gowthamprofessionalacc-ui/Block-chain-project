export interface DeviceRow {
  id: string;
  token_id: number;
  owner_address: string;
  name: string;
  device_type: string;
  location: string;
  metadata_ipfs_uri: string | null;
  created_at: string;
  tx_hash: string | null;
}

export interface SensorReadingRow {
  id: string;
  device_id: string | null;
  token_id: number;
  data_hash: string;
  reading_data: Record<string, unknown>;
  source: string;
  attested: boolean;
  tx_hash: string | null;
  block_number: number | null;
  created_at: string;
}

export interface VerificationLogRow {
  id: string;
  data_hash: string;
  verified_by: string | null;
  result: boolean;
  verified_at: string;
}
