import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Search, Filter, Star, Clock, Users, Bookmark, Edit, Trash2, Eye } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface Category {
  id: string;
  name: string;
  description?: string;
  color: string;
  created_at: string;
  user_id: string;
}

interface Vocabulary {
  id: string;
  word: string;
  pronunciation?: string;
  phonetic?: string;
  meaning: string;
  japanese_translation?: string;
  example_sentence?: string;
  difficulty_level: number;
  category_id: string;
  created_at: string;
  user_id: string;
  category?: Category;
}

const Library: React.FC = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [showNewCategoryForm, setShowNewCategoryForm] = useState(false);
  const [showNewVocabForm, setShowNewVocabForm] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    color: '#3B82F6'
  });
  const [newVocab, setNewVocab] = useState({
    word: '',
    pronunciation: '',
    meaning: '',
    example_sentence: '',
    difficulty_level: 1,
    category_id: ''
  });

  useEffect(() => {
    loadCategories();
    loadVocabularies();
  }, []);

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadVocabularies = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('vocabularies')
        .select(`
          *,
          category:categories(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVocabularies(data || []);
    } catch (error) {
      console.error('Error loading vocabularies:', error);
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async () => {
    if (!newCategory.name.trim()) return;
    
    try {
      const { data, error } = await supabase
        .from('categories')
        .insert([{
          name: newCategory.name,
          description: newCategory.description,
          color: newCategory.color
        }])
        .select();
      
      if (error) throw error;
      
      setNewCategory({ name: '', description: '', color: '#6366f1' });
      setShowNewCategoryForm(false);
      loadCategories();
    } catch (error) {
      console.error('Error creating category:', error);
    }
  };

  const createVocabulary = async () => {
    if (!newVocab.word.trim() || !newVocab.meaning.trim()) return;
    
    try {
      const { data, error } = await supabase
        .from('vocabularies')
        .insert([{
          word: newVocab.word,
          phonetic: newVocab.pronunciation,
          definition: newVocab.meaning,
          japanese_translation: newVocab.meaning,
          example_sentence: newVocab.example_sentence,
          difficulty_level: newVocab.difficulty_level,
          category_id: newVocab.category_id || null
        }])
        .select();
      
      if (error) throw error;
      
      setNewVocab({
        word: '',
        pronunciation: '',
        meaning: '',
        example_sentence: '',
        difficulty_level: 1,
        category_id: ''
      });
      setShowNewVocabForm(false);
      loadVocabularies();
    } catch (error) {
      console.error('Error creating vocabulary:', error);
    }
  };

  const deleteCategory = async (categoryId: string) => {
    if (!confirm('このカテゴリを削除しますか？関連する単語も削除されます。')) return;

    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', categoryId);

      if (error) throw error;

      loadCategories();
      loadVocabularies();
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const deleteVocabulary = async (vocabId: string) => {
    if (!confirm('この単語を削除しますか？')) return;

    try {
      const { error } = await supabase
        .from('vocabularies')
        .delete()
        .eq('id', vocabId);

      if (error) throw error;

      loadVocabularies();
    } catch (error) {
      console.error('Error deleting vocabulary:', error);
    }
  };

  const filteredVocabularies = vocabularies.filter(vocab => {
    const matchesSearch = vocab.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vocab.meaning.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || vocab.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryStats = (categoryId: string) => {
    const categoryVocabs = vocabularies.filter(vocab => vocab.category_id === categoryId);
    return {
      total: categoryVocabs.length,
      avgDifficulty: categoryVocabs.length > 0 
        ? categoryVocabs.reduce((sum, vocab) => sum + vocab.difficulty_level, 0) / categoryVocabs.length
        : 0
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">ライブラリを読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center justify-center">
            <BookOpen className="h-8 w-8 mr-3 text-purple-600" />
            単語帳ライブラリ
          </h1>
          <p className="text-gray-600">あなた専用の単語帳を管理しましょう</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <button 
            onClick={() => setShowNewCategoryForm(true)}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow flex items-center"
          >
            <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mr-4">
              <Plus className="text-purple-600" size={24} />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-800">新しいカテゴリを作成</h3>
              <p className="text-sm text-gray-600">単語を分類するカテゴリを追加</p>
            </div>
          </button>
          
          <button 
            onClick={() => setShowNewVocabForm(true)}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow flex items-center"
          >
            <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mr-4">
              <BookOpen className="text-blue-600" size={24} />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-800">新しい単語を追加</h3>
              <p className="text-sm text-gray-600">カスタム単語を単語帳に追加</p>
            </div>
          </button>
        </div>

        {/* New Category Form */}
        {showNewCategoryForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">新しいカテゴリを作成</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  カテゴリ名
                </label>
                <input
                  type="text"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="例: IELTS単語、ビジネス英語"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  説明（任意）
                </label>
                <textarea
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  rows={3}
                  placeholder="カテゴリの説明"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  カラー
                </label>
                <input
                  type="color"
                  value={newCategory.color}
                  onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                  className="w-20 h-10 border border-gray-300 rounded-lg"
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={createCategory}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  カテゴリを作成
                </button>
                <button
                  onClick={() => setShowNewCategoryForm(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  キャンセル
                </button>
              </div>
            </div>
          </div>
        )}

        {/* New Vocabulary Form */}
        {showNewVocabForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">新しい単語を追加</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    単語
                  </label>
                  <input
                    type="text"
                    value={newVocab.word}
                    onChange={(e) => setNewVocab({ ...newVocab, word: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="例: vocabulary"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    発音（任意）
                  </label>
                  <input
                    type="text"
                    value={newVocab.pronunciation}
                    onChange={(e) => setNewVocab({ ...newVocab, pronunciation: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="例: /vəˈkæbjʊləri/"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  意味
                </label>
                <input
                  type="text"
                  value={newVocab.meaning}
                  onChange={(e) => setNewVocab({ ...newVocab, meaning: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="例: 語彙、単語"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  例文（任意）
                </label>
                <textarea
                  value={newVocab.example_sentence}
                  onChange={(e) => setNewVocab({ ...newVocab, example_sentence: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                  placeholder="例: Building vocabulary is essential for language learning."
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    難易度レベル
                  </label>
                  <select
                    value={newVocab.difficulty_level}
                    onChange={(e) => setNewVocab({ ...newVocab, difficulty_level: Number(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={1}>初級</option>
                    <option value={2}>中級</option>
                    <option value={3}>上級</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    カテゴリ
                  </label>
                  <select
                    value={newVocab.category_id}
                    onChange={(e) => setNewVocab({ ...newVocab, category_id: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">カテゴリを選択</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={createVocabulary}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  単語を追加
                </button>
                <button
                  onClick={() => setShowNewVocabForm(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  キャンセル
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="単語や意味で検索..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">すべてのカテゴリ</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Categories */}
        {categories.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">カテゴリ</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((category) => {
                const stats = getCategoryStats(category.id);
                return (
                  <div key={category.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                    <div 
                      className="p-4 text-white"
                      style={{ backgroundColor: category.color }}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">{category.name}</h3>
                        <button
                          onClick={() => deleteCategory(category.id)}
                          className="text-white hover:text-red-200 p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {category.description && (
                        <p className="text-sm opacity-90 mt-1">{category.description}</p>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <BookOpen size={16} />
                          <span>{stats.total} 単語</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star size={16} className="text-yellow-500" />
                          <span>難易度 {stats.avgDifficulty.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Vocabularies */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            単語一覧 ({filteredVocabularies.length})
          </h2>
          
          {filteredVocabularies.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600 mb-2">
                {searchTerm || selectedCategory ? '検索結果がありません' : '単語がまだありません'}
              </h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || selectedCategory ? '検索条件を変更してください' : '新しい単語を追加して学習を始めましょう'}
              </p>
              {!searchTerm && !selectedCategory && (
                <button
                  onClick={() => setShowNewVocabForm(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  最初の単語を追加
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVocabularies.map((vocab) => (
                <div key={vocab.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-800">{vocab.word}</h3>
                      {vocab.phonetic && (
                        <p className="text-sm text-gray-500">{vocab.phonetic}</p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => deleteVocabulary(vocab.id)}
                        className="text-red-600 hover:text-red-700 p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 mb-3">{vocab.meaning}</p>
                  
                  {vocab.example_sentence && (
                    <p className="text-sm text-gray-600 italic mb-3">
                      "{vocab.example_sentence}"
                    </p>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {vocab.category && (
                        <span 
                          className="px-2 py-1 rounded-full text-xs font-medium text-white"
                          style={{ backgroundColor: vocab.category.color }}
                        >
                          {vocab.category.name}
                        </span>
                      )}
                      <span className="text-xs text-gray-500">
                        難易度: {vocab.difficulty_level === 1 ? '初級' : vocab.difficulty_level === 2 ? '中級' : '上級'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Library;