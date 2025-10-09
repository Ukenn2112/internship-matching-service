'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';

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

export default function MyJobsPage() {
  const [user, setUser] = useState<any>(null);
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
        
        fetchMyJobs(userData.id);
      } catch (err) {
        console.error('ユーザー情報の解析エラー:', err);
        router.push('/');
      }
    } else {
      showWarning('ログインが必要です');
      router.push('/');
    }
  }, [router, showWarning]);

  // 自分の求人情報を取得
  const fetchMyJobs = async (companyId: number) => {
    try {
      const response = await fetch(`http://localhost:3001/api/job_postings?company_id=${companyId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setJobPostings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('APIエラー:', err);
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  // 締切までの日数を計算
  const getDeadlineInfo = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    deadlineDate.setHours(0, 0, 0, 0);
    
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let color = '';
    let bgColor = '';
    
    if (diffDays <= 0) {
      color = 'text-gray-500';
      bgColor = 'bg-gray-100';
    } else if (diffDays <= 10) {
      color = 'text-red-600';
      bgColor = 'bg-red-50';
    } else if (diffDays <= 20) {
      color = 'text-yellow-600';
      bgColor = 'bg-yellow-50';
    } else {
      color = 'text-green-600';
      bgColor = 'bg-green-50';
    }
    
    return { diffDays, color, bgColor };
  };

  if (!user || user.user_type !== 'company') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">求人管理</h1>
            <p className="text-gray-600 mt-2">投稿した求人情報の管理・編集ができます</p>
          </div>
          <button
            onClick={() => router.push('/create-job')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>
            </svg>
            <span>新しい求人を投稿</span>
          </button>
        </div>

        {/* 統計情報 */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="text-3xl font-bold text-blue-600">{jobPostings.length}</div>
              <div className="text-gray-600">総投稿数</div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="text-3xl font-bold text-green-600">
                {jobPostings.filter(job => getDeadlineInfo(job.deadline).diffDays > 0).length}
              </div>
              <div className="text-gray-600">募集中</div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="text-3xl font-bold text-red-600">
                {jobPostings.filter(job => getDeadlineInfo(job.deadline).diffDays <= 0).length}
              </div>
              <div className="text-gray-600">募集終了</div>
            </div>
          </div>
        )}

        {/* 求人一覧 */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-500">読み込み中...</div>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="text-red-500 mb-4">エラー: {error}</div>
            <button 
              onClick={() => window.location.reload()}
              className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
            >
              再試行
            </button>
          </div>
        ) : jobPostings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div className="text-gray-500 text-lg mb-4">まだ求人を投稿していません</div>
            <button
              onClick={() => router.push('/create-job')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              最初の求人を投稿する
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {jobPostings.map((job) => {
              const deadlineInfo = getDeadlineInfo(job.deadline);
              return (
                <div key={job.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{job.title}</h3>
                      <p className="text-gray-600 line-clamp-3">{job.description}</p>
                    </div>
                    <div className="ml-6 text-right">
                      <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${deadlineInfo.bgColor} ${deadlineInfo.color}`}>
                        {deadlineInfo.diffDays <= 0 ? '募集終了' : `あと${deadlineInfo.diffDays}日`}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        締切: {new Date(job.deadline).toLocaleDateString('ja-JP')}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-500">
                      投稿日: {new Date(job.created_at).toLocaleDateString('ja-JP')}
                      {job.updated_at !== job.created_at && (
                        <> • 更新日: {new Date(job.updated_at).toLocaleDateString('ja-JP')}</>
                      )}
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => router.push(`/jobs/${job.id}`)}
                        className="text-gray-600 hover:text-gray-800 px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        詳細を見る
                      </button>
                      <button
                        onClick={() => router.push(`/jobs/${job.id}`)}
                        className="bg-blue-600 text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        編集
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Toast消息 */}
      <Toast messages={toasts} onRemove={removeToast} />
    </div>
  );
}