-- Add more IELTS vocabulary words (40 intermediate to advanced level words)
-- Categories: Business, Technology, Environment, Education, Health, Society, Science

INSERT INTO vocabularies (word, definition, chinese_translation, japanese_translation, example_sentence, example_sentence_japanese, difficulty_level) VALUES

-- Business & Economics (8 words)
('entrepreneur', 'a person who starts and runs a business', '企业家', '起業家', 'The young entrepreneur launched a successful tech startup.', '若い起業家は成功したテック・スタートアップを立ち上げた。', 3),
('revenue', 'income generated from business operations', '收入，收益', '収益', 'The company''s revenue increased by 25% this quarter.', '会社の収益は今四半期に25%増加した。', 3),
('negotiate', 'to discuss and reach an agreement', '谈判，协商', '交渉する', 'We need to negotiate better terms with our suppliers.', '私たちはサプライヤーとより良い条件を交渉する必要がある。', 3),
('investment', 'money put into a business to make profit', '投资', '投資', 'Foreign investment has boosted the local economy.', '外国投資が地域経済を押し上げた。', 2),
('competitive', 'having strong desire to win or succeed', '竞争的', '競争力のある', 'Our prices are highly competitive in the market.', '私たちの価格は市場で非常に競争力がある。', 3),
('merger', 'combination of two companies into one', '合并', '合併', 'The merger created one of the largest companies in the industry.', 'その合併は業界最大級の企業の一つを生み出した。', 4),
('stakeholder', 'person with interest in a business', '利益相关者', 'ステークホルダー', 'All stakeholders must be consulted before making this decision.', 'この決定を下す前に、すべてのステークホルダーに相談しなければならない。', 4),
('subsidiary', 'company controlled by another company', '子公司', '子会社', 'The multinational corporation has subsidiaries in over 50 countries.', 'その多国籍企業は50カ国以上に子会社を持っている。', 4),

-- Technology & Innovation (8 words)
('algorithm', 'set of rules for solving problems', '算法', 'アルゴリズム', 'The search engine uses a complex algorithm to rank results.', '検索エンジンは複雑なアルゴリズムを使って結果をランク付けしている。', 4),
('artificial', 'made by humans, not natural', '人工的', '人工の', 'Artificial intelligence is transforming many industries.', '人工知能は多くの産業を変革している。', 3),
('innovation', 'introduction of new ideas or methods', '创新', '革新', 'Technological innovation drives economic growth.', '技術革新が経済成長を推進している。', 3),
('automation', 'use of machines to do work', '自动化', '自動化', 'Factory automation has increased productivity significantly.', '工場の自動化により生産性が大幅に向上した。', 4),
('cybersecurity', 'protection of computer systems', '网络安全', 'サイバーセキュリティ', 'Companies invest heavily in cybersecurity measures.', '企業はサイバーセキュリティ対策に多額の投資をしている。', 4),
('breakthrough', 'important discovery or development', '突破', 'ブレークスルー', 'Scientists achieved a major breakthrough in cancer research.', '科学者たちはがん研究で大きなブレークスルーを達成した。', 3),
('sophisticated', 'complex and advanced', '复杂的，精密的', '洗練された', 'The new smartphone has a sophisticated camera system.', '新しいスマートフォンには洗練されたカメラシステムが搭載されている。', 4),
('interface', 'point where systems meet and interact', '界面，接口', 'インターフェース', 'The user interface is intuitive and easy to navigate.', 'ユーザーインターフェースは直感的で操作しやすい。', 4),

-- Environment & Sustainability (8 words)
('sustainable', 'able to continue without harming environment', '可持续的', '持続可能な', 'We need to adopt more sustainable farming practices.', 'より持続可能な農業慣行を採用する必要がある。', 3),
('renewable', 'able to be replaced naturally', '可再生的', '再生可能な', 'Renewable energy sources are becoming more affordable.', '再生可能エネルギー源はより手頃な価格になってきている。', 3),
('conservation', 'protection and preservation of natural resources', '保护，保存', '保全', 'Wildlife conservation efforts have saved many endangered species.', '野生動物保全の取り組みにより、多くの絶滅危惧種が救われた。', 4),
('emission', 'production and discharge of gases', '排放', '排出', 'Carbon emissions must be reduced to combat climate change.', '気候変動と戦うために炭素排出量を削減しなければならない。', 4),
('biodiversity', 'variety of plant and animal life', '生物多样性', '生物多様性', 'Protecting biodiversity is crucial for ecosystem health.', '生物多様性を保護することは生態系の健康にとって重要である。', 5),
('ecosystem', 'community of living organisms and environment', '生态系统', '生態系', 'The forest ecosystem supports thousands of species.', '森林生態系は何千もの種を支えている。', 4),
('pollution', 'contamination of environment with harmful substances', '污染', '汚染', 'Air pollution poses serious health risks to urban populations.', '大気汚染は都市人口に深刻な健康リスクをもたらしている。', 3),
('deforestation', 'clearing of forests by cutting down trees', '森林砍伐', '森林伐採', 'Deforestation contributes significantly to global warming.', '森林伐採は地球温暖化に大きく寄与している。', 4),

-- Education & Learning (8 words)
('curriculum', 'subjects taught in school or course', '课程', 'カリキュラム', 'The school updated its curriculum to include coding classes.', '学校はコーディングクラスを含むようにカリキュラムを更新した。', 4),
('pedagogy', 'method and practice of teaching', '教学法', '教育学', 'Modern pedagogy emphasizes student-centered learning.', '現代の教育学は学生中心の学習を重視している。', 5),
('literacy', 'ability to read and write', '读写能力', '識字能力', 'Digital literacy is essential in today''s world.', 'デジタルリテラシーは今日の世界では不可欠である。', 3),
('assessment', 'evaluation of student performance', '评估', '評価', 'Continuous assessment helps track student progress.', '継続的な評価は学生の進歩を追跡するのに役立つ。', 4),
('scholarship', 'financial aid for students', '奖学金', '奨学金', 'She received a full scholarship to study at Harvard.', '彼女はハーバード大学で学ぶための全額奨学金を受けた。', 3),
('methodology', 'system of methods used in research', '方法论', '方法論', 'The research methodology was carefully designed and executed.', '研究方法論は慎重に設計され実行された。', 5),
('accreditation', 'official recognition of educational standards', '认证', '認定', 'The university received full accreditation from the education board.', 'その大学は教育委員会から完全な認定を受けた。', 5),
('dissertation', 'long essay for university degree', '论文', '論文', 'Writing a dissertation requires extensive research and analysis.', '論文を書くには広範囲な研究と分析が必要である。', 4),

-- Health & Medicine (8 words)
('diagnosis', 'identification of illness or problem', '诊断', '診断', 'Early diagnosis is crucial for successful treatment.', '早期診断は治療の成功にとって重要である。', 4),
('prevention', 'action taken to stop something happening', '预防', '予防', 'Prevention is better than cure when it comes to disease.', '病気に関しては予防は治療に勝る。', 3),
('epidemic', 'widespread occurrence of disease', '流行病', '流行病', 'The flu epidemic affected thousands of people.', 'インフルエンザの流行病は何千人もの人々に影響を与えた。', 4),
('vaccination', 'treatment with vaccine to prevent disease', '疫苗接种', 'ワクチン接種', 'Mass vaccination campaigns have eradicated many diseases.', '大規模なワクチン接種キャンペーンにより多くの病気が根絶された。', 4),
('rehabilitation', 'process of helping someone recover', '康复', 'リハビリテーション', 'Physical rehabilitation helped him walk again after the accident.', '理学療法により、事故後に彼は再び歩けるようになった。', 5),
('pharmaceutical', 'relating to medicinal drugs', '制药的', '製薬の', 'The pharmaceutical industry invests billions in drug research.', '製薬業界は薬物研究に数十億ドルを投資している。', 5),
('symptom', 'sign of illness or problem', '症状', '症状', 'Fever is a common symptom of many infections.', '発熱は多くの感染症の一般的な症状である。', 3),
('therapy', 'treatment to help with health problem', '治疗', '治療', 'Cognitive behavioral therapy is effective for treating anxiety.', '認知行動療法は不安の治療に効果的である。', 4);