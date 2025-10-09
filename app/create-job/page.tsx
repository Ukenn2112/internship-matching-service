'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';

export default function CreateJobPage() {
  const [user, setUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    deadline: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { toasts, showSuccess, showError, showWarning, removeToast } = useToast();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        
        // 企業ユーザーでない場合はリダイレクト
        if (userData.user_type !== 'company') {
          showWarning('この機能は企業ユーザーのみ利用できます');
          router.push('/');
          return;
        }
      } catch (err) {
        console.error('ユーザー情報の解析エラー:', err);
        router.push('/');
      }
    } else {
      showWarning('ログインが必要です');
      router.push('/');
    }
  }, [router, showWarning]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        showWarning('ログインが必要です');
        router.push('/');
        return;
      }

      const response = await fetch('http://localhost:3001/api/job_postings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          job_posting: formData
        })
      });

      if (response.ok) {
        const data = await response.json();
        showSuccess('求人情報を投稿しました！');
        // 作成した求人の詳細ページに遷移
        setTimeout(() => {
          router.push(`/jobs/${data.job_posting.id}`);
        }, 1500);
      } else {
        const errorData = await response.json();
        console.error('投稿エラー:', errorData);
        showError('求人情報の投稿に失敗しました。もう一度お試しください。');
      }
    } catch (error) {
      console.error('投稿エラー:', error);
      showError('求人情報の投稿に失敗しました。もう一度お試しください。');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user || user.user_type !== 'company') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-500">読み込み中...</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* パンくずナビ */}
        <nav className="mb-6">
          <button 
            onClick={() => router.push('/')}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
          >
            <svg width="16" height="16" className="mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            求人一覧に戻る
          </button>
        </nav>

        {/* 求人作成フォーム */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">新規求人投稿</h1>
            <p className="text-gray-600 mt-2">優秀なインターン生に向けて求人情報を投稿しましょう</p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* タイトル */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                求人タイトル *
              </label>
              <input
                type="text"
                id="title"
                required
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="例：Webアプリケーション開発インターン"
                disabled={isSubmitting}
              />
            </div>

            {/* 説明 */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                求人説明 *
              </label>
              <textarea
                id="description"
                required
                rows={8}
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="具体的な業務内容、学べるスキル、職場環境などを詳しく記載してください。&#10;&#10;例：&#10;・React.jsとRuby on Railsを使用したWebアプリケーションの開発&#10;・チーム開発でのGit/GitHub活用&#10;・テスト駆動開発の実践&#10;・最新技術のキャッチアップ"
                disabled={isSubmitting}
              />
            </div>

            {/* 応募要件 */}
            <div>
              <label htmlFor="requirements" className="block text-sm font-medium text-gray-700 mb-2">
                応募要件 *
              </label>
              <textarea
                id="requirements"
                required
                rows={6}
                value={formData.requirements}
                onChange={(e) => setFormData(prev => ({ ...prev, requirements: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="必要なスキル、経験、条件などを記載してください。&#10;&#10;例：&#10;・プログラミングの基礎知識がある方&#10;・HTML, CSS, JavaScriptの基本的な理解&#10;・チームワークを重視し、積極的にコミュニケーションが取れる方&#10;・新しい技術への学習意欲がある方"
                disabled={isSubmitting}
              />
            </div>

            {/* 締切日 */}
            <div>
              <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-2">
                応募締切 *
              </label>
              <input
                type="date"
                id="deadline"
                required
                value={formData.deadline}
                onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min={new Date().toISOString().split('T')[0]}
                disabled={isSubmitting}
              />
            </div>

            {/* ボタン */}
            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => router.push('/')}
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                キャンセル
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? '投稿中...' : '求人を投稿'}
              </button>
            </div>
          </form>
        </div>
      </main>

      {/* Toastメッセージ */}
      <Toast messages={toasts} onRemove={removeToast} />
    </div>
  );
}