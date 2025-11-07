/*
  # Create files table for workspace file management

  1. New Tables
    - `files`
      - `id` (uuid, primary key) - Unique identifier for the file
      - `api_key` (text) - API key to associate file with user
      - `file_name` (text) - Name of the file
      - `file_type` (text) - Type of file (proposal, document, etc.)
      - `file_content` (text) - The file content/data
      - `file_size` (integer) - Size of the file in bytes
      - `opportunity_id` (text, nullable) - Associated opportunity ID if applicable
      - `opportunity_title` (text, nullable) - Associated opportunity title if applicable
      - `solicitation_number` (text, nullable) - Associated solicitation number if applicable
      - `created_at` (timestamptz) - When the file was created
      - `updated_at` (timestamptz) - When the file was last updated
  
  2. Security
    - Enable RLS on `files` table
    - Add policy for users to read their own files
    - Add policy for users to insert their own files
    - Add policy for users to update their own files
    - Add policy for users to delete their own files
  
  3. Indexes
    - Add index on api_key for faster lookups
    - Add index on file_type for filtering
    - Add index on created_at for sorting
*/

CREATE TABLE IF NOT EXISTS files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  api_key text NOT NULL,
  file_name text NOT NULL,
  file_type text NOT NULL DEFAULT 'document',
  file_content text NOT NULL,
  file_size integer DEFAULT 0,
  opportunity_id text,
  opportunity_title text,
  solicitation_number text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own files"
  ON files FOR SELECT
  TO authenticated
  USING (api_key = current_setting('request.jwt.claims', true)::json->>'api_key');

CREATE POLICY "Users can insert own files"
  ON files FOR INSERT
  TO authenticated
  WITH CHECK (api_key = current_setting('request.jwt.claims', true)::json->>'api_key');

CREATE POLICY "Users can update own files"
  ON files FOR UPDATE
  TO authenticated
  USING (api_key = current_setting('request.jwt.claims', true)::json->>'api_key')
  WITH CHECK (api_key = current_setting('request.jwt.claims', true)::json->>'api_key');

CREATE POLICY "Users can delete own files"
  ON files FOR DELETE
  TO authenticated
  USING (api_key = current_setting('request.jwt.claims', true)::json->>'api_key');

CREATE INDEX IF NOT EXISTS idx_files_api_key ON files(api_key);
CREATE INDEX IF NOT EXISTS idx_files_type ON files(file_type);
CREATE INDEX IF NOT EXISTS idx_files_created_at ON files(created_at DESC);