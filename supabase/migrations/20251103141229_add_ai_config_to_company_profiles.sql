/*
  # Add AI configuration fields to company profiles

  1. Changes to Tables
    - `company_profiles`
      - Add `ai_provider` (text) - The AI service provider (openai, anthropic, google)
      - Add `ai_api_key_encrypted` (text) - Encrypted AI API key for the user

  2. Notes
    - AI provider field stores which service the user wants to use for proposals
    - API key is stored encrypted for security
    - Both fields are required for AI-powered features
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_profiles' AND column_name = 'ai_provider'
  ) THEN
    ALTER TABLE company_profiles ADD COLUMN ai_provider text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_profiles' AND column_name = 'ai_api_key_encrypted'
  ) THEN
    ALTER TABLE company_profiles ADD COLUMN ai_api_key_encrypted text;
  END IF;
END $$;
