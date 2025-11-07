/*
  # Create saved proposals table

  1. New Tables
    - `saved_proposals`
      - `id` (uuid, primary key) - Unique identifier for the proposal
      - `api_key` (text) - API key to associate proposal with user
      - `opportunity_id` (text) - ID of the contract opportunity
      - `opportunity_title` (text) - Title of the opportunity for reference
      - `solicitation_number` (text) - Solicitation number for reference
      - `proposal_content` (text) - The full drafted proposal text
      - `created_at` (timestamptz) - When the proposal was saved
      - `updated_at` (timestamptz) - When the proposal was last updated
  
  2. Security
    - Enable RLS on `saved_proposals` table
    - Add policy for users to read their own proposals
    - Add policy for users to insert their own proposals
    - Add policy for users to update their own proposals
    - Add policy for users to delete their own proposals
  
  3. Indexes
    - Add index on api_key for faster lookups
    - Add index on created_at for sorting
*/

CREATE TABLE IF NOT EXISTS saved_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  api_key text NOT NULL,
  opportunity_id text NOT NULL,
  opportunity_title text NOT NULL,
  solicitation_number text NOT NULL,
  proposal_content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE saved_proposals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own proposals"
  ON saved_proposals FOR SELECT
  TO authenticated
  USING (api_key = current_setting('request.jwt.claims', true)::json->>'api_key');

CREATE POLICY "Users can insert own proposals"
  ON saved_proposals FOR INSERT
  TO authenticated
  WITH CHECK (api_key = current_setting('request.jwt.claims', true)::json->>'api_key');

CREATE POLICY "Users can update own proposals"
  ON saved_proposals FOR UPDATE
  TO authenticated
  USING (api_key = current_setting('request.jwt.claims', true)::json->>'api_key')
  WITH CHECK (api_key = current_setting('request.jwt.claims', true)::json->>'api_key');

CREATE POLICY "Users can delete own proposals"
  ON saved_proposals FOR DELETE
  TO authenticated
  USING (api_key = current_setting('request.jwt.claims', true)::json->>'api_key');

CREATE INDEX IF NOT EXISTS idx_saved_proposals_api_key ON saved_proposals(api_key);
CREATE INDEX IF NOT EXISTS idx_saved_proposals_created_at ON saved_proposals(created_at DESC);