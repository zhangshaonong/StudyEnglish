-- Fix permissions for vocabularies table
-- Grant SELECT permission to anon role for vocabularies table
GRANT SELECT ON vocabularies TO anon;
GRANT SELECT ON categories TO anon;

-- Also grant permissions to authenticated role
GRANT ALL PRIVILEGES ON vocabularies TO authenticated;
GRANT ALL PRIVILEGES ON categories TO authenticated;
GRANT ALL PRIVILEGES ON learning_records TO authenticated;
GRANT ALL PRIVILEGES ON learning_statistics TO authenticated;
GRANT ALL PRIVILEGES ON learning_goals TO authenticated;

-- Check current permissions
SELECT grantee, table_name, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_schema = 'public' 
AND grantee IN ('anon', 'authenticated') 
ORDER BY table_name, grantee;