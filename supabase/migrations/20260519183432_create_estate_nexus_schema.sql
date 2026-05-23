/*
  # AETHELRED ELITE ESTATE NEXUS - Core Schema

  1. New Tables
    - `properties`
      - `id` (uuid, primary key)
      - `name` (text, property name/title)
      - `location` (text, geographical location)
      - `price` (numeric, listing/sale price)
      - `status` (text enum: active, pending, sold)
      - `image_url` (text, primary image URL)
      - `specifications` (jsonb, bedrooms/bathrooms/area etc.)
      - `created_at` / `updated_at` (timestamps)

    - `crm_clients`
      - `id` (uuid, primary key)
      - `name` (text, full name)
      - `email` (text, unique)
      - `interest` (text, property types/locations of interest)
      - `budget` (numeric, allocated budget)
      - `transaction_score` (integer, 0-100 predictive score)
      - `status` (text enum: hot, warm, cold)
      - `created_at` / `updated_at` (timestamps)

    - `analytics`
      - `id` (uuid, primary key)
      - `metric_name` (text, e.g. inquiry_velocity, monthly_revenue)
      - `metric_value` (numeric)
      - `timestamp` (timestamptz)
      - `property_id` (uuid, optional FK to properties)
      - `client_id` (uuid, optional FK to crm_clients)
      - `created_at` / `updated_at` (timestamps)

  2. Security
    - RLS enabled on all tables
    - Anon users can perform all CRUD (enterprise internal tool pattern)
*/

-- Properties table
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  price numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'sold')),
  image_url text NOT NULL DEFAULT '',
  specifications jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anon select on properties"
  ON properties FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anon insert on properties"
  ON properties FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon update on properties"
  ON properties FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon delete on properties"
  ON properties FOR DELETE
  TO anon
  USING (true);

-- CRM Clients table
CREATE TABLE IF NOT EXISTS crm_clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  email text UNIQUE NOT NULL DEFAULT '',
  interest text NOT NULL DEFAULT '',
  budget numeric NOT NULL DEFAULT 0,
  transaction_score integer NOT NULL DEFAULT 0 CHECK (transaction_score >= 0 AND transaction_score <= 100),
  status text NOT NULL DEFAULT 'warm' CHECK (status IN ('hot', 'warm', 'cold')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE crm_clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anon select on crm_clients"
  ON crm_clients FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anon insert on crm_clients"
  ON crm_clients FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon update on crm_clients"
  ON crm_clients FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon delete on crm_clients"
  ON crm_clients FOR DELETE
  TO anon
  USING (true);

-- Analytics table
CREATE TABLE IF NOT EXISTS analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_name text NOT NULL DEFAULT '',
  metric_value numeric NOT NULL DEFAULT 0,
  timestamp timestamptz NOT NULL DEFAULT now(),
  property_id uuid REFERENCES properties(id) ON DELETE SET NULL,
  client_id uuid REFERENCES crm_clients(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anon select on analytics"
  ON analytics FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anon insert on analytics"
  ON analytics FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon update on analytics"
  ON analytics FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon delete on analytics"
  ON analytics FOR DELETE
  TO anon
  USING (true);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
CREATE INDEX IF NOT EXISTS idx_crm_clients_status ON crm_clients(status);
CREATE INDEX IF NOT EXISTS idx_analytics_metric_name ON analytics(metric_name);
CREATE INDEX IF NOT EXISTS idx_analytics_timestamp ON analytics(timestamp);
CREATE INDEX IF NOT EXISTS idx_analytics_property_id ON analytics(property_id);
CREATE INDEX IF NOT EXISTS idx_analytics_client_id ON analytics(client_id);
