# 競合分析ツール — Vercelデプロイ手順

AIが3C・4P・SWOT・5Forces分析を自動生成するマーケティングツールです。

---

## 🚀 Vercelへのデプロイ手順

### 1. GitHubにリポジトリを作成してプッシュ

```bash
# ダウンロードしたフォルダで実行
cd marketing-analysis

git init
git add .
git commit -m "first commit"

# GitHubで新しいリポジトリを作成後：
git remote add origin https://github.com/あなたのユーザー名/marketing-analysis.git
git branch -M main
git push -u origin main
```

### 2. Vercelにデプロイ

1. https://vercel.com にアクセスしてログイン
2. 「New Project」→ 先ほどのGitHubリポジトリを選択
3. 「Import」をクリック
4. **Environment Variables（環境変数）を設定** ← 重要！
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-xxxxxxxxxx`（AnthropicのAPIキー）
5. 「Deploy」をクリック

### 3. 完了！

デプロイ後に発行されるURL（例：`https://marketing-analysis-xxx.vercel.app`）でアクセスできます。

---

## 🔑 Anthropic APIキーの取得

1. https://console.anthropic.com にアクセス
2. 「API Keys」→「Create Key」
3. 発行されたキーをVercelの環境変数に設定

---

## 📁 ファイル構成

```
marketing-analysis/
├── pages/
│   ├── _app.js          # アプリ初期化
│   ├── index.js         # メインUI
│   └── api/
│       ├── analyze.js   # 分析APIルート
│       └── fetch-url.js # HP読み込みAPIルート
├── styles/
│   └── globals.css      # グローバルスタイル
├── package.json
├── next.config.js
└── README.md
```

---

## ✅ 機能

- 3C分析 / 4P分析 / SWOT分析 / 5Forces分析
- 公式HP URL入力 → AIが自動でHP情報を取得して分析に反映
- 分析結果をPDFでダウンロード
- ダークテーマのプロフェッショナルなUI
