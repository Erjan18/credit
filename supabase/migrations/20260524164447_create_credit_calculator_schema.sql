/*
  # Credit Calculator Schema

  ## New Tables

  1. `profiles` - Extended user profiles with role management
     - `id` (uuid, PK, references auth.users)
     - `full_name` (text)
     - `phone` (text)
     - `role` (text: 'user' | 'admin')
     - `created_at` (timestamptz)

  2. `credit_types` - Types of credit products
     - `id` (uuid, PK)
     - `name` (text, slug: consumer/mortgage/car/business)
     - `display_name` (text, Russian label)
     - `min_amount`, `max_amount` (numeric, in KGS)
     - `min_term_months`, `max_term_months` (int)
     - `base_rate` (numeric, default APR %)
     - `is_active` (boolean)

  3. `banks` - Bank partners
     - `id` (uuid, PK)
     - `name` (text)
     - `logo_letter` (text, display letter)
     - `color` (text, brand color class)
     - `is_active` (boolean)

  4. `bank_offers` - Specific loan offers from banks
     - `id` (uuid, PK)
     - `bank_id` (uuid, FK -> banks)
     - `credit_type_id` (uuid, FK -> credit_types)
     - `name` (text)
     - `annual_rate` (numeric)
     - `min_amount`, `max_amount` (numeric)
     - `min_term_months`, `max_term_months` (int)
     - `is_active` (boolean)

  5. `calculations` - Saved user calculations
     - `id` (uuid, PK)
     - `user_id` (uuid, FK -> auth.users)
     - `credit_type` (text)
     - `amount` (numeric)
     - `term_months` (int)
     - `annual_rate` (numeric)
     - `monthly_payment` (numeric)
     - `total_payment` (numeric)
     - `overpayment` (numeric)
     - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Profiles: users can read/update own profile
  - Credit types & banks: anyone can read active records
  - Bank offers: anyone can read active records
  - Calculations: users can CRUD their own calculations; admins can read all
  - Admin-only mutations on credit_types, banks, bank_offers
*/

-- Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text DEFAULT '',
  phone text DEFAULT '',
  role text DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- Credit Types
CREATE TABLE IF NOT EXISTS credit_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  display_name text NOT NULL,
  min_amount numeric NOT NULL DEFAULT 10000,
  max_amount numeric NOT NULL DEFAULT 5000000,
  min_term_months int NOT NULL DEFAULT 6,
  max_term_months int NOT NULL DEFAULT 84,
  base_rate numeric NOT NULL DEFAULT 18.0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE credit_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active credit types"
  ON credit_types FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can insert credit types"
  ON credit_types FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update credit types"
  ON credit_types FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Banks
CREATE TABLE IF NOT EXISTS banks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_letter text NOT NULL DEFAULT 'B',
  color text NOT NULL DEFAULT 'blue',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE banks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active banks"
  ON banks FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can insert banks"
  ON banks FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update banks"
  ON banks FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Bank Offers
CREATE TABLE IF NOT EXISTS bank_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_id uuid REFERENCES banks(id) ON DELETE CASCADE,
  credit_type_id uuid REFERENCES credit_types(id) ON DELETE CASCADE,
  name text NOT NULL,
  annual_rate numeric NOT NULL,
  min_amount numeric NOT NULL,
  max_amount numeric NOT NULL,
  min_term_months int NOT NULL,
  max_term_months int NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bank_offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active bank offers"
  ON bank_offers FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can insert bank offers"
  ON bank_offers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update bank offers"
  ON bank_offers FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Calculations
CREATE TABLE IF NOT EXISTS calculations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  credit_type text NOT NULL,
  credit_type_display text NOT NULL DEFAULT '',
  amount numeric NOT NULL,
  term_months int NOT NULL,
  annual_rate numeric NOT NULL,
  monthly_payment numeric NOT NULL,
  total_payment numeric NOT NULL,
  overpayment numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE calculations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own calculations"
  ON calculations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own calculations"
  ON calculations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own calculations"
  ON calculations FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can read all calculations"
  ON calculations FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Seed: Credit types
INSERT INTO credit_types (name, display_name, min_amount, max_amount, min_term_months, max_term_months, base_rate)
VALUES
  ('consumer', 'Потребительский кредит', 10000, 3000000, 6, 84, 21.0),
  ('mortgage', 'Ипотека', 500000, 30000000, 60, 360, 14.5),
  ('car', 'Автокредит', 100000, 5000000, 12, 84, 17.0),
  ('business', 'Бизнес-кредит', 100000, 50000000, 12, 120, 22.0)
ON CONFLICT (name) DO NOTHING;

-- Seed: Banks
INSERT INTO banks (name, logo_letter, color)
VALUES
  ('KICB', 'K', 'blue'),
  ('Optima Bank', 'O', 'green'),
  ('Demir Bank', 'D', 'red'),
  ('Halyk Bank', 'H', 'orange'),
  ('RSK Bank', 'R', 'cyan')
ON CONFLICT DO NOTHING;

-- Trigger: create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
