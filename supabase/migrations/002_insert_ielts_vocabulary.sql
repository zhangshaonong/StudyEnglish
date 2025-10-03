-- Insert IELTS beginner vocabulary data

-- First, insert categories
INSERT INTO categories (id, name, description) VALUES 
('550e8400-e29b-41d4-a716-446655440001', 'IELTS基礎', 'IELTS試験の基礎レベル単語'),
('550e8400-e29b-41d4-a716-446655440002', '日常生活', '日常生活でよく使われる単語'),
('550e8400-e29b-41d4-a716-446655440003', '学術', '学術的な文脈で使われる単語')
ON CONFLICT (id) DO NOTHING;

-- Insert IELTS beginner vocabulary
INSERT INTO vocabularies (word, phonetic, definition, japanese_translation, example_sentence, difficulty_level, category_id) VALUES 
('abandon', '/əˈbændən/', 'to give up completely', '放棄する、見捨てる', 'They had to abandon their car in the snow.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('accurate', '/ˈækjərət/', 'correct and exact', '正確な', 'The weather forecast was very accurate.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('achieve', '/əˈtʃiːv/', 'to succeed in doing something', '達成する', 'She worked hard to achieve her goals.', 1, '550e8400-e29b-41d4-a716-446655440001'),
('active', '/ˈæktɪv/', 'doing things or moving around', '活発な、積極的な', 'He leads a very active lifestyle.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('adequate', '/ˈædɪkwət/', 'enough or satisfactory', '十分な、適切な', 'The salary is adequate for basic needs.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('admit', '/ədˈmɪt/', 'to accept that something is true', '認める、入学させる', 'He had to admit his mistake.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('advantage', '/ədˈvæntɪdʒ/', 'something that helps you', '利点、優位性', 'Speaking two languages is a great advantage.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('affect', '/əˈfekt/', 'to influence or change something', '影響を与える', 'The rain will affect our picnic plans.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('agree', '/əˈɡriː/', 'to have the same opinion', '同意する', 'I agree with your suggestion.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('allow', '/əˈlaʊ/', 'to let someone do something', '許可する', 'Smoking is not allowed in this building.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('amount', '/əˈmaʊnt/', 'how much of something', '量、金額', 'A large amount of money was spent.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('ancient', '/ˈeɪnʃənt/', 'very old', '古代の', 'They visited ancient ruins in Greece.', 2, '550e8400-e29b-41d4-a716-446655440003'),
('angry', '/ˈæŋɡri/', 'feeling mad or upset', '怒った', 'She was angry about the delay.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('appear', '/əˈpɪər/', 'to come into sight', '現れる、見える', 'The sun appeared from behind the clouds.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('approach', '/əˈproʊtʃ/', 'to come near or closer', '近づく、アプローチ', 'The train is approaching the station.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('argue', '/ˈɑːrɡjuː/', 'to disagree and discuss', '議論する、口論する', 'They often argue about politics.', 2, '550e8400-e29b-41d4-a716-446655440002'),
('arrange', '/əˈreɪndʒ/', 'to organize or plan', '手配する、整理する', 'Can you arrange a meeting for tomorrow?', 2, '550e8400-e29b-41d4-a716-446655440001'),
('arrive', '/əˈraɪv/', 'to reach a place', '到着する', 'The flight will arrive at 3 PM.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('assist', '/əˈsɪst/', 'to help someone', '援助する', 'The nurse will assist the doctor.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('attack', '/əˈtæk/', 'to try to hurt someone', '攻撃する', 'The dog might attack if threatened.', 2, '550e8400-e29b-41d4-a716-446655440002'),
('attempt', '/əˈtempt/', 'to try to do something', '試みる', 'She will attempt to climb the mountain.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('attract', '/əˈtrækt/', 'to draw attention or interest', '引きつける', 'The bright colors attract attention.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('avoid', '/əˈvɔɪd/', 'to stay away from', '避ける', 'Try to avoid heavy traffic.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('basic', '/ˈbeɪsɪk/', 'simple and fundamental', '基本的な', 'These are the basic rules of the game.', 1, '550e8400-e29b-41d4-a716-446655440001'),
('beautiful', '/ˈbjuːtɪfəl/', 'pleasing to look at', '美しい', 'The sunset was absolutely beautiful.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('benefit', '/ˈbenɪfɪt/', 'something good or helpful', '利益、恩恵', 'Exercise has many health benefits.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('brilliant', '/ˈbrɪljənt/', 'very bright or clever', '輝かしい、優秀な', 'She has a brilliant mind.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('build', '/bɪld/', 'to construct something', '建てる、構築する', 'They plan to build a new house.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('business', '/ˈbɪznəs/', 'commercial activity', 'ビジネス、事業', 'She owns a successful business.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('careful', '/ˈkerfəl/', 'paying attention to avoid mistakes', '注意深い', 'Be careful when crossing the street.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('certain', '/ˈsɜːrtən/', 'sure or definite', '確実な、ある', 'I am certain about my decision.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('challenge', '/ˈtʃælɪndʒ/', 'something difficult to do', '挑戦、課題', 'Learning a new language is a challenge.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('change', '/tʃeɪndʒ/', 'to become different', '変化する、変える', 'The weather can change quickly.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('character', '/ˈkærəktər/', 'the qualities of a person', '性格、文字', 'She has a strong character.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('choose', '/tʃuːz/', 'to pick or select', '選ぶ', 'You can choose any color you like.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('clear', '/klɪr/', 'easy to see or understand', '明確な、透明な', 'The instructions are very clear.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('collect', '/kəˈlekt/', 'to gather things together', '集める', 'He likes to collect old coins.', 2, '550e8400-e29b-41d4-a716-446655440002'),
('common', '/ˈkɑːmən/', 'happening often or usual', '一般的な、共通の', 'It is common to feel nervous before exams.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('compare', '/kəmˈper/', 'to look at differences', '比較する', 'Compare these two products before buying.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('complete', '/kəmˈpliːt/', 'to finish something', '完了する、完全な', 'Please complete this form.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('consider', '/kənˈsɪdər/', 'to think about carefully', '考慮する', 'Consider all options before deciding.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('contain', '/kənˈteɪn/', 'to have something inside', '含む', 'This box contains old photographs.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('continue', '/kənˈtɪnjuː/', 'to keep doing something', '続ける', 'Please continue with your work.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('control', '/kənˈtroʊl/', 'to have power over something', '制御する、管理する', 'You need to control your emotions.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('correct', '/kəˈrekt/', 'right or accurate', '正しい、訂正する', 'Your answer is correct.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('create', '/kriˈeɪt/', 'to make something new', '作る、創造する', 'Artists create beautiful paintings.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('culture', '/ˈkʌltʃər/', 'the way of life of people', '文化', 'Japanese culture is very interesting.', 2, '550e8400-e29b-41d4-a716-446655440003'),
('current', '/ˈkɜːrənt/', 'happening now', '現在の', 'What is the current temperature?', 2, '550e8400-e29b-41d4-a716-446655440001'),
('decide', '/dɪˈsaɪd/', 'to make a choice', '決める', 'I need to decide what to wear.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('decrease', '/dɪˈkriːs/', 'to become smaller', '減少する', 'The temperature will decrease tonight.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('develop', '/dɪˈveləp/', 'to grow or improve', '発達する、開発する', 'Children develop quickly.', 2, '550e8400-e29b-41d4-a716-446655440001'),
('different', '/ˈdɪfərənt/', 'not the same', '異なる', 'These two books are very different.', 1, '550e8400-e29b-41d4-a716-446655440002'),
('difficult', '/ˈdɪfɪkəlt/', 'hard to do', '困難な', 'This math problem is difficult.', 1, '550e8400-e29b-41d4-a716-446655440002');

-- Grant permissions for the new data
GRANT SELECT ON vocabularies TO anon;
GRANT ALL PRIVILEGES ON vocabularies TO authenticated;
GRANT SELECT ON categories TO anon;
GRANT ALL PRIVILEGES ON categories TO authenticated;