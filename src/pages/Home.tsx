import React, { useState, useEffect } from 'react';
import { BookOpen, MessageSquare, Target, TrendingUp, Calendar, Clock, Award, ChevronRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface DailyProgress {
  words: { learned: number; goal: number };
  sentences: { practiced: number; goal: number };
  studyTime: { minutes: number; goal: number };
}

interface RecentWord {
  id: string;
  word: string;
  definition: string;
  learned_at: string;
}

const Home: React.FC = () => {
  const { user } = useAuth();
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>({
    words: { learned: 0, goal: 20 },
    sentences: { practiced: 0, goal: 10 },
    studyTime: { minutes: 0, goal: 30 }
  });
  const [recentWords, setRecentWords] = useState<RecentWord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load today's learning records
      const today = new Date().toISOString().split('T')[0];
      const { data: todayRecords } = await supabase
        .from('learning_records')
        .select('*')
        .eq('user_id', user?.id)
        .gte('created_at', today)
        .lt('created_at', new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

      // Load user's goals
      const { data: goals } = await supabase
        .from('learning_goals')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      // Load recent words
      const { data: recentWordsData } = await supabase
        .from('learning_records')
        .select(`
          id,
          created_at,
          vocabulary_id,
          vocabularies!inner (
            id,
            word,
            meaning
          )
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(5);

      // Process the data
      const wordsLearned = todayRecords?.filter(r => r.record_type === 'vocabulary').length || 0;
      const sentencesPracticed = todayRecords?.filter(r => r.record_type === 'sentence').length || 0;
      const studyMinutes = todayRecords?.reduce((total, record) => {
        return total + (record.study_duration || 0);
      }, 0) || 0;

      setDailyProgress({
        words: { 
          learned: wordsLearned, 
          goal: goals?.daily_words_goal || 20 
        },
        sentences: { 
          practiced: sentencesPracticed, 
          goal: goals?.daily_sentences_goal || 10 
        },
        studyTime: { 
          minutes: Math.round(studyMinutes / 60), 
          goal: goals?.daily_study_time_goal || 30 
        }
      });

      // Format recent words
      const formattedRecentWords = recentWordsData?.map((record: any) => ({
        id: record.id,
        word: record.vocabularies.word || '',
        definition: record.vocabularies.meaning || '',
        learned_at: record.created_at
      })) || [];

      setRecentWords(formattedRecentWords);
    } catch (error) {
      console.error('ダッシュボードデータの読み込みエラー:', error);
    } finally {
      setLoading(false);
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const weeklyStats = {
    wordsLearned: 156,
    sentencesPracticed: 48,
    studyStreak: 7,
    accuracy: 87,
  };

  const quickActions = [
    {
      title: '単語学習',
      description: '新しい単語を学んで語彙力を向上させる',
      icon: BookOpen,
      color: 'bg-blue-500',
      link: '/vocabulary',
    },
    {
      title: '文章練習',
      description: '文章の発音と理解を練習する',
      icon: MessageSquare,
      color: 'bg-purple-500',
      link: '/sentences',
    },
    {
      title: '学習目標',
      description: '学習計画を設定・調整する',
      icon: Target,
      color: 'bg-green-500',
      link: '/goals',
    },
    {
      title: '学習統計',
      description: '学習進度と成果を確認する',
      icon: TrendingUp,
      color: 'bg-orange-500',
      link: '/statistics',
    },
  ];

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 70) return 'bg-blue-500';
    if (percentage >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Welcome Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                おかえりなさい！ 👋
              </h1>
              <p className="text-gray-600">
                今日は学習 <span className="font-semibold text-indigo-600">{weeklyStats.studyStreak}</span> 日目です。頑張りましょう！
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-indigo-600">{new Date().getDate()}</div>
              <div className="text-sm text-gray-600">
                {new Date().toLocaleDateString('zh-CN', { month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>
        </div>

        {/* Today's Progress */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar className="text-blue-500" size={24} />
今日の学習進度
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Words Progress */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="text-blue-500" size={20} />
                  <span className="font-medium text-gray-700">単語学習</span>
                </div>
                <span className="text-sm text-gray-600">
                  {dailyProgress.words.learned}/{dailyProgress.words.goal}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${
                    getProgressColor(getProgressPercentage(dailyProgress.words.learned, dailyProgress.words.goal))
                  }`}
                  style={{ width: `${getProgressPercentage(dailyProgress.words.learned, dailyProgress.words.goal)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500">
あと {Math.max(0, dailyProgress.words.goal - dailyProgress.words.learned)} 個の単語を学習
              </p>
            </div>

            {/* Sentences Progress */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="text-purple-500" size={20} />
                  <span className="font-medium text-gray-700">文章練習</span>
                </div>
                <span className="text-sm text-gray-600">
                  {dailyProgress.sentences.practiced}/{dailyProgress.sentences.goal}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${
                    getProgressColor(getProgressPercentage(dailyProgress.sentences.practiced, dailyProgress.sentences.goal))
                  }`}
                  style={{ width: `${getProgressPercentage(dailyProgress.sentences.practiced, dailyProgress.sentences.goal)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500">
あと {Math.max(0, dailyProgress.sentences.goal - dailyProgress.sentences.practiced)} 個の文章を練習
              </p>
            </div>

            {/* Time Progress */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="text-green-500" size={20} />
                  <span className="font-medium text-gray-700">学習時間</span>
                </div>
                <span className="text-sm text-gray-600">
                  {dailyProgress.studyTime.minutes}/{dailyProgress.studyTime.goal}分钟
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${
                    getProgressColor(getProgressPercentage(dailyProgress.studyTime.minutes, dailyProgress.studyTime.goal))
                  }`}
                  style={{ width: `${getProgressPercentage(dailyProgress.studyTime.minutes, dailyProgress.studyTime.goal)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500">
あと {Math.max(0, dailyProgress.studyTime.goal - dailyProgress.studyTime.minutes)} 分間学習
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">クイックスタート</h2>
            
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const IconComponent = action.icon;
                return (
                  <Link
                    key={index}
                    to={action.link}
                    className="group p-4 rounded-lg border-2 border-gray-100 hover:border-indigo-200 hover:shadow-md transition-all duration-200"
                  >
                    <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                      <IconComponent className="text-white" size={24} />
                    </div>
                    <h3 className="font-semibold text-gray-800 mb-1">{action.title}</h3>
                    <p className="text-xs text-gray-600">{action.description}</p>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Weekly Stats */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Award className="text-yellow-500" size={24} />
今週の成果
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{weeklyStats.wordsLearned}</div>
                <div className="text-sm text-gray-600">学習単語</div>
              </div>
              
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{weeklyStats.sentencesPracticed}</div>
                <div className="text-sm text-gray-600">練習文章</div>
              </div>
              
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{weeklyStats.studyStreak}</div>
                <div className="text-sm text-gray-600">連続日数</div>
              </div>
              
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{weeklyStats.accuracy}%</div>
                <div className="text-sm text-gray-600">正解率</div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Words */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">最近学習した単語</h2>
            <Link 
              to="/library" 
              className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-sm font-medium"
            >
すべて表示
              <ChevronRight size={16} />
            </Link>
          </div>
          
          <div className="space-y-3">
            {recentWords.length > 0 ? (
              recentWords.map((wordData) => (
                <div key={wordData.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-800">{wordData.word}</h3>
                      <button className="text-blue-500 hover:text-blue-700 transition-colors">
                        <Play size={16} />
                      </button>
                    </div>
                    <p className="text-sm text-gray-700 mt-1">{wordData.definition}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      学習時間: {new Date(wordData.learned_at).toLocaleDateString('ja-JP')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/vocabulary?word=${wordData.word}`}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs hover:bg-blue-200 transition-colors"
                    >
復習
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>まだ単語を学習していません</p>
                <Link 
                  to="/vocabulary"
                  className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mt-2 inline-block"
                >
学習を開始
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;