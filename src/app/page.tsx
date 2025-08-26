'use client'

import { useState, useRef, useEffect } from 'react'
import VoiceRecorder from '@/components/VoiceRecorder'
import TranscriptionDisplay from '@/components/TranscriptionDisplay'

export default function Home() {
  const [transcription, setTranscription] = useState<string>('')
  const [interimTranscription, setInterimTranscription] = useState<string>('')
  const [isRecording, setIsRecording] = useState<boolean>(false)
  const [isProcessing, setIsProcessing] = useState<boolean>(false)

  const handleTranscription = (text: string) => {
    setTranscription(text)
  }

  const handleInterimTranscription = (text: string) => {
    setInterimTranscription(text)
  }

  const clearTranscription = () => {
    setTranscription('')
    setInterimTranscription('')
  }

  const handleRecordingStateChange = (recording: boolean) => {
    setIsRecording(recording)
  }

  const handleProcessingStateChange = (processing: boolean) => {
    setIsProcessing(processing)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* ヘッダー */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Lingo Trainer
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              音声入力で言語学習を始めましょう
            </p>
          </div>

          {/* メインコンテンツ */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* 音声入力エリア */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  音声入力
                </h2>
                <VoiceRecorder
                  onTranscription={handleTranscription}
                  onInterimTranscription={handleInterimTranscription}
                  onRecordingStateChange={handleRecordingStateChange}
                  onProcessingStateChange={handleProcessingStateChange}
                />
              </div>

              {/* 文字起こし表示エリア */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  文字起こし結果
                </h2>
                <TranscriptionDisplay
                  transcription={transcription}
                  interimTranscription={interimTranscription}
                  isRecording={isRecording}
                  isProcessing={isProcessing}
                />
              </div>
            </div>
          </div>

          {/* ステータス表示 */}
          <div className="mt-8 text-center">
            {isRecording && (
              <div className="inline-flex items-center px-4 py-2 bg-red-100 text-red-800 rounded-full">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-2"></div>
                録音中...
              </div>
            )}
            {isProcessing && !isRecording && (
              <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2"></div>
                処理中...
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
