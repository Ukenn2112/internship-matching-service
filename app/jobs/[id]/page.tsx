'use client';

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Toast from "../../components/Toast";
import ConfirmDialog from "../../components/ConfirmDialog";
import JobEditModal from "../../components/JobEditModal";
import { useToast } from "../../hooks/useToast";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";

// 求人詳細情報の型定義
interface JobDetail {
  id: number;
  title: string;
  description: string;
  requirements: string;
  deadline: string;
  company_id: number;
  company: {
    id: number;
    name: string;
    industry: string;
    location: string;
    description: string;
    website: string;
  };
  created_at: string;
  updated_at: string;
}

// 求人情報の型定義（一覧用）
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

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [jobDetail, setJobDetail] = useState<JobDetail | null>(null);
  const [otherJobs, setOtherJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [otherJobsLoading, setOtherJobsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const { toasts, showSuccess, showError, showWarning, removeToast } = useToast();
  const { isOpen, options, showConfirm, handleConfirm, handleCancel } = useConfirmDialog();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // paramsをunwrapする
  const resolvedParams = use(params);

  // 文字列リテラルの\nを実際の改行に変換する関数
  const convertNewlines = (text: string) => {
    return text.replace(/\\n/g, '\n');
  };

  // 求人情報を編集する関数
  const handleEditJob = async (jobData: any) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        showWarning('ログインが必要です');
        router.push('/login');
        return;
      }

      console.log('求人更新リクエスト:', {
        url: `http://localhost:3001/api/job_postings/${resolvedParams.id}`,
        method: 'PUT',
        data: { job_posting: jobData }
      });

      const response = await fetch(`http://localhost:3001/api/job_postings/${resolvedParams.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          job_posting: jobData
        })
      });

      console.log('求人更新レスポンス:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (response.ok) {
        const updatedJob = await response.json();
        console.log('更新された求人:', updatedJob);
        
        // レスポンス構造に応じて適切にデータを設定
        if (updatedJob.job_posting) {
          setJobDetail(updatedJob.job_posting);
        } else if (updatedJob.data) {
          setJobDetail(updatedJob.data);
        } else {
          setJobDetail(updatedJob);
        }
        
        showSuccess('求人情報を更新しました');
      } else {
        let errorMessage = '求人情報の更新に失敗しました';
        try {
          const errorData = await response.json();
          console.error('更新エラーレスポンス:', errorData);
          
          if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.errors && Array.isArray(errorData.errors)) {
            errorMessage = errorData.errors.join(', ');
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (parseError) {
          console.error('エラーレスポンスの解析に失敗:', parseError);
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        
        showError(errorMessage);
      }
    } catch (error) {
      console.error('求人更新の例外エラー:', error);
      showError('ネットワークエラーが発生しました。もう一度お試しください。');
    }
  };

  // 求人情報を削除する関数
  const handleDeleteJob = async () => {
    const confirmed = await showConfirm({
      title: '求人削除確認',
      message: `「${jobDetail?.title}」の求人を削除しますか？\n\nこの操作は取り消せません。`,
      confirmText: '削除する',
      cancelText: 'キャンセル',
      type: 'danger'
    });

    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        showWarning('ログインが必要です');
        router.push('/login');
        return;
      }

      console.log('求人削除リクエスト:', {
        url: `http://localhost:3001/api/job_postings/${resolvedParams.id}`,
        method: 'DELETE'
      });

      const response = await fetch(`http://localhost:3001/api/job_postings/${resolvedParams.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      console.log('求人削除レスポンス:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (response.ok) {
        showSuccess('求人情報を削除しました');
        // 求人一覧ページに遷移
        router.push('/');
      } else {
        let errorMessage = '求人情報の削除に失敗しました';
        try {
          const errorData = await response.json();
          console.error('削除エラーレスポンス:', errorData);
          
          if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.errors && Array.isArray(errorData.errors)) {
            errorMessage = errorData.errors.join(', ');
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (parseError) {
          console.error('エラーレスポンスの解析に失敗:', parseError);
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        
        showError(errorMessage);
      }
    } catch (error) {
      console.error('求人削除の例外エラー:', error);
      showError('ネットワークエラーが発生しました。もう一度お試しください。');
    } finally {
      setIsDeleting(false);
    }
  };

  // デバッグ用: ユーザー情報と求人詳細をログ出力
  useEffect(() => {
    if (user && jobDetail) {
      console.log('デバッグ - ユーザー情報:', {
        id: user.id,
        user_type: user.user_type,
        profile: user.profile,
        email: user.email
      });
      console.log('デバッグ - 求人詳細:', {
        id: jobDetail.id,
        title: jobDetail.title,
        company_id: jobDetail.company_id,
        company: jobDetail.company
      });
    }
  }, [user, jobDetail]);

  // 現在のユーザーがこの求人の投稿者かどうか判定
  const isJobOwner = user && user.user_type === 'company' && jobDetail && (user.profile?.id === jobDetail.company_id || user.id === jobDetail.company_id);
  
  console.log('所有者チェック:', {
    isJobOwner,
    userType: user?.user_type,
    userProfileId: user?.profile?.id,
    userId: user?.id,
    jobCompanyId: jobDetail?.company_id
  });

  // 応募メッセージを送信する関数
  const handleApply = async () => {
    if (!user || user.user_type !== 'intern') {
      showWarning('ログインが必要です');
      router.push('/login');
      return;
    }

    if (!jobDetail) return;

    // 確認ダイアログ
    const confirmed = await showConfirm({
      title: '応募確認',
      message: `「${jobDetail.title}」の求人に応募しますか？\n\n応募メッセージが企業に送信されます。`,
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
        showWarning('ログインが必要です');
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
            content: `こんにちは。「${jobDetail.title}」の求人に応募させていただきたく、ご連絡いたします。\n\nこちらの求人に非常に興味を持っており、ぜひ詳細についてお話を伺えればと思います。\n\nご検討のほど、よろしくお願いいたします。`,
            company_id: jobDetail.company_id
          }
        })
      });

      if (response.ok) {
        showSuccess('応募メッセージを送信しました！企業からの返信をお待ちください。');
        // メッセージページに遷移
        router.push('/messages');
      } else {
        const errorData = await response.json();
        console.error('応募エラー:', errorData);
        showError('応募の送信に失敗しました。もう一度お試しください。');
      }
    } catch (error) {
      console.error('応募エラー:', error);
      showError('応募の送信に失敗しました。もう一度お試しください。');
    }
  };

  // 締切までの日数を計算し、色を決定する関数
  const getDeadlineInfo = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // 今日の0時に設定
    deadlineDate.setHours(0, 0, 0, 0); // 締切日の0時に設定
    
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

  // 求人詳細情報を取得する関数
  const fetchJobDetail = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/job_postings/${resolvedParams.id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Job Detail API Response:', data); // デバッグ用ログ
      
      setJobDetail(data);
      
      // 求人詳細取得後、同じ企業の他の求人を取得
      if (data.company_id) {
        fetchOtherJobs(data.company_id, data.id);
      }
      
    } catch (err) {
      console.error('APIエラー:', err);
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  // 同じ企業の他の求人情報を取得する関数
  const fetchOtherJobs = async (companyId: number, currentJobId: number) => {
    try {
      setOtherJobsLoading(true);
      const response = await fetch(`http://localhost:3001/api/job_postings?company_id=${companyId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      // 現在の求人を除外して最大3件まで表示
      const filteredJobs = data.filter((job: JobPosting) => job.id !== currentJobId).slice(0, 3);
      setOtherJobs(filteredJobs);
      
    } catch (err) {
      console.error('Other jobs fetch error:', err);
      // 他の求人の取得エラーは無視（メイン機能に影響しない）
    } finally {
      setOtherJobsLoading(false);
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

  // コンポーネントマウント時に求人詳細情報を取得
  useEffect(() => {
    fetchJobDetail();
  }, [resolvedParams.id]);

  if (loading) {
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

  if (error || !jobDetail) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-red-500 mb-4">エラー: {error || '求人情報が見つかりません'}</div>
            <button 
              onClick={() => router.back()}
              className="bg-gray-600 text-white px-4 py-2 rounded text-sm hover:bg-gray-700 transition-colors"
            >
              戻る
            </button>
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

        {/* 求人詳細カード */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* ヘッダー部分 */}
          <div className="px-6 py-6 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mr-4 text-lg font-bold flex-shrink-0">
                  {jobDetail.company.name.charAt(0)}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">{jobDetail.title}</h1>
                  <div className="flex items-center text-gray-600 space-x-4">
                    <span className="font-medium">{jobDetail.company.name}</span>
                    <span>•</span>
                    <span className="flex items-center">
                      <svg width="16" height="16" className="mr-1" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                      </svg>
                      {jobDetail.company.location}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500 mb-1">募集締切</div>
                {(() => {
                  const deadlineInfo = getDeadlineInfo(jobDetail.deadline);
                  return (
                    <div className={`text-lg font-semibold ${deadlineInfo.color}`}>
                      {deadlineInfo.diffDays <= 0 
                        ? '締切終了' 
                        : `あと${deadlineInfo.diffDays}日`
                      }
                    </div>
                  );
                })()}
                <div className="text-xs text-gray-500 mt-1">
                  {new Date(jobDetail.deadline).toLocaleDateString('ja-JP', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}まで
                </div>
              </div>
            </div>
          </div>

          {/* コンテンツ部分 */}
          <div className="px-6 py-6 space-y-8">
            {/* 業界タグ */}
            <div>
              <span className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                {jobDetail.company.industry}
              </span>
              <span className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full ml-2">
                インターンシップ
              </span>
            </div>

            {/* 求人概要 */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">求人概要</h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {convertNewlines(jobDetail.description)}
                </p>
              </div>
            </div>

            {/* 応募要件 */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">応募要件</h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {convertNewlines(jobDetail.requirements)}
                </p>
              </div>
            </div>

            {/* 企業情報 */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-1 h-6 bg-blue-600 rounded-full mr-3"></div>
                企業について
              </h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">企業名</h3>
                  <p className="text-gray-700">{jobDetail.company.name}</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">業界</h3>
                  <p className="text-gray-700">{jobDetail.company.industry}</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">所在地</h3>
                  <p className="text-gray-700">{jobDetail.company.location}</p>
                </div>
                {jobDetail.company.description && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">企業概要</h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {convertNewlines(jobDetail.company.description)}
                    </p>
                  </div>
                )}
                {jobDetail.company.website && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">ウェブサイト</h3>
                    <a 
                      href={jobDetail.company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      {jobDetail.company.website}
                    </a>
                  </div>
                )}
              </div>

              {/* 同じ企業の他の求人 */}
              {otherJobs.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="font-medium text-gray-900 mb-4 flex items-center">
                    <svg width="20" height="20" className="mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    この企業の他の求人情報
                  </h3>
                  {otherJobsLoading ? (
                    <div className="text-center py-4">
                      <div className="text-gray-500 text-sm">読み込み中...</div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {otherJobs.map((job) => (
                        <div 
                          key={job.id}
                          className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                          onClick={() => router.push(`/jobs/${job.id}`)}
                        >
                          <div className="flex justify-between items-center">
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900 hover:text-blue-600 transition-colors">
                                {job.title}
                              </h4>
                              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                {convertNewlines(job.description)}
                              </p>
                              <div className="flex items-center mt-2 text-xs text-gray-500 space-x-3">
                                <span className="flex items-center">
                                  <svg width="12" height="12" className="mr-1" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                                  </svg>
                                  {job.company_location}
                                </span>
                                <span>
                                  {(() => {
                                    const deadlineInfo = getDeadlineInfo(job.deadline);
                                    return (
                                      <span className={`${deadlineInfo.color} font-medium`}>
                                        募集締切: {deadlineInfo.diffDays <= 0 
                                          ? '締切終了' 
                                          : `あと${deadlineInfo.diffDays}日`
                                        }
                                      </span>
                                    );
                                  })()}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4 flex-shrink-0 flex items-center">
                              <button className="bg-black text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
                                詳細を見る
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {otherJobs.length === 0 && !otherJobsLoading && (
                    <div className="text-center py-4">
                      <div className="text-gray-500 text-sm">現在、この企業の他の求人はありません。</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* アクションボタン */}
          <div className="px-6 py-6 bg-gray-50 border-t border-gray-200">
            <div className="flex gap-4">
              <button 
                onClick={() => router.push('/')}
                className={`text-sm font-medium px-4 py-3 rounded-lg transition-colors ${
                  isJobOwner ? 'flex-1' : 'flex-1'
                } ${
                  user?.user_type === 'company' 
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300' 
                    : 'text-gray-600 hover:text-gray-800 border border-gray-300'
                }`}
              >
                求人一覧に戻る
              </button>
              
              {/* 企業ユーザーで投稿者の場合は編集・削除ボタンを表示 */}
              {isJobOwner && (
                <>
                  <button 
                    onClick={() => setIsEditModalOpen(true)}
                    className="bg-blue-600 text-white px-4 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                  >
                    編集
                  </button>
                  <button 
                    onClick={handleDeleteJob}
                    disabled={isDeleting}
                    className="bg-red-600 text-white px-4 py-3 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isDeleting ? (
                      <div className="flex items-center">
                        <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        削除中...
                      </div>
                    ) : (
                      '削除'
                    )}
                  </button>
                </>
              )}
              
              {/* インターンユーザーには応募ボタンを表示 */}
              {user?.user_type === 'intern' && (
                <button 
                  onClick={handleApply}
                  className="flex-1 bg-black text-white px-4 py-3 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                >
                  この求人に応募する
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 求人情報 */}
        <div className="mt-6 text-center text-sm text-gray-500">
          投稿日: {new Date(jobDetail.created_at).toLocaleDateString('ja-JP')}
          {jobDetail.updated_at !== jobDetail.created_at && (
            <> • 更新日: {new Date(jobDetail.updated_at).toLocaleDateString('ja-JP')}</>
          )}
        </div>
      </main>
      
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
      
      {/* 編集モーダル */}
      <JobEditModal
        isOpen={isEditModalOpen}
        job={jobDetail}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleEditJob}
      />
    </div>
  );
}