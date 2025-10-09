'use client';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "./components/Header";
import Toast from "./components/Toast";
import ConfirmDialog from "./components/ConfirmDialog";
import { useToast } from "./hooks/useToast";
import { useConfirmDialog } from "./hooks/useConfirmDialog";

// 求人情報の型定義
interface JobPosting {
  id: number;
  title: string;
  description: string;
  requirements: string;
  deadline: string;
  company_id: number;
  company_name: string;
  company_industry: string;
  company_location: string;
  created_at: string;
  updated_at: string;
}

// 求人カードコンポーネント
function JobCard({ job, onShowToast, onShowConfirm }: { 
  job: JobPosting; 
  onShowToast: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
  onShowConfirm: (options: any) => Promise<boolean>;
}) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  // ユーザー情報を取得
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('ユーザー情報の解析エラー:', err);
      }
    }
  }, []);
  
  // 説明文を短縮する関数
  const truncateText = (text: string, maxLength: number) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  // 詳細ページへ遷移する関数
  const handleViewDetail = () => {
    router.push(`/jobs/${job.id}`);
  };

  // 応募メッセージを送信する関数
  const handleApply = async () => {
    if (!user || user.user_type !== 'intern') {
      onShowToast('ログインが必要です', 'warning');
      router.push('/login');
      return;
    }

    // 確認ダイアログ
    const confirmed = await onShowConfirm({
      title: '応募確認',
      message: `「${job.title}」の求人に応募しますか？\n\n応募メッセージが企業に送信されます。`,
      confirmText: '応募する',
      cancelText: 'キャンセル',
      type: 'info'
    });

    if (!confirmed) {
      return; // ユーザーが操作をキャンセルしました
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        onShowToast('ログインが必要です', 'warning');
        router.push('/login');
        return;
      }

      const response = await fetch('http://localhost:3001/api/messages', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: {
            content: `こんにちは。「${job.title}」の求人に応募させていただきたく、ご連絡いたします。\n\nこちらの求人に非常に興味を持っており、ぜひ詳細についてお話を伺えればと思います。\n\nご検討のほど、よろしくお願いいたします。`,
            company_id: job.company_id
          }
        })
      });

      if (response.ok) {
        onShowToast('応募メッセージを送信しました！企業からの返信をお待ちください。', 'success');
        // メッセージページに遷移
        router.push('/messages');
      } else {
        const errorData = await response.json();
        console.error('応募エラー:', errorData);
        onShowToast('応募の送信に失敗しました。もう一度お試しください。', 'error');
      }
    } catch (error) {
      console.error('応募エラー:', error);
      onShowToast('応募の送信に失敗しました。もう一度お試しください。', 'error');
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow h-full flex flex-col">
      {/* ヘッダー部分 - 会社情報 */}
      <div className="flex items-center mb-4">
        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center mr-3 text-sm font-bold flex-shrink-0">
          {job.company_name ? job.company_name.charAt(0) : 'C'}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2 leading-tight" title={job.title}>
            {job.title}
          </h3>
          <p className="text-sm text-gray-600 truncate" title={job.company_name}>
            {job.company_name}
          </p>
        </div>
      </div>
      
      {/* コンテンツ部分 - フレックスで伸縮 */}
      <div className="flex-1 flex flex-col mb-4">
        {/* 求人の説明 - より多くのスペースを確保 */}
        <div className="mb-4 flex-1">
          <p className="text-sm text-gray-700 line-clamp-4 leading-relaxed" title={job.description}>
            {job.description}
          </p>
        </div>

        {/* 場所と締切情報 */}
        <div className="flex items-center text-sm text-gray-500 mb-3 gap-4">
          <span className="flex items-center min-w-0 flex-1">
            <svg width="16" height="16" className="mr-1 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
            <span className="truncate" title={job.company_location}>{job.company_location}</span>
          </span>
          <span className="flex items-center whitespace-nowrap flex-shrink-0">
            <svg width="16" height="16" className="mr-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            締切: {new Date(job.deadline).toLocaleDateString('ja-JP')}
          </span>
        </div>

        {/* 業界タグ */}
        <div className="flex flex-wrap gap-2">
          {job.company_industry && (
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded max-w-full truncate" title={job.company_industry}>
              {job.company_industry}
            </span>
          )}
          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded whitespace-nowrap">
            インターンシップ
          </span>
        </div>
      </div>

      {/* フッター部分 - 固定位置 */}
      <div className="flex gap-3 mt-auto">
        <button 
          onClick={handleViewDetail}
          className={`text-sm font-medium px-4 py-2 rounded whitespace-nowrap transition-colors flex-1 ${
            user?.user_type === 'company' 
              ? 'bg-black text-white hover:bg-gray-800' 
              : 'text-gray-600 hover:text-gray-800 border border-gray-300'
          }`}
        >
          詳細を見る
        </button>
        {user?.user_type !== 'company' && (
          <button 
            onClick={handleApply}
            className="flex-1 bg-black text-white px-4 py-2 rounded text-sm font-medium hover:bg-gray-800 transition-colors whitespace-nowrap"
          >
            今すぐ応募
          </button>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const { toasts, showSuccess, showError, showWarning, showInfo, removeToast } = useToast();
  const { isOpen, options, showConfirm, handleConfirm, handleCancel } = useConfirmDialog();

  const handleShowToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    switch (type) {
      case 'success':
        showSuccess(message);
        break;
      case 'error':
        showError(message);
        break;
      case 'warning':
        showWarning(message);
        break;
      case 'info':
        showInfo(message);
        break;
    }
  };

  // 求人情報を取得する関数
  const fetchJobPostings = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/job_postings');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('API Response:', data); // デバッグ用ログ
      
      // APIドキュメント通り、レスポンスは配列形式
      setJobPostings(Array.isArray(data) ? data : []);
      
    } catch (err) {
      console.error('APIエラー:', err);
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
      setJobPostings([]);
    } finally {
      setLoading(false);
    }
  };

  // ユーザー情報を取得
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('ユーザー情報の解析エラー:', err);
      }
    }
  }, []);

  // コンポーネントマウント時に求人情報を取得
  useEffect(() => {
    fetchJobPostings();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toastメッセージ */}
      <Toast messages={toasts} onRemove={removeToast} />
      
      {/* 確認ダイアログ */}
      <ConfirmDialog
        isOpen={isOpen}
        title={options.title || ''}
        message={options.message || ''}
        confirmText={options.confirmText}
        cancelText={options.cancelText}
        type={options.type}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
      
      {/* ヘッダー */}
      <Header />

      {/* メインコンテンツ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* セクションタイトル */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <div>
              {user?.user_type === 'company' ? (
                <>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">求人情報一覧</h2>
                  <p className="text-gray-600">現在掲載中の求人情報をご確認いただけます。優秀な人材との出会いをサポートします</p>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">人気職位推薦</h2>
                  <p className="text-gray-600">厳選された質の高い職位で、あなたに最適な機会をご提案します</p>
                </>
              )}
            </div>
          </div>

          {/* 求人情報リスト */}
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-gray-500">読み込み中...</div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="text-red-500 mb-4">エラー: {error}</div>
              <div className="text-gray-500 text-sm">
                バックエンドサーバーが起動していることを確認してください。
                <br />
                (http://localhost:3001/api/job_postings)
              </div>
              <button 
                onClick={fetchJobPostings}
                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
              >
                再試行
              </button>
            </div>
          ) : jobPostings.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500">現在、表示可能な求人情報がありません。</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
              {jobPostings.map((job) => (
                <JobCard key={job.id} job={job} onShowToast={handleShowToast} onShowConfirm={showConfirm} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
