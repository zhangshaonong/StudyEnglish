import React, { useState, useEffect } from 'react';
import { BookOpen, Play, Pause, RotateCcw, CheckCircle, Volume2, Mic, PenTool, Target, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useSpeech, useSpeechRecognition } from '../hooks/useSpeech';

interface Sentence {
  id: string;
  english_text: string;
  japanese_translation: string;
  category: string;
  difficulty_level: string;
  grammar_points: string[];
  key_vocabulary: string[];
  usage_context: string;
  created_at: string;
}

interface SentencePractice {
  id: string;
  user_id: string;
  sentence_id: string;
  practice_type: string;
  completed: boolean;
  score: number;
  practice_date: string;
}

const Sentences: React.FC = () => {
  const { user } = useAuth();
  const [sentences, setSentences] = useState<Sentence[]>([]);
  const [currentSentence, setCurrentSentence] = useState<Sentence | null>(null);
  const [loading, setLoading] = useState(true);
  const [dailyProgress, setDailyProgress] = useState({ practiced: 0, target: 10 });
  const [practiceResult, setPracticeResult] = useState<{ score: number; feedback: string } | null>(null);
  
  const { speak, isSpeaking, stopSpeaking } = useSpeech();
  const { 
    transcript, 
    isListening, 
    startListening, 
    stopListening, 
    confidence 
  } = useSpeechRecognition();

  useEffect(() => {
    if (user) {
      loadSentences();
      loadDailyProgress();
    }
  }, [user]);

  const loadSentences = async () => {
    try {
      setLoading(true);
      
      // For now, create some sample sentences since we don't have a sentences table
      const sampleSentences: Sentence[] = [
        {
          id: '1',
          english_text: "The weather is particularly beautiful today.",
          japanese_translation: "今天的天気は特に美しいです。",
          difficulty_level: "初級",
          category: "日常会話",
          grammar_points: [],
          key_vocabulary: [],
          usage_context: "日常会話",
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          english_text: "I would like to make a reservation for dinner.",
          japanese_translation: "夕食の予約をしたいのですが。",
          difficulty_level: "中級",
          category: "レストラン",
          grammar_points: [],
          key_vocabulary: [],
          usage_context: "レストラン",
          created_at: new Date().toISOString()
        },
        {
          id: '3',
          english_text: "The economic situation has significantly improved over the past year.",
          japanese_translation: "経済状況は過去1年間で大幅に改善されました。",
          difficulty_level: "上級",
          category: "ビジネス英語",
          grammar_points: [],
          key_vocabulary: [],
          usage_context: "ビジネス英語",
          created_at: new Date().toISOString()
        },
        {
          id: '4',
          english_text: "Could you please help me find the nearest subway station?",
          japanese_translation: "最寄りの地下鉄駅を見つけるのを手伝っていただけませんか？",
          difficulty_level: "中級",
          category: "交通",
          grammar_points: [],
          key_vocabulary: [],
          usage_context: "交通",
          created_at: new Date().toISOString()
        },
        {
          id: '5',
          english_text: "I'm looking forward to meeting you next week.",
          japanese_translation: "来週お会いできるのを楽しみにしています。",
          difficulty_level: "初級",
          category: "ビジネス英語",
          grammar_points: [],
          key_vocabulary: [],
          usage_context: "ビジネス英語",
          created_at: new Date().toISOString()
        }
      ];
      
      setSentences(sampleSentences);
      if (sampleSentences.length > 0) {
        setCurrentSentence(sampleSentences[0]);
      }
    } catch (error) {
      console.error('Error loading sentences:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDailyProgress = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Since we don't have a sentence_records table, we'll simulate progress
      // In a real implementation, you would query the sentence practice records
      const practiced = Math.floor(Math.random() * 5); // Simulate 0-4 sentences practiced
      
      setDailyProgress({ practiced, target: 10 });
    } catch (error) {
      console.error('Error loading daily progress:', error);
    }
  };

  const handlePlaySentence = (sentence: Sentence) => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speak(sentence.english_text);
    }
  };

  const handleStartPractice = () => {
    if (isListening) {
      stopListening();
      evaluatePronunciation();
    } else {
      setPracticeResult(null);
      startListening();
    }
  };

  const evaluatePronunciation = () => {
    if (!currentSentence || !transcript) return;
    
    // Simple pronunciation evaluation based on transcript similarity
    const originalWords = currentSentence.english_text.toLowerCase().replace(/[^a-z\s]/g, '').split(' ');
    const spokenWords = transcript.toLowerCase().replace(/[^a-z\s]/g, '').split(' ');
    
    let matchCount = 0;
    const minLength = Math.min(originalWords.length, spokenWords.length);
    
    for (let i = 0; i < minLength; i++) {
      if (originalWords[i] === spokenWords[i]) {
        matchCount++;
      }
    }
    
    const accuracy = Math.round((matchCount / originalWords.length) * 100);
    const confidenceScore = Math.round((confidence || 0) * 100);
    const finalScore = Math.round((accuracy + confidenceScore) / 2);
    
    let feedback = "もう一度練習してみましょう。";
    if (finalScore >= 90) {
      feedback = "素晴らしい発音です！";
    } else if (finalScore >= 75) {
      feedback = "とても良い発音です。";
    } else if (finalScore >= 60) {
      feedback = "良い発音です。もう少し練習しましょう。";
    }
    
    setPracticeResult({ score: finalScore, feedback });
    
    // Record the practice (in a real app, save to database)
    recordPractice(finalScore);
  };

  const recordPractice = async (score: number) => {
    try {
      // In a real implementation, you would save to a sentence_records table
      // For now, we'll just update the daily progress
      setDailyProgress(prev => ({
        ...prev,
        practiced: Math.min(prev.practiced + 1, prev.target)
      }));
    } catch (error) {
      console.error('Error recording practice:', error);
    }
  };

  const handleNextSentence = () => {
    const currentIndex = sentences.findIndex(s => s.id === currentSentence?.id);
    const nextIndex = (currentIndex + 1) % sentences.length;
    setCurrentSentence(sentences[nextIndex]);
    setPracticeResult(null);
  };

  const handleResetPractice = () => {
    setPracticeResult(null);
    stopListening();
    stopSpeaking();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">文章を読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!currentSentence) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 p-4 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">練習できる文章がありません</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center justify-center">
            <BookOpen className="h-8 w-8 mr-3 text-green-600" />
            文章練習
          </h1>
          <p className="text-gray-600">文章練習で英語表現力を向上させましょう</p>
        </div>

        {/* Progress */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">今日の進捗</h2>
            <span className="text-sm text-gray-600">{dailyProgress.practiced}/{dailyProgress.target} 文章</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-green-500 h-3 rounded-full transition-all duration-300" 
              style={{ width: `${(dailyProgress.practiced / dailyProgress.target) * 100}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {dailyProgress.practiced >= dailyProgress.target 
              ? "今日の目標達成！素晴らしいです！" 
              : `あと${dailyProgress.target - dailyProgress.practiced}文章で今日の目標達成です`
            }
          </p>
        </div>

        {/* Current Sentence Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                currentSentence.difficulty_level === '初級' ? 'bg-green-100 text-green-800' :
                currentSentence.difficulty_level === '中級' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {currentSentence.difficulty_level}
              </span>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                {currentSentence.category}
              </span>
            </div>
            <button 
              onClick={() => handlePlaySentence(currentSentence)}
              className={`p-3 rounded-full transition-colors ${
                isSpeaking 
                  ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                  : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
              }`}
            >
              {isSpeaking ? <Pause size={24} /> : <Volume2 size={24} />}
            </button>
          </div>

          {/* English Sentence */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-600 mb-3">英語文章</h3>
            <p className="text-xl text-gray-800 leading-relaxed font-medium">
              {currentSentence.english_text}
            </p>
          </div>

          {/* Chinese Translation */}
          <div className="mb-8">
            <h3 className="text-sm font-medium text-gray-600 mb-3">日本語訳</h3>
            <p className="text-lg text-gray-700">{currentSentence.japanese_translation}</p>
          </div>

          {/* Practice Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-800 mb-4">発音練習</h3>
            
            {/* Practice Controls */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <button 
                onClick={() => handlePlaySentence(currentSentence)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-colors ${
                  isSpeaking 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isSpeaking ? <Pause size={18} /> : <Play size={18} />}
                {isSpeaking ? '停止' : '音声再生'}
              </button>
              
              <button 
                onClick={handleStartPractice}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-colors ${
                  isListening 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                <Mic size={18} />
                {isListening ? '録音停止' : '録音開始'}
              </button>
              
              <button 
                onClick={handleResetPractice}
                className="flex items-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <RotateCcw size={18} />
                リセット
              </button>
            </div>

            {/* Listening Status */}
            {isListening && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-green-800">録音中...</span>
                </div>
                <p className="text-sm text-green-700">文章を読み上げてください</p>
              </div>
            )}

            {/* Transcript */}
            {transcript && (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="text-sm font-medium text-blue-800 mb-2">認識された音声:</h4>
                <p className="text-blue-700">{transcript}</p>
                {confidence && (
                  <p className="text-xs text-blue-600 mt-1">
                    信頼度: {Math.round(confidence * 100)}%
                  </p>
                )}
              </div>
            )}

            {/* Practice Result */}
            {practiceResult && (
              <div className={`p-6 rounded-lg border-2 ${
                practiceResult.score >= 75 
                  ? 'bg-green-50 border-green-200' 
                  : practiceResult.score >= 60 
                  ? 'bg-yellow-50 border-yellow-200'
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center gap-3 mb-3">
                  {practiceResult.score >= 75 ? (
                    <CheckCircle className="text-green-500" size={24} />
                  ) : (
                    <Target className="text-yellow-500" size={24} />
                  )}
                  <span className={`text-lg font-semibold ${
                    practiceResult.score >= 75 
                      ? 'text-green-800' 
                      : practiceResult.score >= 60 
                      ? 'text-yellow-800'
                      : 'text-red-800'
                  }`}>
                    発音スコア: {practiceResult.score}点
                  </span>
                </div>
                <p className={`text-sm ${
                  practiceResult.score >= 75 
                    ? 'text-green-700' 
                    : practiceResult.score >= 60 
                    ? 'text-yellow-700'
                    : 'text-red-700'
                }`}>
                  {practiceResult.feedback}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-center gap-4">
          <button 
            onClick={handleNextSentence}
            className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            次の文章
          </button>
        </div>

        {/* Sentence List */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-800 mb-6">練習可能な文章</h2>
          <div className="grid gap-4">
            {sentences.map((sentence) => (
              <div 
                key={sentence.id} 
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  sentence.id === currentSentence.id 
                    ? 'border-green-300 bg-green-50' 
                    : 'border-gray-200 bg-white hover:border-green-200'
                }`}
                onClick={() => setCurrentSentence(sentence)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      sentence.difficulty_level === '初級' ? 'bg-green-100 text-green-800' :
                      sentence.difficulty_level === '中級' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {sentence.difficulty_level}
                    </span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                      {sentence.category}
                    </span>
                  </div>
                </div>
                <p className="text-gray-800 font-medium mb-1">{sentence.english_text}</p>
                <p className="text-sm text-gray-600">{sentence.japanese_translation}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sentences;