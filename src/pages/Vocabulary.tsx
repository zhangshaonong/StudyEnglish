import React, { useState, useEffect } from 'react'
import { Volume2, RotateCcw, CheckCircle, XCircle, ArrowRight, Mic, MicOff, Eye, EyeOff } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSpeech, useSpeechRecognition } from '../hooks/useSpeech'
import { useAuth } from '../contexts/AuthContext'

interface VocabularyItem {
  id: string
  word: string
  phonetic: string
  definition: string
  chinese_translation: string
  example_sentence: string
  example_sentence_japanese?: string
  japanese_translation?: string
  category_id: string
  difficulty_level?: number
  created_at?: string
  updated_at?: string
}

const Vocabulary: React.FC = () => {
  const [currentWord, setCurrentWord] = useState<VocabularyItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDefinition, setShowDefinition] = useState(false)
  const [dailyProgress, setDailyProgress] = useState({ learned: 0, goal: 20 })
  const [showJapaneseTranslation, setShowJapaneseTranslation] = useState(false)
  const { speak, speaking } = useSpeech()
  const { startListening, stopListening, transcript, listening, confidence } = useSpeechRecognition()
  const { user } = useAuth()

  useEffect(() => {
    loadRandomWord();
    loadDailyProgress();
  }, [])

  const loadRandomWord = async () => {
    try {
      setLoading(true)
      setError('')
      
      console.log('Loading random word...')
      
      // Get total count
      const { count, error: countError } = await supabase
        .from('vocabularies')
        .select('*', { count: 'exact', head: true })
      
      console.log('Total word count:', count, 'Count error:', countError)
      
      if (countError) {
        console.error('Error getting count:', countError)
        setError(`カウント取得エラー: ${countError.message}`)
        return
      }
      
      if (!count || count === 0) {
        setError('単語が見つかりませんでした')
        return
      }
      
      // Get random word
      const randomIndex = Math.floor(Math.random() * count)
      console.log('Random index:', randomIndex)
      
      const { data, error: fetchError } = await supabase
        .from('vocabularies')
        .select('*')
        .range(randomIndex, randomIndex)
        .single()
      
      console.log('Fetched data:', data, 'Fetch error:', fetchError)
      
      if (fetchError) {
        console.error('Error fetching word:', fetchError)
        setError(`単語取得エラー: ${fetchError.message}`)
        return
      }
      
      if (data) {
        setCurrentWord(data)
        setShowDefinition(false)
      }
    } catch (error) {
      console.error('Error in loadRandomWord:', error)
      setError(`予期しないエラー: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      setLoading(false)
    }
  }

  const loadDailyProgress = async () => {
    if (!user) return
    
    try {
      const today = new Date().toISOString().split('T')[0]
      const { data: stats } = await supabase
        .from('learning_statistics')
        .select('words_learned')
        .eq('user_id', user.id)
        .eq('date', today)
        .single()
      
      const { data: goals } = await supabase
        .from('learning_goals')
        .select('daily_words_goal')
        .eq('user_id', user.id)
        .single()
      
      setDailyProgress({
        learned: stats?.words_learned || 0,
        goal: goals?.daily_words_goal || 20
      })
    } catch (error) {
      console.error('Error loading progress:', error)
    }
  }

  const recordLearning = async (isCorrect: boolean) => {
    if (!user || !currentWord) return
    
    try {
      await supabase.from('learning_records').insert({
        user_id: user.id,
        vocabulary_id: currentWord.id,
        learning_type: 'vocabulary',
        is_correct: isCorrect,
        learning_time: 30
      })
      
      if (isCorrect) {
        const today = new Date().toISOString().split('T')[0]
        const { data: existing } = await supabase
          .from('learning_statistics')
          .select('*')
          .eq('user_id', user.id)
          .eq('date', today)
          .single()
        
        if (existing) {
          await supabase
            .from('learning_statistics')
            .update({ words_learned: existing.words_learned + 1 })
            .eq('id', existing.id)
        } else {
          await supabase.from('learning_statistics').insert({
            user_id: user.id,
            date: today,
            words_learned: 1,
            sentences_practiced: 0,
            study_time: 0,
            accuracy_rate: 100
          })
        }
        
        setDailyProgress(prev => ({ ...prev, learned: prev.learned + 1 }))
      }
    } catch (error) {
      console.error('Error recording learning:', error)
    }
  }

  const handleKnowWord = () => {
    recordLearning(true)
    loadRandomWord()
  }

  const handleDontKnowWord = () => {
    recordLearning(false)
    setShowDefinition(true)
  }

  const handleNextWord = () => {
    loadRandomWord()
  }

  const handleSpeak = (text: string) => {
    speak(text, { rate: 0.8, lang: 'en-US' })
  }

  const handlePronunciationPractice = () => {
    if (listening) {
      stopListening()
    } else {
      startListening({ lang: 'en-US', continuous: false })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">単語を読み込み中...</p>
        </div>
      </div>
    )
  }

  if (error || !currentWord) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">{error || '単語が見つかりませんでした'}</p>
          <button 
            onClick={loadRandomWord}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            再試行
          </button>
        </div>
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">単語学習</h1>
            <div className="text-sm text-gray-600">
              今日の進捗: {dailyProgress.learned}/{dailyProgress.goal} 単語
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${Math.min((dailyProgress.learned / dailyProgress.goal) * 100, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Word Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="text-center">
            <div className="mb-6">
              <h2 className="text-4xl font-bold text-gray-800 mb-2">{currentWord.word}</h2>
              <p className="text-lg text-gray-600 mb-4">{currentWord.phonetic}</p>
              <div className="flex justify-center space-x-4">
                <button 
                  onClick={() => handleSpeak(currentWord.word)}
                  disabled={speaking}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  <Volume2 className="h-5 w-5 mr-2" />
                  {speaking ? '再生中...' : '発音を聞く'}
                </button>
                <button 
                  onClick={handlePronunciationPractice}
                  className={`inline-flex items-center px-4 py-2 rounded-lg transition-colors ${
                    listening 
                      ? 'bg-red-600 hover:bg-red-700 text-white' 
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {listening ? <MicOff className="h-5 w-5 mr-2" /> : <Mic className="h-5 w-5 mr-2" />}
                  {listening ? '録音停止' : '発音練習'}
                </button>
              </div>
              {transcript && (
                <div className="mt-4 p-3 bg-gray-100 rounded-lg">
                  <p className="text-sm text-gray-600">あなたの発音:</p>
                  <p className="font-medium">{transcript}</p>
                  {confidence > 0 && (
                    <p className="text-xs text-gray-500 mt-1">信頼度: {Math.round(confidence * 100)}%</p>
                  )}
                </div>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-sm font-medium text-gray-600">例文</h4>
                  <button
                    onClick={() => setShowJapaneseTranslation(!showJapaneseTranslation)}
                    className="flex items-center gap-1 px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    {showJapaneseTranslation ? <EyeOff size={16} /> : <Eye size={16} />}
                    {showJapaneseTranslation ? '日本語を隠す' : '日本語を表示'}
                  </button>
                </div>
                <p 
                  className="text-lg text-gray-700 mb-3"
                  dangerouslySetInnerHTML={{
                    __html: `"${currentWord.example_sentence.replace(
                      new RegExp(currentWord.word, 'gi'),
                      `<span class="font-bold text-blue-600">${currentWord.word}</span>`
                    )}"`
                  }}
                />
                {showJapaneseTranslation && (
                  <p className="text-gray-600 bg-blue-50 p-3 rounded-lg">
                    {currentWord.example_sentence_japanese || '日本語訳が利用できません。'}
                  </p>
                )}
              <button 
                onClick={() => handleSpeak(currentWord.example_sentence)}
                className="mt-2 text-sm text-blue-600 hover:text-blue-700 flex items-center mx-auto"
              >
                <Volume2 className="h-4 w-4 mr-1" />
                例文を聞く
              </button>
            </div>

            {!showDefinition ? (
              <div className="space-y-4">
                <button 
                  onClick={handleKnowWord}
                  className="w-full bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
                >
                  <CheckCircle className="h-5 w-5 mr-2" />
                  知っている
                </button>
                <button 
                  onClick={handleDontKnowWord}
                  className="w-full bg-red-600 text-white py-3 px-6 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center"
                >
                  <XCircle className="h-5 w-5 mr-2" />
                  知らない
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-800 mb-2">意味</h4>
                  <p className="text-gray-700">{currentWord.definition}</p>
                  <p className="text-gray-600 mt-2">{currentWord.japanese_translation || currentWord.chinese_translation}</p>
                </div>
                <button 
                  onClick={handleNextWord}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                >
                  <ArrowRight className="h-5 w-5 mr-2" />
                  次の単語
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Progress */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">学習進捗</h3>
            <span className="text-sm text-gray-600">
              {Math.round((dailyProgress.learned / dailyProgress.goal) * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-300" 
              style={{ width: `${Math.min((dailyProgress.learned / dailyProgress.goal) * 100, 100)}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {dailyProgress.learned >= dailyProgress.goal 
              ? '今日の目標達成！お疲れ様でした！' 
              : `あと${dailyProgress.goal - dailyProgress.learned}単語で今日の目標達成！`
            }
          </p>
        </div>
      </div>
    </div>
  )
};

export default Vocabulary;