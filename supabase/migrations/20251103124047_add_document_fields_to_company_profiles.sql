/*
  # Add document fields to company profiles

  1. Changes to Tables
    - `company_profiles`
      - Add `mission_statement_url` (text) - URL to uploaded mission statement PDF
      - Add `resume_url` (text) - URL to uploaded past experience/resume PDF
      - Add `certifications_url` (text) - URL to uploaded awards/certifications PDF
      - Add `mission_statement_text` (text) - Extracted text from mission statement PDF
      - Add `resume_text` (text) - Extracted text from resume PDF
      - Add `certifications_text` (text) - Extracted text from certifications PDF

  2. Notes
    - Document URLs store the Supabase storage public URLs
    - Text fields store extracted content from PDFs for AI processing
    - All document fields are optional
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_profiles' AND column_name = 'mission_statement_url'
  ) THEN
    ALTER TABLE company_profiles ADD COLUMN mission_statement_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_profiles' AND column_name = 'resume_url'
  ) THEN
    ALTER TABLE company_profiles ADD COLUMN resume_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_profiles' AND column_name = 'certifications_url'
  ) THEN
    ALTER TABLE company_profiles ADD COLUMN certifications_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_profiles' AND column_name = 'mission_statement_text'
  ) THEN
    ALTER TABLE company_profiles ADD COLUMN mission_statement_text text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_profiles' AND column_name = 'resume_text'
  ) THEN
    ALTER TABLE company_profiles ADD COLUMN resume_text text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_profiles' AND column_name = 'certifications_text'
  ) THEN
    ALTER TABLE company_profiles ADD COLUMN certifications_text text;
  END IF;
END $$;
