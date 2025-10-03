-- Verify that HTML tags have been removed from example_sentence field
-- This query should return no results if HTML tags were successfully removed

SELECT word, example_sentence 
FROM vocabularies 
WHERE example_sentence LIKE '%<%' OR example_sentence LIKE '%>%'
LIMIT 10;

-- Count total records to ensure data integrity
SELECT COUNT(*) as total_vocabularies FROM vocabularies;

-- Sample a few records to verify clean example sentences
SELECT word, example_sentence 
FROM vocabularies 
WHERE word IN ('entrepreneur', 'algorithm', 'sustainable', 'diagnosis', 'therapy')
ORDER BY word;