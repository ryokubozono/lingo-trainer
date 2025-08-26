# 言語習得支援 Web アプリ 技術提案

## 必要機能
- ユーザー音声入力
- 発音の正確さ判定
- 発音改善の指導
- 語彙・文法指導
- 会話相手としての応答

---

## アーキテクチャ候補

### A. ブラウザ完結（MVP / プライバシー重視）
- **録音**: getUserMedia + Web Audio API
- **ASR**: Whisper (Transformers.js + ONNX Runtime Web / WebGPU)
- **TTS**: Web Speech API (SpeechSynthesis)
- **発音評価**: 強制アライメント (Montreal Forced Aligner) ※難度高
- **会話/文法指導**: サーバ上の LLM API

✅ プライバシー良  
❌ Whisper のリアルタイム性は端末性能依存  
❌ 精密な発音採点は難しい  

---

### B. ハイブリッド（推奨 / 現実的）
- **録音**: Web Audio API
- **ASR**: Azure Speech-to-Text（ストリーミング）
- **発音評価**: Azure Pronunciation Assessment  
  - 音素/語/文単位のスコア  
  - Accuracy / Fluency / Completeness  
- **TTS**: Azure Neural TTS or Web Speech API
- **会話相手**: OpenAI Realtime API (WebRTC)
- **語彙・文法指導**: LLM (例文・CEFRレベル出力)

✅ 高精度・即導入可能  
❌ クラウド依存 / コスト発生  

---

### C. フルマネージド会話特化
- **会話**: OpenAI Realtime API で低遅延音声入出力
- **発音採点**: Azure Pronunciation Assessment を組み合わせる

✅ UX重視で最短開発  
❌ ベンダーロックイン / API併用必須  

---

## 技術難易度まとめ

- **音声入力**: OK（getUserMedia）  
- **テキスト読み上げ**: OK（Web Speech / Azure TTS）  
- **音声→文字起こし**: OK（Azure STT or Whisper WebGPU）  
- **発音評価**:  
  - 実用レベル: Azure Pronunciation Assessment  
  - 自作: 強制アライメント＋GOP → 難易度高  
- **発音改善指導**: OK（API結果＋LLMで説明生成）  
- **語彙・文法指導**: OK（LLM）  
- **会話相手**: OK（OpenAI Realtime API）  

---

## 推奨スタック（B案）
- **フロントエンド**: Next.js / React  
- **音声処理**: Web Audio API + AudioWorklet  
- **ASR**: Azure Speech-to-Text  
- **発音評価**: Azure Pronunciation Assessment  
- **TTS**: Azure Neural TTS  
- **会話/指導**: OpenAI Realtime API + LLM  

---

## 開発ロードマップ
1. 音声録音 → ASR → テキスト表示  
2. Realtime API で音声対話機能  
3. Azure 発音評価を統合（音素ヒートマップなど）  
4. LLM による文法・語彙指導テンプレ  
5. 学習履歴・ダッシュボード実装  
