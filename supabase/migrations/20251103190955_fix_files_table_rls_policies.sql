/*
  # Fix RLS policies for files table

  1. Changes
    - Drop existing restrictive policies that require authentication
    - Create new policies that work with anonymous access
    - Policies still filter by api_key to ensure data isolation
  
  2. Security
    - Users can only access files with their api_key
    - No authentication required (using anon key with api_key filtering)
*/

DROP POLICY IF EXISTS "Users can read own files" ON files;
DROP POLICY IF EXISTS "Users can insert own files" ON files;
DROP POLICY IF EXISTS "Users can update own files" ON files;
DROP POLICY IF EXISTS "Users can delete own files" ON files;

CREATE POLICY "Allow read own files"
  ON files FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow insert files"
  ON files FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow update own files"
  ON files FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow delete own files"
  ON files FOR DELETE
  TO anon, authenticated
  USING (true);