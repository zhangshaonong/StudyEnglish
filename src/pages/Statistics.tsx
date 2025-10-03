import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Calendar, TrendingUp, Target, Clock, BookOpen, Award, Star, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface LearningRecord {
  id: string;
  vocabulary_id: string;
  learned_at: string;
  accuracy_score: number;
  time_spent: number;
  user_id: string;
  vocabularies?: {
    category_id: string;
    word?: string;
    meaning?: string;
  };
}

interface DailyStats {
  date: string;
  words_learned: number;
  total_time: number;
  avg_accuracy: number;
}

interface CategoryStats {
  category_name: string;
  word_count: number;
  color: string;
  [key: string]: any;
}

const Statistics: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [totalWords, setTotalWords] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [avgAccuracy, setAvgAccuracy] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [weeklyData, setWeeklyData] = useState<DailyStats[]>([]);
  const [monthlyData, setMonthlyData] = useState<DailyStats[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryStats[]>([]);

  useEffect(() => {
    if (user) {
      loadStatistics();
    }
  }, [user]);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadOverallStats(),
        loadWeeklyStats(),
        loadMonthlyStats(),
        loadCategoryStats(),
        loadStreakDays()
      ]);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOverallStats = async () => {
    try {
      // Get total unique words learned
      const { data: wordsData, error: wordsError } = await supabase
        .from('learning_records')
        .select('vocabulary_id')
        .eq('user_id', user?.id);

      if (wordsError) throw wordsError;

      const uniqueWords = new Set(wordsData?.map(record => record.vocabulary_id) || []);
      setTotalWords(uniqueWords.size);

      // Get total time and average accuracy
      const { data: statsData, error: statsError } = await supabase
        .from('learning_records')
        .select('time_spent, accuracy_score')
        .eq('user_id', user?.id);

      if (statsError) throw statsError;

      if (statsData && statsData.length > 0) {
        const totalTimeMinutes = statsData.reduce((sum, record) => sum + (record.time_spent || 0), 0);
        const avgAcc = statsData.reduce((sum, record) => sum + (record.accuracy_score || 0), 0) / statsData.length;
        
        setTotalTime(Math.round(totalTimeMinutes / 60 * 10) / 10); // Convert to hours
        setAvgAccuracy(Math.round(avgAcc));
      }
    } catch (error) {
      console.error('Error loading overall stats:', error);
    }
  };

  const loadWeeklyStats = async () => {
    try {
      const today = new Date();
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      const { data, error } = await supabase
        .from('learning_records')
        .select('learned_at, vocabulary_id, time_spent, accuracy_score')
        .eq('user_id', user?.id)
        .gte('learned_at', weekAgo.toISOString())
        .order('learned_at', { ascending: true });

      if (error) throw error;

      // Group by day
      const dailyStats: { [key: string]: DailyStats } = {};
      const dayNames = ['日', '月', '火', '水', '木', '金', '土'];
      
      // Initialize last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const dayName = dayNames[date.getDay()];
        
        dailyStats[dateStr] = {
          date: dayName,
          words_learned: 0,
          total_time: 0,
          avg_accuracy: 0
        };
      }

      // Process records
      const dailyRecords: { [key: string]: any[] } = {};
      data?.forEach(record => {
        const dateStr = record.learned_at.split('T')[0];
        if (dailyStats[dateStr]) {
          if (!dailyRecords[dateStr]) {
            dailyRecords[dateStr] = [];
          }
          dailyRecords[dateStr].push(record);
        }
      });

      // Calculate stats for each day
      Object.keys(dailyRecords).forEach(dateStr => {
        const records = dailyRecords[dateStr];
        const uniqueWords = new Set(records.map(r => r.vocabulary_id));
        const totalTime = records.reduce((sum, r) => sum + (r.time_spent || 0), 0);
        const avgAcc = records.length > 0 
          ? records.reduce((sum, r) => sum + (r.accuracy_score || 0), 0) / records.length
          : 0;

        dailyStats[dateStr].words_learned = uniqueWords.size;
        dailyStats[dateStr].total_time = Math.round(totalTime);
        dailyStats[dateStr].avg_accuracy = Math.round(avgAcc);
      });

      setWeeklyData(Object.values(dailyStats));
    } catch (error) {
      console.error('Error loading weekly stats:', error);
    }
  };

  const loadMonthlyStats = async () => {
    try {
      const today = new Date();
      const sixMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 5, 1);
      
      const { data, error } = await supabase
        .from('learning_records')
        .select('learned_at, vocabulary_id, time_spent, accuracy_score')
        .eq('user_id', user?.id)
        .gte('learned_at', sixMonthsAgo.toISOString())
        .order('learned_at', { ascending: true });

      if (error) throw error;

      // Group by month
      const monthlyStats: { [key: string]: DailyStats } = {};
      const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
      
      // Initialize last 6 months
      for (let i = 5; i >= 0; i--) {
        const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const monthName = monthNames[date.getMonth()];
        
        monthlyStats[monthKey] = {
          date: monthName,
          words_learned: 0,
          total_time: 0,
          avg_accuracy: 0
        };
      }

      // Process records
      const monthlyRecords: { [key: string]: any[] } = {};
      data?.forEach(record => {
        const date = new Date(record.learned_at);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (monthlyStats[monthKey]) {
          if (!monthlyRecords[monthKey]) {
            monthlyRecords[monthKey] = [];
          }
          monthlyRecords[monthKey].push(record);
        }
      });

      // Calculate stats for each month
      Object.keys(monthlyRecords).forEach(monthKey => {
        const records = monthlyRecords[monthKey];
        const uniqueWords = new Set(records.map(r => r.vocabulary_id));
        const totalTime = records.reduce((sum, r) => sum + (r.time_spent || 0), 0);
        const avgAcc = records.length > 0 
          ? records.reduce((sum, r) => sum + (r.accuracy_score || 0), 0) / records.length
          : 0;

        monthlyStats[monthKey].words_learned = uniqueWords.size;
        monthlyStats[monthKey].total_time = Math.round(totalTime / 60); // Convert to hours
        monthlyStats[monthKey].avg_accuracy = Math.round(avgAcc);
      });

      setMonthlyData(Object.values(monthlyStats));
    } catch (error) {
      console.error('Error loading monthly stats:', error);
    }
  };

  const loadCategoryStats = async () => {
    try {
      const { data, error } = await supabase
        .from('learning_records')
        .select(`
          vocabulary_id,
          vocabularies!inner(
            category_id
          )
        `)
        .eq('user_id', user?.id);

      if (error) throw error;

      // Get category information
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('id, name, color');

      if (categoriesError) throw categoriesError;

      // Create category lookup
      const categoryLookup: { [key: string]: { name: string; color: string } } = {};
      categoriesData?.forEach(cat => {
        categoryLookup[cat.id] = {
          name: cat.name,
          color: cat.color
        };
      });

      // Count words by category
      const categoryCount: { [key: string]: { name: string; color: string; count: Set<string> } } = {};
      
      data?.forEach((record: any) => {
        const categoryId = record.vocabularies.category_id;
        if (categoryId && categoryLookup[categoryId]) {
          const category = categoryLookup[categoryId];
          if (!categoryCount[categoryId]) {
            categoryCount[categoryId] = {
              name: category.name,
              color: category.color,
              count: new Set()
            };
          }
          categoryCount[categoryId].count.add(record.vocabulary_id);
        }
      });

      const categoryStats = Object.values(categoryCount).map(cat => ({
        category_name: cat.name,
        word_count: cat.count.size,
        color: cat.color
      }));

      setCategoryData(categoryStats);
    } catch (error) {
      console.error('Error loading category stats:', error);
    }
  };

  const loadStreakDays = async () => {
    try {
      const { data, error } = await supabase
        .from('learning_records')
        .select('learned_at')
        .eq('user_id', user?.id)
        .order('learned_at', { ascending: false });

      if (error) throw error;

      if (!data || data.length === 0) {
        setStreakDays(0);
        return;
      }

      // Get unique learning dates
      const uniqueDates = [...new Set(data.map(record => 
        record.learned_at.split('T')[0]
      ))].sort().reverse();

      let streak = 0;
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      // Check if learned today or yesterday to start counting
      if (uniqueDates[0] === today || uniqueDates[0] === yesterday) {
        let currentDate = uniqueDates[0] === today ? today : yesterday;
        
        for (const date of uniqueDates) {
          if (date === currentDate) {
            streak++;
            // Move to previous day
            const prevDate = new Date(currentDate);
            prevDate.setDate(prevDate.getDate() - 1);
            currentDate = prevDate.toISOString().split('T')[0];
          } else {
            break;
          }
        }
      }

      setStreakDays(streak);
    } catch (error) {
      console.error('Error loading streak days:', error);
    }
  };

  const achievements = [
    { id: 1, title: '単語学習デビュー', description: '最初の単語を学習', icon: '🎯', earned: totalWords > 0 },
    { id: 2, title: '継続学習', description: '7日連続で学習', icon: '🔥', earned: streakDays >= 7 },
    { id: 3, title: '単語マスター', description: '100個の単語を学習', icon: '📚', earned: totalWords >= 100 },
    { id: 4, title: '完璧な発音', description: '平均正解率95%達成', icon: '🎤', earned: avgAccuracy >= 95 },
    { id: 5, title: '学習の星', description: '30日連続で学習', icon: '⭐', earned: streakDays >= 30 },
    { id: 6, title: '単語の達人', description: '500個の単語を学習', icon: '👑', earned: totalWords >= 500 }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">統計データを読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center justify-center">
            <BarChart className="h-8 w-8 mr-3 text-blue-600" />
            学習統計
          </h1>
          <p className="text-gray-600">あなたの学習進捗と成果を確認しましょう</p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">学習済み単語数</p>
                <p className="text-2xl font-bold text-gray-900">{totalWords.toLocaleString()}</p>
                <p className="text-xs text-blue-600 flex items-center mt-1">
                  <BookOpen className="h-3 w-3 mr-1" />
                  累計学習数
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">総学習時間</p>
                <p className="text-2xl font-bold text-gray-900">{totalTime}h</p>
                <p className="text-xs text-green-600 flex items-center mt-1">
                  <Clock className="h-3 w-3 mr-1" />
                  累計時間
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">平均正解率</p>
                <p className="text-2xl font-bold text-gray-900">{avgAccuracy}%</p>
                <p className="text-xs text-purple-600 flex items-center mt-1">
                  <Target className="h-3 w-3 mr-1" />
                  全体平均
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">連続学習日数</p>
                <p className="text-2xl font-bold text-gray-900">{streakDays}日</p>
                <p className="text-xs text-orange-600 flex items-center mt-1">
                  <Award className="h-3 w-3 mr-1" />
                  現在の記録
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Weekly Progress */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">今週の学習進捗</h2>
            {weeklyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="words_learned" fill="#3B82F6" name="学習単語数" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                <div className="text-center">
                  <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>まだ学習データがありません</p>
                </div>
              </div>
            )}
          </div>

          {/* Monthly Trend */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">月別学習推移</h2>
            {monthlyData.length > 0 && monthlyData.some(d => d.words_learned > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="words_learned" stroke="#10B981" strokeWidth={3} name="学習単語数" />
                  <Line type="monotone" dataKey="avg_accuracy" stroke="#F59E0B" strokeWidth={3} name="平均正解率(%)" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                <div className="text-center">
                  <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>まだ月別データがありません</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Category Distribution */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">カテゴリ別学習分布</h2>
            {categoryData.length > 0 ? (
              <>
                <div className="flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="word_count"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-1 gap-2 mt-4">
                  {categoryData.map((category, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        ></div>
                        <span className="text-sm text-gray-600">{category.category_name}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-800">{category.word_count}語</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                <div className="text-center">
                  <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>まだカテゴリデータがありません</p>
                </div>
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">達成バッジ</h2>
            <div className="grid grid-cols-2 gap-4">
              {achievements.map((achievement) => (
                <div 
                  key={achievement.id} 
                  className={`p-4 rounded-lg border-2 transition-all ${
                    achievement.earned 
                      ? 'border-yellow-300 bg-yellow-50' 
                      : 'border-gray-200 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="text-center">
                    <div className="text-2xl mb-2">{achievement.icon}</div>
                    <h3 className={`font-semibold text-sm ${
                      achievement.earned ? 'text-yellow-800' : 'text-gray-600'
                    }`}>
                      {achievement.title}
                    </h3>
                    <p className={`text-xs mt-1 ${
                      achievement.earned ? 'text-yellow-600' : 'text-gray-500'
                    }`}>
                      {achievement.description}
                    </p>
                    {achievement.earned && (
                      <div className="mt-2">
                        <Star className="h-4 w-4 text-yellow-500 mx-auto" fill="currentColor" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;