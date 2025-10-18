-- This migration fixes an issue where the explanation_audio_url column might not have been added correctly.
-- Using IF NOT EXISTS makes this script safe to run even if the column already exists.
ALTER TABLE questions
ADD COLUMN IF NOT EXISTS explanation_audio_url VARCHAR(255);

COMMENT ON COLUMN questions.explanation_audio_url IS 'URL to the audio file for the explanation text';
