'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../components/Header';

// 企業プロフィールの型定義
interface CompanyProfile {
  id: number;
  name: string | null;
  industry: string | null;
  description: string | null;
  website: string | null;
  location: string | null;
  profile_completed: boolean;
  created_at: string;
}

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

// ユーザー情報の型定義
interface User {
  id: number;
  email: string;
  user_type: 'intern' | 'company';
  profile: CompanyProfile;
}

export default function CompanyProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<CompanyProfile>>({});
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const router = useRouter();
  
  // paramsをunwrapする
  const resolvedParams = use(params);

  // プロフィール情報を取得
  useEffect(() => {
    const fetchCompanyProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (!token || !storedUser) {
          // 未ログインでも他社のプロフィールは見れるが、編集はできない
          const userData = null;
          setUser(userData);
        } else {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          
          // 自分の企業プロフィールかどうかを確認
          if (userData.user_type === 'company' && userData.profile.id.toString() === resolvedParams.id) {
            setIsOwnProfile(true);
          }
        }

        // プロフィール詳細を取得
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };
        
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`http://localhost:3001/api/companies/${resolvedParams.id}`, {
          headers,
        });

        if (!response.ok) {
          throw new Error('企業プロフィール情報の取得に失敗しました');
        }

        const data = await response.json();
        setProfile(data.data);
        setFormData(data.data);

        // 企業の求人情報を取得
        await fetchJobPostings();

      } catch (err) {
        console.error('企業プロフィール取得エラー:', err);
        setError(err instanceof Error ? err.message : '企業プロフィール情報の取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyProfile();
  }, [resolvedParams.id]);

  // 企業の求人情報を取得
  const fetchJobPostings = async () => {
    try {
      setJobsLoading(true);
      const response = await fetch(`http://localhost:3001/api/job_postings?company_id=${resolvedParams.id}`);
      
      if (!response.ok) {
        throw new Error('求人情報の取得に失敗しました');
      }

      const data = await response.json();
      setJobPostings(data || []);

    } catch (err) {
      console.error('求人情報取得エラー:', err);
    } finally {
      setJobsLoading(false);
    }
  };

  // フォーム入力処理
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // プロフィール更新処理
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isOwnProfile) {
      setError('自分の企業プロフィールのみ編集できます');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      if (!token || !profile) return;

      const response = await fetch(`http://localhost:3001/api/companies/${profile.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          company: {
            name: formData.name,
            industry: formData.industry,
            description: formData.description,
            website: formData.website,
            location: formData.location
          }
        })
      });

      if (!response.ok) {
        throw new Error('企業プロフィールの更新に失敗しました');
      }

      const data = await response.json();
      setProfile(data.data);
      setFormData(data.data);
      setEditing(false);

      // ローカルストレージのユーザー情報も更新
      if (user) {
        const updatedUser = {
          ...user,
          profile: {
            ...user.profile,
            name: data.data.name
          }
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
      }

    } catch (err) {
      console.error('企業プロフィール更新エラー:', err);
      setError(err instanceof Error ? err.message : '企業プロフィールの更新に失敗しました');
    }
  };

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

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-red-500 mb-4">エラー: {error || '企業プロフィール情報が見つかりません'}</div>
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
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
          >
            <svg width="16" height="16" className="mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            戻る
          </button>
        </nav>

        {/* 企業プロフィールカード */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* ヘッダー部分 */}
          <div className="px-6 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center text-2xl font-bold text-blue-600">
                  {profile.name ? profile.name.charAt(0) : 'C'}
                </div>
                <div className="ml-4">
                  <h1 className="text-2xl font-bold text-gray-900">
                    {profile.name || '企業プロフィール未設定'}
                  </h1>
                  <span className="inline-block mt-1 px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                    企業
                  </span>
                </div>
              </div>
              {/* 自分の企業プロフィールの場合のみ編集ボタンを表示 */}
              {isOwnProfile && (
                <button
                  onClick={() => setEditing(!editing)}
                  className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                >
                  {editing ? 'キャンセル' : 'プロフィール編集'}
                </button>
              )}
            </div>
          </div>

          {/* コンテンツ部分 */}
          <div className="px-6 py-6">
            {editing && isOwnProfile ? (
              // 編集モード（自分の企業プロフィールのみ）
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      企業名
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="テック株式会社"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      業界
                    </label>
                    <input
                      type="text"
                      name="industry"
                      value={formData.industry || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="IT・ソフトウェア"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      所在地
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="東京都渋谷区"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ウェブサイト
                    </label>
                    <input
                      type="url"
                      name="website"
                      value={formData.website || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="https://company.example.com"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    企業概要
                  </label>
                  <textarea
                    name="description"
                    value={formData.description || ''}
                    onChange={handleInputChange}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="最新技術を活用したWebサービスの開発・運営を行っています..."
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="flex-1 bg-black text-white px-4 py-3 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                  >
                    保存
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setFormData(profile);
                    }}
                    className="flex-1 border border-gray-300 text-gray-700 px-4 py-3 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                  >
                    キャンセル  
                  </button>
                </div>
              </form>
            ) : (
              // 表示モード
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">企業名</h3>
                    <p className="text-gray-700">{profile.name || '未設定'}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">業界</h3>
                    <p className="text-gray-700">{profile.industry || '未設定'}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">所在地</h3>
                    <p className="text-gray-700">{profile.location || '未設定'}</p>
                  </div>
                  {profile.website && (
                    <div>
                      <h3 className="font-medium text-gray-900 mb-2">ウェブサイト</h3>
                      <a 
                        href={profile.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline"
                      >
                        {profile.website}
                      </a>
                    </div>
                  )}
                </div>

                {profile.description && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">企業概要</h3>
                    <p className="text-gray-700 whitespace-pre-wrap">{profile.description}</p>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    登録日: {new Date(profile.created_at).toLocaleDateString('ja-JP', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 求人情報セクション */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              <svg width="20" height="20" className="mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 6h-2V4c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM8 4h8v2H8V4zm12 14H4V8h16v10z"/>
              </svg>
              現在募集中のインターンシップ
              {jobPostings.length > 0 && (
                <span className="ml-2 bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded-full">
                  {jobPostings.length}件
                </span>
              )}
            </h2>
          </div>
          
          <div className="p-6">
            {jobsLoading ? (
              <div className="flex justify-center items-center py-8">
                <div className="text-gray-500">求人情報を読み込み中...</div>
              </div>
            ) : jobPostings.length === 0 ? (
              <div className="text-center py-8">
                <svg width="48" height="48" className="mx-auto mb-4 text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20 6h-2V4c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM8 4h8v2H8V4zm12 14H4V8h16v10z"/>
                </svg>
                <p className="text-gray-500 mb-2">現在募集中の求人はありません</p>
                <p className="text-sm text-gray-400">新しい求人が投稿されるとここに表示されます</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {jobPostings.map((job) => {
                  const deadline = new Date(job.deadline);
                  const now = new Date();
                  const daysUntilDeadline = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <div key={job.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-semibold text-gray-900 text-lg leading-tight">{job.title}</h3>
                        <div className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ml-2 ${
                          daysUntilDeadline <= 3 ? 'bg-red-100 text-red-800' :
                          daysUntilDeadline <= 7 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {daysUntilDeadline > 0 ? `残り${daysUntilDeadline}日` : '締切済'}
                        </div>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                        {job.description}
                      </p>
                      
                      <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
                        <span>応募締切: {new Date(job.deadline).toLocaleDateString('ja-JP')}</span>
                        <span>投稿日: {new Date(job.created_at).toLocaleDateString('ja-JP')}</span>
                      </div>
                      
                      <button
                        onClick={() => router.push(`/jobs/${job.id}`)}
                        className="w-full bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                      >
                        詳細を見る
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}