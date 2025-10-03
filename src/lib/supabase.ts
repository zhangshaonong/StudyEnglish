import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rlajqnybfavenymqqyuw.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsYWpxbnliZmF2ZW55bXFxeXV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkyMDczNDQsImV4cCI6MjA3NDc4MzM0NH0.tN04I5mcr20rHkPCMqdLyzMIliC5mp0jmuoiHlC2XiM'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface User {
  id: string
  email: string
  username: string
  created_at: string
  updated_at: string
}

export interface Vocabulary {
  id: string
  word: string
  phonetic: string
  definition: string
  chinese_translation: string
  japanese_translation: string
  example_sentence: string
  difficulty_level: number
  category_id: string
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  description: string
  created_at: string
}

export interface LearningRecord {
  id: string
  user_id: string
  vocabulary_id: string
  learning_type: 'vocabulary' | 'sentence'
  is_correct: boolean
  learning_time: number
  created_at: string
}

export interface LearningGoal {
  id: string
  user_id: string
  daily_words_goal: number
  daily_sentences_goal: number
  daily_time_goal: number
  created_at: string
  updated_at: string
}

export interface LearningStatistics {
  id: string
  user_id: string
  date: string
  words_learned: number
  sentences_practiced: number
  study_time: number
  accuracy_rate: number
  created_at: string
  updated_at: string
}