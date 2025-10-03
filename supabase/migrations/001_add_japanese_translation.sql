-- Add japanese_translation column to vocabularies table
ALTER TABLE vocabularies ADD COLUMN japanese_translation TEXT;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_vocabularies_word ON vocabularies(word);
CREATE INDEX IF NOT EXISTS idx_vocabularies_difficulty ON vocabularies(difficulty_level);

-- Grant permissions to anon and authenticated roles
GRANT SELECT ON vocabularies TO anon;
GRANT ALL PRIVILEGES ON vocabularies TO authenticated;
GRANT SELECT ON categories TO anon;
GRANT ALL PRIVILEGES ON categories TO authenticated;