-- SensorSeal Database Schema

-- Devices table
CREATE TABLE IF NOT EXISTS devices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  token_id INTEGER NOT NULL UNIQUE,
  owner_address TEXT NOT NULL,
  name TEXT NOT NULL,
  device_type TEXT NOT NULL,
  location TEXT DEFAULT '',
  metadata_ipfs_uri TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  tx_hash TEXT
);

-- Sensor readings table
CREATE TABLE IF NOT EXISTS sensor_readings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
  token_id INTEGER NOT NULL,
  data_hash TEXT NOT NULL UNIQUE,
  reading_data JSONB NOT NULL,
  source TEXT DEFAULT 'simulator',
  attested BOOLEAN DEFAULT false,
  tx_hash TEXT,
  block_number BIGINT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Verification logs table
CREATE TABLE IF NOT EXISTS verification_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  data_hash TEXT NOT NULL,
  verified_by TEXT,
  result BOOLEAN NOT NULL,
  verified_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_devices_token_id ON devices(token_id);
CREATE INDEX IF NOT EXISTS idx_devices_owner_address ON devices(owner_address);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_data_hash ON sensor_readings(data_hash);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_device_id ON sensor_readings(device_id);

-- Enable Row Level Security
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_logs ENABLE ROW LEVEL SECURITY;

-- Policies: devices
CREATE POLICY "devices_select_all" ON devices
  FOR SELECT USING (true);

CREATE POLICY "devices_insert_authenticated" ON devices
  FOR INSERT WITH CHECK (true);

-- Policies: sensor_readings
CREATE POLICY "sensor_readings_select_all" ON sensor_readings
  FOR SELECT USING (true);

CREATE POLICY "sensor_readings_insert_authenticated" ON sensor_readings
  FOR INSERT WITH CHECK (true);

-- Policies: verification_logs (fully public)
CREATE POLICY "verification_logs_select_all" ON verification_logs
  FOR SELECT USING (true);

CREATE POLICY "verification_logs_insert_all" ON verification_logs
  FOR INSERT WITH CHECK (true);
