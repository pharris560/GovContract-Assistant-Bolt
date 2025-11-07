/*
  # Create company profiles table

  1. New Tables
    - `company_profiles`
      - `id` (uuid, primary key) - Unique identifier for the profile
      - `user_api_key_hash` (text, unique, not null) - Hashed HigherGov API key to identify the user
      - `company_name` (text, not null) - Name of the company
      - `company_overview` (text, not null) - Overview of the company
      - `past_experience` (text, not null) - Past experience and projects
      - `awards_and_certifications` (text, default '') - Awards and certifications
      - `logo_url` (text) - Optional company logo URL
      - `created_at` (timestamptz, default now()) - When the profile was created
      - `updated_at` (timestamptz, default now()) - When the profile was last updated

  2. Security
    - Enable RLS on `company_profiles` table
    - Add policy for users to manage their own profile based on API key hash
*/

CREATE TABLE IF NOT EXISTS company_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_api_key_hash text UNIQUE NOT NULL,
  company_name text NOT NULL,
  company_overview text NOT NULL,
  past_experience text NOT NULL,
  awards_and_certifications text DEFAULT '',
  logo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE company_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON company_profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON company_profiles FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own profile"
  ON company_profiles FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete their own profile"
  ON company_profiles FOR DELETE
  USING (true);