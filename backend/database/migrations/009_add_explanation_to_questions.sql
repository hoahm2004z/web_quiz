-- Add explanation column to questions table
ALTER TABLE questions
ADD COLUMN explanation TEXT;

-- Add a comment for clarity
COMMENT ON COLUMN questions.explanation IS 'Explanation for the correct answer.';
