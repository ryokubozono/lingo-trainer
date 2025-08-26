'use client'

import { useState, useRef, useEffect } from 'react'

interface VoiceRecorderProps {
  onTranscription: (text: string) => void
  onInterimTranscription: (text: string) => void
  onRecordingStateChange: (recording: boolean) => void
  onProcessingStateChange: (processing: boolean) => void
}

export default function VoiceRecorder({
  onTranscription,
  onInterimTranscription,
  onRecordingStateChange,
  onProcessingStateChange,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedLanguage, setSelectedLanguage] = useState<string>('ja-JP')
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const accumulatedTextRef = useRef<string>('')

  // 言語選択のオプション
  const languageOptions = [
    { value: 'ja-JP', label: '日本語' },
    { value: 'en-US', label: '英語' },
    { value: 'vi-VN', label: 'ベトナム語' },
  ]

  useEffect(() => {
    // ブラウザの音声認識サポートをチェック
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        setIsSupported(true)
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = selectedLanguage

        
        recognition.onresult = (event) => {
          let finalTranscript = ''
          let interimTranscript = ''
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcript
            } else {
              interimTranscript += transcript
            }
          }
          
          // 最終結果がある場合は蓄積テキストに追加
          if (finalTranscript) {
            accumulatedTextRef.current += finalTranscript
            console.log('最終結果を送信:', accumulatedTextRef.current)
            onTranscription(accumulatedTextRef.current)
          }
          
          // 中間結果は現在の蓄積テキスト + 中間結果として表示
          if (interimTranscript) {
            const currentInterim = accumulatedTextRef.current + interimTranscript
            console.log('中間結果を送信:', currentInterim)
            onInterimTranscription(currentInterim)
          }
        }
        
        recognition.onerror = (event) => {
          console.error('音声認識エラー:', event.error, event.message)
          setError(`音声認識エラー: ${event.error} - ${event.message}`)
          setIsRecording(false)
          onRecordingStateChange(false)
        }
        
        recognition.onend = () => {
          // 録音状態がまだtrueの場合のみ更新（手動停止との重複を防ぐ）
          if (isRecording) {
            setIsRecording(false)
            onRecordingStateChange(false)
            onInterimTranscription('')
          }
        }
        
        recognitionRef.current = recognition
      } else {
        setError('お使いのブラウザは音声認識をサポートしていません')
      }
    }
  }, [onTranscription, onInterimTranscription, onRecordingStateChange, selectedLanguage])

  const startRecording = async () => {
    try {
      setError(null)
      // 新しい録音セッション開始時は蓄積テキストをリセット
      accumulatedTextRef.current = ''
      
      if (recognitionRef.current) {
        // 選択された言語で認識を開始
        recognitionRef.current.lang = selectedLanguage
        console.log('録音開始:', selectedLanguage)
        recognitionRef.current.start()
        setIsRecording(true)
        onRecordingStateChange(true)
        console.log('録音状態:', true)
      }
    } catch (err) {
      console.error('録音開始エラー:', err)
      setError(`録音を開始できませんでした: ${err}`)
      setIsRecording(false)
      onRecordingStateChange(false)
    }
  }

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      // 即座にUI状態を更新
      setIsRecording(false)
      onRecordingStateChange(false)
      // 中間結果をクリア
      onInterimTranscription('')
      // 音声認識を停止
      recognitionRef.current.stop()
    }
  }

  const clearTranscription = () => {
    // 録音中の場合は停止
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop()
      setIsRecording(false)
      onRecordingStateChange(false)
    }
    
    // テキストをクリア
    accumulatedTextRef.current = ''
    onTranscription('')
    onInterimTranscription('')
  }

  const reinitializeRecognition = () => {
    // 音声認識を再初期化
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = selectedLanguage

        
        recognition.onresult = (event) => {
          let finalTranscript = ''
          let interimTranscript = ''
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcript
            } else {
              interimTranscript += transcript
            }
          }
          
          // 最終結果がある場合は蓄積テキストに追加
          if (finalTranscript) {
            accumulatedTextRef.current += finalTranscript
            console.log('最終結果を送信:', accumulatedTextRef.current)
            onTranscription(accumulatedTextRef.current)
          }
          
          // 中間結果は現在の蓄積テキスト + 中間結果として表示
          if (interimTranscript) {
            const currentInterim = accumulatedTextRef.current + interimTranscript
            console.log('中間結果を送信:', currentInterim)
            onInterimTranscription(currentInterim)
          }
        }
        
        recognition.onerror = (event) => {
          console.error('音声認識エラー:', event.error, event.message)
          setError(`音声認識エラー: ${event.error} - ${event.message}`)
          setIsRecording(false)
          onRecordingStateChange(false)
        }
        
        recognition.onend = () => {
          // 録音状態がまだtrueの場合のみ更新（手動停止との重複を防ぐ）
          if (isRecording) {
            setIsRecording(false)
            onRecordingStateChange(false)
            onInterimTranscription('')
          }
        }
        
        recognitionRef.current = recognition
        setError(null)
      }
    }
  }

  if (!isSupported) {
    return (
      <div className="text-center p-8 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <p className="text-gray-600 dark:text-gray-300">
          お使いのブラウザは音声認識をサポートしていません。
          <br />
          Chrome、Edge、Safariの最新版をお試しください。
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 言語選択 */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          認識言語
        </label>
        <select
          value={selectedLanguage}
          onChange={(e) => setSelectedLanguage(e.target.value)}
          disabled={isRecording}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {languageOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* 録音ボタン */}
      <div className="flex justify-center">
        <div className="text-center">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={!isSupported}
            className={`
              px-8 py-4 rounded-lg text-white font-bold text-lg
              transition-all duration-200 transform hover:scale-105 active:scale-95
              ${isRecording 
                ? 'bg-red-500 hover:bg-red-600 shadow-lg' 
                : 'bg-blue-500 hover:bg-blue-600 shadow-lg'
              }
              disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none
            `}
          >
            {isRecording ? '停止' : '録音開始'}
          </button>
                  <p className="mt-4 text-sm font-medium text-gray-700 dark:text-gray-200">
          {isRecording ? 'タップして録音を停止' : 'タップして録音を開始'}
        </p>
        <p className="mt-2 text-xs text-blue-600 dark:text-blue-400">
          選択言語: {languageOptions.find(opt => opt.value === selectedLanguage)?.label}
        </p>
        </div>
      </div>

      {/* エラー表示 */}
      {error && (
        <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg">
          <div className="flex justify-between items-center">
            <span>{error}</span>
            <button
              onClick={reinitializeRecognition}
              className="ml-4 px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-sm rounded transition-colors"
            >
              再試行
            </button>
          </div>
        </div>
      )}

      {/* クリアボタン */}
      <div className="flex justify-center">
        <button
          onClick={clearTranscription}
          className="px-6 py-2 bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-700 text-white rounded-lg transition-colors shadow-md"
        >
          クリア
        </button>
      </div>

      {/* 使用方法 */}
      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
        <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
          使用方法
        </h3>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <li>• マイクの使用許可を求められたら「許可」を選択してください</li>
          <li>• 認識したい言語を選択してください</li>
          <li>• 録音ボタンをタップして話し始めてください</li>
          <li>• 話し終わったら再度ボタンをタップして停止してください</li>
          <li>• 認識されたテキストが右側に表示されます</li>
        </ul>
      </div>
    </div>
  )
}

// TypeScript用の型定義
interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionResultList {
  readonly length: number
  item(index: number): SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
  readonly length: number
  item(index: number): SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
  isFinal: boolean
}

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
  message: string
}

declare global {
  interface Window {
    SpeechRecognition: {
      new (): SpeechRecognition
    }
    webkitSpeechRecognition: {
      new (): SpeechRecognition
    }
  }
}
