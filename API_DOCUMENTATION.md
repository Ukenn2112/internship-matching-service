# インターンマッチングサービス API ドキュメント

## 概要
このAPIはインターンと企業をマッチングするためのサービスです。

**Base URL**: `http://localhost:3000/api`

## 認証
このAPIはJWTトークンベースの認証を使用します。
- 認証が必要なエンドポイントには、リクエストヘッダーに `Authorization: Bearer <token>` を含めてください。

## API エンドポイント

### 認証 (Authentication)

#### 1. ユーザー登録
```
POST /api/auth/register
```

**Request Body:**
```json
{
  "user": {
    "email": "intern@example.com",
    "password": "password123",
    "user_type": "intern"
  }
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "user": {
      "id": 1,
      "email": "intern@example.com",
      "user_type": "intern",
      "profile": {
        "id": 1,
        "name": null,
        "university": null,
        "major": null,
        "grade": null,
        "skills": null,
        "introduction": null,
        "resume_url": null
      }
    }
  }
}
```

#### 2. ログイン
```
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "intern@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Logged in successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "user": {
      "id": 1,
      "email": "intern@example.com",
      "user_type": "intern",
      "profile": {
        "id": 1,
        "name": "田中太郎",
        "university": "東京大学",
        "major": "情報工学",
        "grade": "3年生",
        "skills": "Python, JavaScript, React",
        "introduction": "ソフトウェア開発に興味があります...",
        "resume_url": null
      }
    }
  }
}
```

#### 3. ログアウト
```
DELETE /api/auth/logout
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Logged out successfully",
  "data": null
}
```

#### 4. 現在のユーザー情報取得
```
GET /api/auth/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "User information retrieved successfully",
  "data": {
    "id": 1,
    "email": "intern@example.com",
    "user_type": "intern",
    "profile": {
      "id": 1,
      "name": "田中太郎",
      "university": "東京大学",
      "major": "情報工学",
      "grade": "3年生",
      "skills": "Python, JavaScript, React",
      "introduction": "ソフトウェア開発に興味があります...",
      "resume_url": null
    }
  }
}
```

### インターン生関連 (Interns)

#### 1. インターン生一覧取得 (企業ユーザーのみ)
```
GET /api/interns
```

**Headers:**
```
Authorization: Bearer <company_token>
```

**Query Parameters:**
- `university`: 大学名でフィルタ
- `major`: 専攻でフィルタ
- `grade`: 学年でフィルタ
- `skills`: スキルでフィルタ（部分マッチ）
- `page`: ページ番号
- `per_page`: 1ページあたりの件数

**Response (200):**
```json
{
  "message": "Success",
  "data": [
    {
      "id": 1,
      "name": "田中太郎",
      "university": "東京大学",
      "major": "情報工学",
      "grade": "3年生",
      "skills": "Python, JavaScript, React, Node.js, SQL",
      "introduction": "ソフトウェア開発に興味があり...",
      "resume_url": null,
      "profile_completed": true,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### 2. インターン生詳細取得
```
GET /api/interns/:id
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Success",
  "data": {
    "id": 1,
    "name": "田中太郎",
    "university": "東京大学",
    "major": "情報工学",
    "grade": "3年生",
    "skills": "Python, JavaScript, React, Node.js, SQL",
    "introduction": "ソフトウェア開発に興味があり...",
    "resume_url": null,
    "profile_completed": true,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

#### 3. インターン生プロフィール更新 (本人のみ)
```
PUT /api/interns/:id
```

**Headers:**
```
Authorization: Bearer <intern_token>
```

**Request Body:**
```json
{
  "intern": {
    "name": "田中太郎",
    "university": "東京大学",
    "major": "情報工学",
    "grade": "3年生",
    "skills": "Python, JavaScript, React, Node.js, SQL, Docker",
    "introduction": "更新されたプロフィール...",
    "resume_url": "https://example.com/resume.pdf"
  }
}
```

**Response (200):**
```json
{
  "message": "Profile updated successfully",
  "data": {
    "id": 1,
    "name": "田中太郎",
    "university": "東京大学",
    "major": "情報工学",
    "grade": "3年生",
    "skills": "Python, JavaScript, React, Node.js, SQL, Docker",
    "introduction": "更新されたプロフィール...",
    "resume_url": "https://example.com/resume.pdf",
    "profile_completed": true,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### 企業関連 (Companies)

#### 1. 企業詳細取得
```
GET /api/companies/:id
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Success",
  "data": {
    "id": 1,
    "name": "テック株式会社",
    "industry": "IT・ソフトウェア",
    "description": "最新技術を活用したWebサービスの開発・運営...",
    "website": "https://tech-company.example.com",
    "location": "東京都渋谷区",
    "profile_completed": true,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

#### 2. 企業プロフィール更新 (本企業のみ)
```
PUT /api/companies/:id
```

**Headers:**
```
Authorization: Bearer <company_token>
```

**Request Body:**
```json
{
  "company": {
    "name": "テック株式会社",
    "industry": "IT・ソフトウェア",
    "description": "更新された企業説明...",
    "website": "https://tech-company.example.com",
    "location": "東京都渋谷区"
  }
}
```

### 求人情報関連 (Job Postings)

#### 1. 求人情報一覧取得
```
GET /api/job_postings
```

**認証**: 不要（ゲストアクセス可能）

**Query Parameters（オプション）:**
- `company_id`: 特定企業の求人情報のみを取得

**Response (200):**
```json
[
  {
    "id": 1,
    "title": "Webアプリケーション開発インターン",
    "description": "React.jsとRuby on Railsを使用したWebアプリケーションの開発業務...",
    "requirements": "・プログラミングの基礎知識がある方\n・HTML, CSS, JavaScriptの基本的な理解...",
    "deadline": "2024-10-25",
    "company_id": 1,
    "company_name": "テック株式会社",
    "company_industry": "IT・ソフトウェア",
    "company_location": "東京都渋谷区",
    "created_at": "2024-09-25T02:50:54.000Z",
    "updated_at": "2024-09-25T02:50:54.000Z"
  }
]
```

#### 2. 求人情報詳細取得
```
GET /api/job_postings/:id
```

**認証**: 不要（ゲストアクセス可能）

**Response (200):**
```json
{
  "id": 1,
  "title": "Webアプリケーション開発インターン",
  "description": "React.jsとRuby on Railsを使用したWebアプリケーションの開発業務...",
  "requirements": "・プログラミングの基礎知識がある方\n・HTML, CSS, JavaScriptの基本的な理解...",
  "deadline": "2024-10-25",
  "company_id": 1,
  "company": {
    "id": 1,
    "name": "テック株式会社",
    "industry": "IT・ソフトウェア",
    "location": "東京都渋谷区",
    "description": "最新技術を活用したWebサービスの開発・運営を行っています...",
    "website": "https://tech-company.example.com"
  },
  "created_at": "2024-09-25T02:50:54.000Z",
  "updated_at": "2024-09-25T02:50:54.000Z"
}
```

#### 3. 求人情報投稿
```
POST /api/job_postings
```

**Headers:**
```
Authorization: Bearer <token>
```

**認証**: 企業ユーザーのみ

**Request Body:**
```json
{
  "job_posting": {
    "title": "新卒エンジニア募集",
    "description": "弊社でソフトウェア開発業務に従事していただきます。",
    "requirements": "・プログラミング経験\n・チームワーク重視\n・新しい技術への学習意欲",
    "deadline": "2024-12-31"
  }
}
```

**Response (201):**
```json
{
  "message": "Job posting created successfully",
  "job_posting": {
    "id": 4,
    "title": "新卒エンジニア募集",
    "description": "弊社でソフトウェア開発業務に従事していただきます。",
    "requirements": "・プログラミング経験\n・チームワーク重視\n・新しい技術への学習意欲",
    "deadline": "2024-12-31",
    "company_id": 1,
    "company": {
      "id": 1,
      "name": "テック株式会社",
      "industry": "IT・ソフトウェア",
      "location": "東京都渋谷区",
      "description": "最新技術を活用したWebサービスの開発・運営を行っています...",
      "website": "https://tech-company.example.com"
    },
    "created_at": "2024-09-25T03:00:00.000Z",
    "updated_at": "2024-09-25T03:00:00.000Z"
  }
}
```

#### 4. 求人情報更新
```
PUT /api/job_postings/:id
```

**Headers:**
```
Authorization: Bearer <token>
```

**認証**: 投稿企業のみ

**Request Body:**
```json
{
  "job_posting": {
    "title": "新卒エンジニア募集（更新）",
    "description": "弊社でソフトウェア開発業務に従事していただきます。（更新版）",
    "requirements": "・プログラミング経験\n・チームワーク重視\n・新しい技術への学習意欲\n・英語でのコミュニケーション能力（優遇）",
    "deadline": "2024-12-31"
  }
}
```

**Response (200):**
```json
{
  "message": "Job posting updated successfully",
  "job_posting": {
    "id": 4,
    "title": "新卒エンジニア募集（更新）",
    "description": "弊社でソフトウェア開発業務に従事していただきます。（更新版）",
    "requirements": "・プログラミング経験\n・チームワーク重視\n・新しい技術への学習意欲\n・英語でのコミュニケーション能力（優遇）",
    "deadline": "2024-12-31",
    "company_id": 1,
    "company": {
      "id": 1,
      "name": "テック株式会社",
      "industry": "IT・ソフトウェア",
      "location": "東京都渋谷区",
      "description": "最新技術を活用したWebサービスの開発・運営を行っています...",
      "website": "https://tech-company.example.com"
    },
    "created_at": "2024-09-25T03:00:00.000Z",
    "updated_at": "2024-09-25T03:05:00.000Z"
  }
}
```

#### 5. 求人情報削除
```
DELETE /api/job_postings/:id
```

**Headers:**
```
Authorization: Bearer <token>
```

**認証**: 投稿企業のみ

**Response (200):**
```json
{
  "message": "Job posting deleted successfully"
}
```

### メッセージ関連 (Messages)

#### 1. メッセージ送信
```
POST /api/messages
```

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body (企業から送信):**
```json
{
  "message": {
    "content": "はじめまして。弊社のインターンシップにご興味ありがとうございます。",
    "intern_id": 1
  }
}
```

**Request Body (インターンから送信):**
```json
{
  "message": {
    "content": "ご連絡ありがとうございます。ぜひ詳細を伺いたいです。",
    "company_id": 1
  }
}
```

**Response (201):**
```json
{
  "message": "Message sent successfully",
  "data": {
    "id": 1,
    "content": "はじめまして。弊社のインターンシップにご興味ありがとうございます。",
    "read": false,
    "read_at": null,
    "created_at": "2024-01-01T00:00:00Z",
    "sender": {
      "type": "company",
      "id": 1,
      "name": "テック株式会社"
    },
    "recipient": {
      "type": "intern",
      "id": 1,
      "name": "田中太郎"
    }
  }
}
```

#### 2. メッセージ履歴取得
```
GET /api/messages
```

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `partner_id`: 会話相手のID
- `unread_only`: 未読メッセージのみ取得 (true/false)
- `page`: ページ番号
- `per_page`: 1ページあたりの件数

**Response (200):**
```json
{
  "message": "Success",
  "data": [
    {
      "id": 1,
      "content": "はじめまして。弊社のインターンシップにご興味ありがとうございます。",
      "read": false,
      "read_at": null,
      "created_at": "2024-01-01T00:00:00Z",
      "sender": {
        "type": "company",
        "id": 1,
        "name": "テック株式会社"
      },
      "recipient": {
        "type": "intern",
        "id": 1,
        "name": "田中太郎"
      }
    }
  ]
}
```

#### 3. メッセージ既読マーク
```
PUT /api/messages/:id/read
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Message marked as read",
  "data": {
    "id": 1,
    "content": "はじめまして。弊社のインターンシップにご興味ありがとうございます。",
    "read": true,
    "read_at": "2024-01-01T01:00:00Z",
    "created_at": "2024-01-01T00:00:00Z",
    "sender": {
      "type": "company",
      "id": 1,
      "name": "テック株式会社"
    },
    "recipient": {
      "type": "intern",
      "id": 1,
      "name": "田中太郎"
    }
  }
}
```

## エラーレスポンス

### 401 Unauthorized
```json
{
  "error": "Invalid token"
}
```

### 403 Forbidden
```json
{
  "error": "You can only update your own profile"
}
```

### 404 Not Found
```json
{
  "error": "Intern not found"
}
```

### 422 Unprocessable Entity
```json
{
  "errors": ["Email can't be blank", "Password is too short"]
}
```

## cURLサンプル

### ユーザー登録
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "user": {
      "email": "new_intern@example.com",
      "password": "password123",
      "user_type": "intern"
    }
  }'
```

### ログイン
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "intern@example.com",
    "password": "password123"
  }'
```

### 現在のユーザー情報取得
```bash
# 先にログインしてトークンを取得
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "intern@example.com",
    "password": "password123"
  }' | jq -r '.data.token')

curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

### インターン生一覧取得（企業ユーザーとして）
```bash
# 先に企業ユーザーでログインしてトークンを取得
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "company@example.com",
    "password": "password123"
  }' | jq -r '.data.token')

curl -X GET http://localhost:3000/api/interns \
  -H "Authorization: Bearer $TOKEN"
```

### メッセージ送信
```bash
# インターンユーザーのトークン取得
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "intern@example.com",
    "password": "password123"
  }' | jq -r '.data.token')

curl -X POST http://localhost:3000/api/messages \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "content": "こんにちは。インターンシップについて質問があります。",
      "company_id": 1
    }
  }'
```