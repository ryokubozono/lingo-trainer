'use client'

import { useState, useEffect } from 'react'

interface TranscriptionDisplayProps {
  transcription: string
  interimTranscription: string
  isRecording: boolean
  isProcessing: boolean
}

export default function TranscriptionDisplay({
  transcription,
  interimTranscription,
  isRecording,
  isProcessing,
}: TranscriptionDisplayProps) {
  const [displayText, setDisplayText] = useState('')
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    // 最終結果がある場合はそれを使用、なければ中間結果を使用
    const currentText = transcription || interimTranscription
    
    if (currentText) {
      setIsAnimating(true)
      setDisplayText(currentText)
      // アニメーション効果のためのタイマー
      const timer = setTimeout(() => {
        setIsAnimating(false)
      }, 200)
      return () => clearTimeout(timer)
    } else {
      setDisplayText('')
    }
  }, [transcription, interimTranscription])

  const getStatusMessage = () => {
    if (isRecording) {
      return '音声を認識中...'
    }
    if (isProcessing) {
      return '処理中...'
    }
    if (!transcription) {
      return 'ここに文字起こし結果が表示されます'
    }
    return null
  }

  const getStatusColor = () => {
    if (isRecording) {
      return 'text-red-500'
    }
    if (isProcessing) {
      return 'text-blue-500'
    }
    return 'text-gray-500'
  }

  const copyToClipboard = async () => {
    if (transcription) {
      try {
        await navigator.clipboard.writeText(transcription)
        // 簡単なフィードバック（実際のアプリではトースト通知などが良い）
        alert('クリップボードにコピーしました')
      } catch (err) {
        console.error('コピーに失敗しました:', err)
        alert('コピーに失敗しました')
      }
    }
  }

  const downloadAsText = () => {
    if (transcription) {
      const blob = new Blob([transcription], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `transcription_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  return (
    <div className="space-y-4">
      {/* 文字起こし結果表示エリア */}
      <div className="relative">
        <div className={`
          min-h-[200px] p-4 border-2 border-dashed rounded-lg transition-all duration-300
          ${transcription 
            ? 'border-green-300 bg-green-50 dark:bg-green-900/20 dark:border-green-700' 
            : 'border-gray-300 bg-gray-50 dark:bg-gray-700 dark:border-gray-600'
          }
          ${isAnimating ? 'scale-105 shadow-lg' : ''}
        `}>
          {displayText ? (
            <div className="space-y-3">
              <div className="relative">
                {/* 最終結果を表示 */}
                {transcription && (
                  <p className="text-gray-900 dark:text-white leading-relaxed whitespace-pre-wrap">
                    {transcription}
                  </p>
                )}
                {/* 中間結果を薄い色で表示（最終結果の後に続く部分のみ） */}
                {interimTranscription && interimTranscription !== transcription && (
                  <p className="text-gray-500 dark:text-gray-400 leading-relaxed whitespace-pre-wrap italic">
                    {interimTranscription}
                    <span className="inline-block w-2 h-5 bg-blue-500 ml-1 animate-pulse"></span>
                  </p>
                )}
                {/* 中間結果のみの場合 */}
                {interimTranscription && !transcription && (
                  <p className="text-gray-500 dark:text-gray-400 leading-relaxed whitespace-pre-wrap italic">
                    {interimTranscription}
                    <span className="inline-block w-2 h-5 bg-blue-500 ml-1 animate-pulse"></span>
                  </p>
                )}
              </div>
              
              {/* 文字数表示 */}
              <div className="text-sm text-gray-500 dark:text-gray-400 border-t pt-2">
                文字数: {displayText.length}文字
                {interimTranscription && interimTranscription !== transcription && (
                  <span className="ml-2 text-blue-500">（認識中...）</span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className={`text-center ${getStatusColor()}`}>
                {getStatusMessage()}
              </p>
            </div>
          )}
        </div>

        {/* 録音中のインジケーター */}
        {isRecording && (
          <div className="absolute top-2 right-2">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        )}
      </div>

      {/* アクションボタン */}
      {transcription && (
        <div className="flex space-x-2">
          <button
            onClick={copyToClipboard}
            className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-center"
          >
            コピー
          </button>
          
          <button
            onClick={downloadAsText}
            className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors text-center"
          >
            ダウンロード
          </button>
        </div>
      )}

      {/* 統計情報 */}
      {transcription && (
        <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">統計情報</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">文字数:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {transcription.length}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">単語数:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {transcription.split(/\s+/).filter(word => word.length > 0).length}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">行数:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {transcription.split('\n').length}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">推定読了時間:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {Math.ceil(transcription.length / 600)}分
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
