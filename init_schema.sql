-- Table Definitions
CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  floor TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  role TEXT DEFAULT 'anggota',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  points INT DEFAULT 10,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS schedules (
  id TEXT PRIMARY KEY,
  day TEXT DEFAULT 'senin',
  room_id TEXT,
  user_ids JSONB,
  task_ids JSONB,
  shift TEXT,
  status TEXT DEFAULT 'pending',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendances (
  id TEXT PRIMARY KEY,
  schedule_id TEXT,
  room_id TEXT,
  user_ids JSONB,
  task_ids JSONB,
  shift TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  photo_url TEXT,
  photo_urls JSONB,
  notes TEXT,
  status TEXT DEFAULT 'verified'
);

-- RLS Policies
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access rooms" ON rooms;
CREATE POLICY "Public access rooms" ON rooms FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access users" ON users;
CREATE POLICY "Public access users" ON users FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access tasks" ON tasks;
CREATE POLICY "Public access tasks" ON tasks FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access schedules" ON schedules;
CREATE POLICY "Public access schedules" ON schedules FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE attendances ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access attendances" ON attendances;
CREATE POLICY "Public access attendances" ON attendances FOR ALL USING (true) WITH CHECK (true);

-- Insert Default Master Data if empty
INSERT INTO rooms (id, name, floor, description, is_active)
VALUES 
  ('r-lantai-dasar-teras', 'Lantai Dasar + Teras ( Kecuali Ruang Nonton)', '1', 'Area Lantai Dasar dan Teras Depan', true),
  ('r-ruang-nonton-sampah', 'Ruang Nonton + Buang Sampah', '1', 'Area Ruang Nonton dan Pembuangan Sampah', true),
  ('r-lantai-2-15', 'Lantai 2 + Lantai 1,5', '2', 'Area Lantai 2 dan Mezzanine 1,5', true),
  ('r-lantai-3', 'Lantai 3', '3', 'Area Lantai 3', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO users (id, name, email, role, is_active)
VALUES
  ('u-roy', 'ROY', 'roy@piket.org', 'anggota', true),
  ('u-fadila', 'FADILA', 'fadila@piket.org', 'anggota', true),
  ('u-irfan', 'IRFAN', 'irfan@piket.org', 'anggota', true),
  ('u-rizal', 'RIZAL', 'rizal@piket.org', 'anggota', true),
  ('u-putra', 'PUTRA', 'putra@piket.org', 'admin', true),
  ('u-noel', 'NOEL', 'noel@piket.org', 'anggota', true),
  ('u-rina', 'RINA', 'rina@piket.org', 'anggota', true),
  ('u-gatot', 'GATOT', 'gatot@piket.org', 'anggota', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tasks (id, name, category, points, is_active)
VALUES
  ('t-sapu', 'SAPU', 'Lantai', 10, true),
  ('t-pel', 'PEL', 'Lantai', 10, true),
  ('t-sampah', 'BUANG SAMPAH', 'Sampah', 10, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO schedules (id, day, room_id, user_ids, task_ids, shift, status)
VALUES
  ('s-senin-dasar', 'senin', 'r-lantai-dasar-teras', '["u-roy", "u-fadila"]'::jsonb, '["t-sapu", "t-pel", "t-sampah"]'::jsonb, '10:00 - 11:30 & 22:00 - 23:30 WIB', 'pending'),
  ('s-senin-nonton', 'senin', 'r-ruang-nonton-sampah', '["u-irfan", "u-rizal"]'::jsonb, '["t-sapu", "t-pel", "t-sampah"]'::jsonb, '10:00 - 11:30 & 22:00 - 23:30 WIB', 'pending'),
  ('s-senin-l2', 'senin', 'r-lantai-2-15', '["u-rina", "u-gatot"]'::jsonb, '["t-sapu", "t-pel", "t-sampah"]'::jsonb, '10:00 - 11:30 & 22:00 - 23:30 WIB', 'pending'),
  ('s-senin-l3', 'senin', 'r-lantai-3', '["u-putra", "u-noel"]'::jsonb, '["t-sapu", "t-pel", "t-sampah"]'::jsonb, '10:00 - 11:30 & 22:00 - 23:30 WIB', 'pending')
ON CONFLICT (id) DO NOTHING;
