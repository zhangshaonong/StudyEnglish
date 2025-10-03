import { useState, useCallback } from 'react'

interface UseSpeechOptions {
  rate?: number
  pitch?: number
  volume?: number
  lang?: string
}

interface UseSpeechReturn {
  speak: (text: string, options?: UseSpeechOptions) => void
  stop: () => void
  pause: () => void
  resume: () => void
  speaking: boolean
  supported: boolean
  isSpeaking: boolean
  stopSpeaking: () => void
}

export const useSpeech = (): UseSpeechReturn => {
  const [speaking, setSpeaking] = useState(false)
  const supported = 'speechSynthesis' in window

  const speak = useCallback((text: string, options: UseSpeechOptions = {}) => {
    if (!supported) {
      console.warn('Speech synthesis not supported')
      return
    }

    // Stop any ongoing speech
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    
    // Set options with defaults
    utterance.rate = options.rate ?? 0.8
    utterance.pitch = options.pitch ?? 1
    utterance.volume = options.volume ?? 1
    utterance.lang = options.lang ?? 'en-US'

    // Event handlers
    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)

    window.speechSynthesis.speak(utterance)
  }, [supported])

  const stop = useCallback(() => {
    if (supported) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
    }
  }, [supported])

  const pause = useCallback(() => {
    if (supported) {
      window.speechSynthesis.pause()
    }
  }, [supported])

  const resume = useCallback(() => {
    if (supported) {
      window.speechSynthesis.resume()
    }
  }, [supported])

  return {
    speak,
    stop,
    pause,
    resume,
    speaking,
    supported,
    isSpeaking: speaking,
    stopSpeaking: stop
  }
}

// Hook for speech recognition (listening)
interface UseSpeechRecognitionOptions {
  lang?: string
  continuous?: boolean
  interimResults?: boolean
}

interface UseSpeechRecognitionReturn {
  startListening: (options?: UseSpeechRecognitionOptions) => void
  stopListening: () => void
  transcript: string
  listening: boolean
  supported: boolean
  confidence: number
  isListening: boolean
}

export const useSpeechRecognition = (): UseSpeechRecognitionReturn => {
  const [transcript, setTranscript] = useState('')
  const [listening, setListening] = useState(false)
  const [confidence, setConfidence] = useState(0)
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const supported = !!SpeechRecognition

  const startListening = useCallback((options: UseSpeechRecognitionOptions = {}) => {
    if (!supported) {
      console.warn('Speech recognition not supported')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = options.lang ?? 'en-US'
    recognition.continuous = options.continuous ?? false
    recognition.interimResults = options.interimResults ?? true

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onerror = () => setListening(false)

    recognition.onresult = (event) => {
      let finalTranscript = ''
      let interimTranscript = ''
      let maxConfidence = 0

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalTranscript += result[0].transcript
          maxConfidence = Math.max(maxConfidence, result[0].confidence)
        } else {
          interimTranscript += result[0].transcript
        }
      }

      setTranscript(finalTranscript || interimTranscript)
      setConfidence(maxConfidence)
    }

    recognition.start()
  }, [supported])

  const stopListening = useCallback(() => {
    setListening(false)
  }, [])

  return {
    startListening,
    stopListening,
    transcript,
    listening,
    supported,
    confidence,
    isListening: listening
  }
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}