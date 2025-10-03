-- Remove HTML tags from example_sentence field in vocabularies table
-- This migration updates the existing records that were inserted with HTML tags

UPDATE vocabularies 
SET example_sentence = REPLACE(REPLACE(example_sentence, '<strong>', ''), '</strong>', '')
WHERE example_sentence LIKE '%<strong>%' OR example_sentence LIKE '%</strong>%';

-- Verify the update
-- SELECT word, example_sentence FROM vocabularies WHERE example_sentence LIKE '%<%' OR example_sentence LIKE '%>%';