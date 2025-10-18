-- Add audio URL column to answers table
ALTER TABLE answers
ADD COLUMN answer_audio_url VARCHAR(255);

COMMENT ON COLUMN answers.answer_audio_url IS 'URL to the audio file for the answer text';

-- Add audio URL column for explanation to questions table
ALTER TABLE questions
ADD COLUMN explanation_audio_url VARCHAR(255);

COMMENT ON COLUMN questions.explanation_audio_url IS 'URL to the audio file for the explanation text';
