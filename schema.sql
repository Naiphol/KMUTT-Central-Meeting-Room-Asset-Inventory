-- ============================================================================
-- KMUTT Central Meeting Room Asset Inventory - Database Schema
-- Compatible with SQLite & PostgreSQL (including Supabase)
-- ============================================================================

-- 1. Cloud / Full-State Sync Table (Used by Supabase & /api/v1/sync)
CREATE TABLE IF NOT EXISTS kmutt_inventory_state (
  id TEXT PRIMARY KEY,
  payload TEXT NOT NULL, -- Use JSONB in PostgreSQL/Supabase
  updated_at TEXT NOT NULL
);

-- 2. Normalized Relational Tables (For Reporting / BI / Direct SQL Queries)
CREATE TABLE IF NOT EXISTS buildings (
  name TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS rooms (
  room_key TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  building TEXT NOT NULL,
  floor TEXT,
  photo_url TEXT
);

CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  room_key TEXT NOT NULL,
  room_name TEXT,
  system_category TEXT NOT NULL CHECK (system_category IN ('ระบบภาพ', 'ระบบเสียง')),
  name TEXT NOT NULL,
  brand TEXT,
  model TEXT,
  model_year TEXT,
  qty TEXT,
  asset_no TEXT,
  sn TEXT,
  cost_center TEXT,
  project TEXT,
  main_fixed_asset TEXT,
  owner TEXT,
  status TEXT NOT NULL DEFAULT 'พร้อมใช้งาน',
  note TEXT,
  photo_url TEXT,
  added_at TEXT,
  FOREIGN KEY (room_key) REFERENCES rooms(room_key) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS asset_custom_fields (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id TEXT NOT NULL,
  field_label TEXT NOT NULL,
  field_value TEXT,
  FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS users (
  username TEXT PRIMARY KEY,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  role_level INTEGER NOT NULL DEFAULT 1 CHECK (role_level IN (1, 2, 3))
);
