-- Create USERS table
CREATE TABLE IF NOT EXISTS USERS (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create CATEGORIES table
CREATE TABLE IF NOT EXISTS CATEGORIES (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create VOCABULARIES table
CREATE TABLE IF NOT EXISTS VOCABULARIES (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    word VARCHAR(200) NOT NULL,
    phonetic VARCHAR(200),
    definition TEXT NOT NULL,
    chinese_translation TEXT,
    example_sentence TEXT,
    difficulty_level INTEGER CHECK (difficulty_level BETWEEN 1 AND 5) DEFAULT 1,
    category_id UUID REFERENCES CATEGORIES(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create LEARNING_RECORDS table
CREATE TABLE IF NOT EXISTS LEARNING_RECORDS (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES USERS(id),
    vocabulary_id UUID REFERENCES VOCABULARIES(id),
    learning_type VARCHAR(20) CHECK (learning_type IN ('vocabulary', 'sentence')) NOT NULL,
    is_correct BOOLEAN NOT NULL,
    learning_time INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create LEARNING_GOALS table
CREATE TABLE IF NOT EXISTS LEARNING_GOALS (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES USERS(id),
    daily_words_goal INTEGER DEFAULT 10,
    daily_sentences_goal INTEGER DEFAULT 5,
    daily_time_goal INTEGER DEFAULT 30,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create LEARNING_STATISTICS table
CREATE TABLE IF NOT EXISTS LEARNING_STATISTICS (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES USERS(id),
    date DATE NOT NULL,
    words_learned INTEGER DEFAULT 0,
    sentences_practiced INTEGER DEFAULT 0,
    study_time INTEGER DEFAULT 0,
    accuracy_rate DECIMAL(5,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, date)
);

-- Enable RLS on all tables
ALTER TABLE USERS ENABLE ROW LEVEL SECURITY;
ALTER TABLE CATEGORIES ENABLE ROW LEVEL SECURITY;
ALTER TABLE VOCABULARIES ENABLE ROW LEVEL SECURITY;
ALTER TABLE LEARNING_RECORDS ENABLE ROW LEVEL SECURITY;
ALTER TABLE LEARNING_GOALS ENABLE ROW LEVEL SECURITY;
ALTER TABLE LEARNING_STATISTICS ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- USERS policies
CREATE POLICY "Users can view own profile" ON USERS FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON USERS FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON USERS FOR INSERT WITH CHECK (auth.uid() = id);

-- CATEGORIES policies (public read access)
CREATE POLICY "Anyone can view categories" ON CATEGORIES FOR SELECT TO PUBLIC USING (true);

-- VOCABULARIES policies (public read access)
CREATE POLICY "Anyone can view vocabularies" ON VOCABULARIES FOR SELECT TO PUBLIC USING (true);

-- LEARNING_RECORDS policies
CREATE POLICY "Users can view own learning records" ON LEARNING_RECORDS FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own learning records" ON LEARNING_RECORDS FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own learning records" ON LEARNING_RECORDS FOR UPDATE USING (auth.uid() = user_id);

-- LEARNING_GOALS policies
CREATE POLICY "Users can view own learning goals" ON LEARNING_GOALS FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own learning goals" ON LEARNING_GOALS FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own learning goals" ON LEARNING_GOALS FOR UPDATE USING (auth.uid() = user_id);

-- LEARNING_STATISTICS policies
CREATE POLICY "Users can view own learning statistics" ON LEARNING_STATISTICS FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own learning statistics" ON LEARNING_STATISTICS FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own learning statistics" ON LEARNING_STATISTICS FOR UPDATE USING (auth.uid() = user_id);

-- Grant permissions to anon and authenticated roles
GRANT SELECT ON CATEGORIES TO anon, authenticated;
GRANT SELECT ON VOCABULARIES TO anon, authenticated;
GRANT ALL PRIVILEGES ON USERS TO authenticated;
GRANT ALL PRIVILEGES ON LEARNING_RECORDS TO authenticated;
GRANT ALL PRIVILEGES ON LEARNING_GOALS TO authenticated;
GRANT ALL PRIVILEGES ON LEARNING_STATISTICS TO authenticated;

-- Insert initial categories
INSERT INTO CATEGORIES (name, description) VALUES
('Academic', 'Academic vocabulary for IELTS'),
('General', 'General vocabulary for daily use'),
('Business', 'Business and professional vocabulary'),
('Science', 'Scientific and technical vocabulary'),
('Arts', 'Arts and culture vocabulary'),
('Travel', 'Travel and tourism vocabulary')
ON CONFLICT DO NOTHING;

-- Insert sample vocabularies
INSERT INTO VOCABULARIES (word, phonetic, definition, chinese_translation, example_sentence, difficulty_level, category_id) 
SELECT 
    'analyze', 
    '/ˈænəlaɪz/', 
    'to examine something in detail in order to understand it better', 
    '分析', 
    'Scientists analyze data to find patterns.', 
    3, 
    c.id
FROM CATEGORIES c WHERE c.name = 'Academic'
ON CONFLICT DO NOTHING;

INSERT INTO VOCABULARIES (word, phonetic, definition, chinese_translation, example_sentence, difficulty_level, category_id) 
SELECT 
    'significant', 
    '/sɪɡˈnɪfɪkənt/', 
    'important or noticeable', 
    '重要的，显著的', 
    'There was a significant improvement in her English.', 
    4, 
    c.id
FROM CATEGORIES c WHERE c.name = 'Academic'
ON CONFLICT DO NOTHING;

INSERT INTO VOCABULARIES (word, phonetic, definition, chinese_translation, example_sentence, difficulty_level, category_id) 
SELECT 
    'communicate', 
    '/kəˈmjuːnɪkeɪt/', 
    'to share information with others by speaking, writing, moving your body, or using other signals', 
    '交流，沟通', 
    'It is important to communicate clearly in business.', 
    2, 
    c.id
FROM CATEGORIES c WHERE c.name = 'General'
ON CONFLICT DO NOTHING;