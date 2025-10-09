# インターンマッチングサービス

インターン生と企業をマッチングするためのフルスタックWebアプリケーションです。

## 概要

このプロジェクトは、インターン生と企業を効率的にマッチングするためのWebプラットフォームです。モダンなフロントエンド技術（Next.js + React）と安定したバックエンド（Ruby on Rails API）を組み合わせ、ユーザーフレンドリーなインターフェースと堅牢なAPI設計を実現しています。

## 主な機能

### 👥 ユーザー管理
- インターン生と企業の2つのユーザータイプ
- JWT認証による安全なユーザー管理
- プロフィール情報の管理と更新

### 💼 求人情報管理
- 企業による求人情報の投稿・編集・削除
- ゲストユーザーも求人情報を閲覧可能
- 企業別求人情報のフィルタリング機能

### 💬 メッセージング機能
- インターン生と企業間のリアルタイムメッセージ交換
- メッセージの既読・未読管理
- メッセージ履歴の表示

### 🔍 検索・マッチング機能
- 企業による実習生検索
- スキル、大学、専攻による詳細フィルタリング
- プロフィール情報に基づくマッチング

## クイックスタート (Quick Start)

### フロントエンドとバックエンドの開発サーバーを一括起動

```bash
# 依存関係のインストール
npm install

# フロントエンド(Next.js)とバックエンド(Rails)を一括起動
npm run dev:full
```

このコマンドは以下を同時に起動します：
- **フロントエンドサービス**: http://localhost:3000 (Next.js)
- **バックエンドAPI**: http://localhost:3001 (Rails)

### その他の利用可能なnpmスクリプト

```bash
# フロントエンドのみ起動
npm run dev

# バックエンドのみ起動
npm run dev:backend

# フロントエンドのビルド
npm run build

# 本番環境フロントエンドの起動
npm run start
```

## 🛠️ 技術スタック

### フロントエンド
- **Framework**: Next.js 15.5.4 (Turbopack対応)
- **UI Library**: React 19.1.0
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS 3.4.17
- **フォント**: Geist Sans & Geist Mono
- **開発ツール**: ESLint, PostCSS

### バックエンド
- **Framework**: Ruby on Rails 8.0.3 (API mode)
- **言語**: Ruby 3.4.6 (+YJIT +PRISM)
- **認証**: JWT (JSON Web Tokens)
- **パスワード暗号化**: bcrypt
- **Webサーバー**: Puma 7.0.4
- **CORS**: rack-cors

### データベース
- **開発環境**: SQLite 3
- **ORM**: Active Record

### 開発ツール
- **プロセス管理**: concurrently (フロント・バック同時起動)
- **パッケージ管理**: npm (フロント), Bundler (バック)

## データベース設計

### Users テーブル
- `id`: プライマリーキー
- `email`: メールアドレス (ユニーク)
- `password_digest`: 暗号化されたパスワード
- `user_type`: ユーザータイプ ("intern" または "company")

### Interns テーブル
- `id`: プライマリーキー
- `user_id`: Usersテーブルへの外部キー
- `name`: 氏名
- `university`: 大学名
- `major`: 専攻
- `grade`: 学年
- `skills`: スキル（テキスト）
- `introduction`: 自己紹介
- `resume_url`: 履歴書URL

### Companies テーブル
- `id`: プライマリーキー
- `user_id`: Usersテーブルへの外部キー
- `name`: 企業名
- `industry`: 業界
- `description`: 企業説明
- `website`: ウェブサイトURL
- `location`: 所在地

### Messages テーブル
- `id`: プライマリーキー
- `company_id`: Companiesテーブルへの外部キー
- `intern_id`: Internsテーブルへの外部キー
- `content`: メッセージ内容
- `read_at`: 既読日時

### Job_Postings テーブル
- `id`: プライマリーキー
- `company_id`: Companiesテーブルへの外部キー
- `title`: 求人タイトル
- `description`: 求人詳細
- `requirements`: 応募要件
- `deadline`: 応募締切日

## 📋 前提条件

開発環境で必要なソフトウェア：
- **Node.js** (v18以上推奨)
- **npm** 
- **Ruby** 3.4.6
- **Rails** 8.0.3
- **Bundler**

## 🚀 セットアップ

### 1. リポジトリのクローン
```bash
git clone https://github.com/ukenn2112/internship-matching-service.git
cd internship-matching-service
```

### 2. 依存関係のインストール
```bash
# フロントエンドの依存関係をインストール
npm install

# バックエンドの依存関係をインストール
cd backend
bundle install
cd ..
```

### 3. データベースの設定
```bash
cd backend
rails db:create
rails db:migrate
rails db:seed  # サンプルデータの作成
cd ..
```

### 4. アプリケーションの起動

#### 🔥 一括起動（推奨）
```bash
npm run dev:full
```

#### 個別起動
```bash
# フロントエンドのみ
npm run dev

# バックエンドのみ  
npm run dev:backend
```

### 5. アクセス確認
- **フロントエンド**: http://localhost:3000
- **バックエンドAPI**: http://localhost:3001

## 📱 フロントエンド構成

### ページ構成
```
app/
├── (auth)/
│   ├── login/               # ログインページ
│   └── register/            # 新規登録ページ
├── company-profile/[id]/    # 企業プロフィール詳細
├── create-job/              # 求人投稿ページ
├── jobs/[id]/               # 求人詳細ページ
├── messages/                # メッセージページ
├── my-jobs/                 # 投稿した求人管理
├── profile/[id]/            # ユーザープロフィール
└── page.tsx                 # ホームページ
```

### コンポーネント
```
components/
├── ConfirmDialog.tsx        # 確認ダイアログ
├── Header.tsx               # ヘッダーコンポーネント
├── JobEditModal.tsx         # 求人編集モーダル
└── Toast.tsx                # 通知コンポーネント
```

### カスタムフック
```
hooks/
├── useConfirmDialog.ts      # 確認ダイアログ管理
└── useToast.ts              # トースト通知管理
```

## 🔗 API エンドポイント

### 🔐 認証 (Authentication)
- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン
- `DELETE /api/auth/logout` - ログアウト
- `GET /api/auth/me` - 現在のユーザー情報取得

### 👨‍🎓 インターン生 (Interns)
- `GET /api/interns` - インターン生一覧取得 (企業ユーザーのみ)
- `GET /api/interns/:id` - インターン生詳細取得
- `PUT /api/interns/:id` - プロフィール更新 (本人のみ)

### 🏢 企業 (Companies)
- `GET /api/companies/:id` - 企業詳細取得
- `PUT /api/companies/:id` - プロフィール更新 (本企業のみ)

### 💼 求人情報 (Job Postings)
- `GET /api/job_postings` - 求人情報一覧取得 (認証不要)
- `GET /api/job_postings/:id` - 求人情報詳細取得 (認証不要)
- `POST /api/job_postings` - 求人情報投稿 (企業ユーザーのみ)
- `PUT /api/job_postings/:id` - 求人情報更新 (投稿企業のみ)
- `DELETE /api/job_postings/:id` - 求人情報削除 (投稿企業のみ)

### 💬 メッセージ (Messages)
- `GET /api/messages` - メッセージ履歴取得
- `POST /api/messages` - メッセージ送信
- `PUT /api/messages/:id/read` - 既読マーク

> 詳細なAPI仕様は [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) をご確認ください。

## 📊 開発用コマンド

### フロントエンド
```bash
npm run dev          # 開発サーバー起動
npm run build        # 本番ビルド
npm run start        # 本番サーバー起動
npm run lint         # ESLintチェック
```

### バックエンド
```bash
cd backend
rails server -p 3001    # サーバー起動（ポート3001）
rails console           # Railsコンソール
rails db:migrate        # マイグレーション実行
rails db:seed           # シードデータ投入
rails db:reset          # データベースリセット
```

### 統合コマンド
```bash
npm run dev:full        # フロント・バック同時起動
npm run dev:backend     # バックエンドのみ起動
```

## 🎯 サンプルデータ

`rails db:seed` で以下のテストユーザーが作成されます：

### インターン生ユーザー
- **Email**: `intern@example.com`
- **Password**: `password123`

### 企業ユーザー
- **Email**: `company@example.com`
- **Password**: `password123`

## 🧪 API使用例

### 1. ユーザー登録
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "user": {
      "email": "new_user@example.com",
      "password": "password123",
      "user_type": "intern"
    }
  }'
```

### 2. ログイン
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "intern@example.com",
    "password": "password123"
  }'
```

### 3. 認証が必要なAPIの呼び出し
```bash
# レスポンスからトークンを取得
TOKEN="eyJhbGciOiJIUzI1NiJ9..."

# トークンを使用してAPIを呼び出し
curl -X GET http://localhost:3001/api/interns \
  -H "Authorization: Bearer $TOKEN"
```

### 4. 求人情報の取得（認証不要）
```bash
# 全ての求人情報を取得
curl -X GET http://localhost:3001/api/job_postings

# 特定企業の求人情報のみ取得
curl -X GET http://localhost:3001/api/job_postings?company_id=1

# 求人情報詳細を取得
curl -X GET http://localhost:3001/api/job_postings/1
```

### 5. 求人情報の投稿（企業ユーザーのみ）
```bash
# 企業ユーザーでログインしてトークンを取得
TOKEN="eyJhbGciOiJIUzI1NiJ9..."

# 求人情報を投稿
curl -X POST http://localhost:3001/api/job_postings \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "job_posting": {
      "title": "Webアプリ開発インターン",
      "description": "実際のプロダクト開発に参加できます",
      "requirements": "プログラミング基礎知識",
      "deadline": "2024-12-31"
    }
  }'
```

## 🔐 セキュリティ機能

### 認証・認可
- **JWT認証**: セキュアなトークンベース認証システム
- **bcrypt暗号化**: パスワードの安全な暗号化
- **ユーザータイプ別アクセス制御**: インターン生・企業別権限管理
- **オーナーシップベース認可**: 自身のデータのみ編集可能

### CORS設定
- 開発環境: 全オリジン許可
- 本番環境: 制限されたオリジンのみ許可（要設定）

## 🐛 開発・デバッグ

### ログ確認
```bash
# バックエンドログ
tail -f backend/log/development.log

# フロントエンドはブラウザのDevToolsを使用
```

### データベース操作
```bash
cd backend

# Rails コンソール
rails console

# データベースリセット
rails db:drop db:create db:migrate db:seed

# マイグレーション状態確認
rails db:migrate:status
```

### トラブルシューティング

#### ポートが使用中の場合
```bash
# ポート使用状況確認
lsof -i :3000  # フロントエンド
lsof -i :3001  # バックエンド

# プロセス終了
kill -9 <PID>
```

#### 依存関係の問題
```bash
# フロントエンド
rm -rf node_modules package-lock.json
npm install

# バックエンド
cd backend
bundle clean --force
bundle install
```

## 📁 プロジェクト構成

```
internship-matching-service/
├── 📂 app/                        # Next.js フロントエンド
│   ├── components/               # 再利用可能コンポーネント
│   ├── hooks/                    # カスタムフック
│   ├── (auth)/                   # 認証関連ページ
│   ├── company-profile/          # 企業プロフィール
│   ├── create-job/               # 求人投稿
│   ├── jobs/                     # 求人情報
│   ├── messages/                 # メッセージ機能
│   ├── my-jobs/                  # 投稿済み求人管理
│   ├── profile/                  # ユーザープロフィール
│   ├── layout.tsx                # 共通レイアウト
│   └── page.tsx                  # ホームページ
├── 📂 backend/                    # Rails API バックエンド
│   ├── app/
│   │   ├── controllers/api/      # APIコントローラー
│   │   ├── models/               # データモデル
│   │   └── services/             # ビジネスロジック
│   ├── config/                   # Rails設定
│   ├── db/                       # データベース関連
│   │   ├── migrate/              # マイグレーション
│   │   └── seeds.rb              # シードデータ
│   └── storage/                  # SQLiteファイル
├── 📂 public/                     # 静的ファイル
├── 📄 package.json                # フロントエンド依存関係
├── 📄 next.config.ts              # Next.js設定
├── 📄 tailwind.config.js          # Tailwind CSS設定
├── 📄 tsconfig.json               # TypeScript設定
├── 📄 API_DOCUMENTATION.md        # API仕様書
└── 📄 README.md                   # このファイル
```

## 📖 関連ドキュメント

- [API仕様書](./API_DOCUMENTATION.md) - 詳細なAPI仕様
