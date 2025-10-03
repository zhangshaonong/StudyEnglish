import React, { useState, useEffect } from 'react';
import { User, Bell, Volume2, Globe, Moon, Shield, HelpCircle, LogOut, Save, Settings as SettingsIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

interface UserSettings {
  id?: string;
  user_id: string;
  username: string;
  email: string;
  learning_goal: string;
  notifications_enabled: boolean;
  achievements_enabled: boolean;
  daily_summary_enabled: boolean;
  speech_rate: number;
  volume: number;
  accent: string;
  interface_language: string;
  dark_mode: boolean;
  updated_at?: string;
}

const Settings: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({
    user_id: user?.id || '',
    username: user?.user_metadata?.username || '',
    email: user?.email || '',
    learning_goal: 'IELTS試験',
    notifications_enabled: true,
    achievements_enabled: true,
    daily_summary_enabled: false,
    speech_rate: 1.0,
    volume: 80,
    accent: 'アメリカ英語',
    interface_language: '日本語',
    dark_mode: false
  });

  useEffect(() => {
    if (user) {
      loadUserSettings();
    }
  }, [user]);

  const loadUserSettings = async () => {
    try {
      setLoading(true);
      
      // Since we don't have a user_settings table, we'll use default settings
      // In a real implementation, you would query the user settings from the database
      setSettings(prev => ({
        ...prev,
        user_id: user?.id || '',
        username: user?.user_metadata?.username || 'ユーザー',
        email: user?.email || ''
      }));
    } catch (error) {
      console.error('Error loading user settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      
      // In a real implementation, you would save settings to a user_settings table
      // For now, we'll just simulate saving
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update user metadata if username changed
      if (settings.username !== user?.user_metadata?.username) {
        const { error } = await supabase.auth.updateUser({
          data: { username: settings.username }
        });
        if (error) throw error;
      }
      
      alert('設定が保存されました！');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('設定の保存に失敗しました。');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('ログアウトしますか？')) {
      try {
        await signOut();
        navigate('/login');
      } catch (error) {
        console.error('Error signing out:', error);
      }
    }
  };

  const updateSetting = (key: keyof UserSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">設定を読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center justify-center">
            <SettingsIcon className="h-8 w-8 mr-3 text-purple-600" />
            設定
          </h1>
          <p className="text-gray-600">学習体験をカスタマイズしましょう</p>
        </div>

        {/* Profile Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <User className="mr-2" size={20} />
            プロフィール
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ユーザー名</label>
              <input 
                type="text" 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={settings.username}
                onChange={(e) => updateSetting('username', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">メールアドレス</label>
              <input 
                type="email" 
                className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
                value={settings.email}
                disabled
              />
              <p className="text-xs text-gray-500 mt-1">メールアドレスは変更できません</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">学習目標</label>
              <select 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={settings.learning_goal}
                onChange={(e) => updateSetting('learning_goal', e.target.value)}
              >
                <option>IELTS試験</option>
                <option>TOEFL試験</option>
                <option>日常会話</option>
                <option>ビジネス英語</option>
                <option>学術英語</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Bell className="mr-2" size={20} />
            通知設定
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">学習リマインダー</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={settings.notifications_enabled}
                  onChange={(e) => updateSetting('notifications_enabled', e.target.checked)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">達成通知</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={settings.achievements_enabled}
                  onChange={(e) => updateSetting('achievements_enabled', e.target.checked)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">日次サマリー</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={settings.daily_summary_enabled}
                  onChange={(e) => updateSetting('daily_summary_enabled', e.target.checked)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Audio Settings */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Volume2 className="mr-2" size={20} />
            音声設定
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                音声速度: {settings.speech_rate}x
              </label>
              <input 
                type="range" 
                min="0.5" 
                max="2" 
                step="0.1" 
                value={settings.speech_rate}
                onChange={(e) => updateSetting('speech_rate', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>遅い</span>
                <span>標準</span>
                <span>速い</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                音量: {settings.volume}%
              </label>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={settings.volume}
                onChange={(e) => updateSetting('volume', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">発音アクセント</label>
              <select 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={settings.accent}
                onChange={(e) => updateSetting('accent', e.target.value)}
              >
                <option>アメリカ英語</option>
                <option>イギリス英語</option>
                <option>オーストラリア英語</option>
              </select>
            </div>
          </div>
        </div>

        {/* Language & Theme */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Globe className="mr-2" size={20} />
            言語とテーマ
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">インターフェース言語</label>
              <select 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={settings.interface_language}
                onChange={(e) => updateSetting('interface_language', e.target.value)}
              >
                <option>日本語</option>
                <option>English</option>
                <option>中文</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Moon className="mr-2" size={20} />
                <span className="text-gray-700">ダークモード</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={settings.dark_mode}
                  onChange={(e) => updateSetting('dark_mode', e.target.checked)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Privacy & Security */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Shield className="mr-2" size={20} />
            プライバシーとセキュリティ
          </h2>
          <div className="space-y-3">
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors">
              パスワード変更
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors">
              データエクスポート
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors text-red-600">
              アカウント削除
            </button>
          </div>
        </div>

        {/* Help & Support */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <HelpCircle className="mr-2" size={20} />
            ヘルプとサポート
          </h2>
          <div className="space-y-3">
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors">
              使用方法チュートリアル
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors">
              よくある質問
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors">
              カスタマーサポート
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors">
              フィードバック送信
            </button>
          </div>
        </div>

        {/* Save Settings */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <button 
            onClick={handleSaveSettings}
            disabled={saving}
            className="w-full flex items-center justify-center p-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white rounded-lg transition-colors font-medium"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                保存中...
              </>
            ) : (
              <>
                <Save className="mr-2" size={20} />
                設定を保存
              </>
            )}
          </button>
        </div>

        {/* Logout */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center p-4 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium"
          >
            <LogOut className="mr-2" size={20} />
            ログアウト
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;