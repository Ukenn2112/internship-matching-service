'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../components/Header';

// インターン生プロフィールの型定義
interface InternProfile {
  id: number;
  name: string | null;
  university: string | null;
  major: string | null;
  grade: string | null;
  skills: string | null;
  introduction: string | null;
  resume_url: string | null;
  profile_completed: boolean;
  created_at: string;
}

// ユーザー情報の型定義
interface User {
  id: number;
  email: string;
  user_type: 'intern' | 'company';
  profile: InternProfile;
}

export default function InternProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<InternProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<InternProfile>>({});
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const router = useRouter();
  
  // paramsをunwrapする
  const resolvedParams = use(params);

  // プロフィール情報を取得
  useEffect(() => {
    const fetchInternProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (!token || !storedUser) {
          // 未ログインでも他人のプロフィールは見れるが、編集はできない
          const userData = null;
          setUser(userData);
        } else {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          
          // 自分のプロフィールかどうかを確認
          if (userData.user_type === 'intern' && userData.profile.id.toString() === resolvedParams.id) {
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

        const response = await fetch(`http://localhost:3001/api/interns/${resolvedParams.id}`, {
          headers,
        });

        if (!response.ok) {
          throw new Error('インターン生プロフィール情報の取得に失敗しました');
        }

        const data = await response.json();
        setProfile(data.data);
        setFormData(data.data);

      } catch (err) {
        console.error('インターン生プロフィール取得エラー:', err);
        setError(err instanceof Error ? err.message : 'インターン生プロフィール情報の取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchInternProfile();
  }, [resolvedParams.id]);

  // フォーム入力処理
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
      setError('自分のプロフィールのみ編集できます');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      if (!token || !profile) return;

      const response = await fetch(`http://localhost:3001/api/interns/${profile.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intern: {
            name: formData.name,
            university: formData.university,
            major: formData.major,
            grade: formData.grade,
            skills: formData.skills,
            introduction: formData.introduction,
            resume_url: formData.resume_url
          }
        })
      });

      if (!response.ok) {
        throw new Error('プロフィールの更新に失敗しました');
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
      console.error('プロフィール更新エラー:', err);
      setError(err instanceof Error ? err.message : 'プロフィールの更新に失敗しました');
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
            <div className="text-red-500 mb-4">エラー: {error || 'プロフィール情報が見つかりません'}</div>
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

        {/* プロフィールカード */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* ヘッダー部分 */}
          <div className="px-6 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-2xl font-bold text-blue-600">
                  {profile.name ? profile.name.charAt(0) : 'U'}
                </div>
                <div className="ml-4">
                  <h1 className="text-2xl font-bold text-gray-900">
                    {profile.name || 'プロフィール未設定'}
                  </h1>
                  <span className="inline-block mt-1 px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    インターン生
                  </span>
                </div>
              </div>
              {/* 自分のプロフィールの場合のみ編集ボタンを表示 */}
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
              // 編集モード（自分のプロフィールのみ）
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      氏名
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="田中太郎"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      大学
                    </label>
                    <input
                      type="text"
                      name="university"
                      value={formData.university || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="東京大学"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      専攻
                    </label>
                    <input
                      type="text"
                      name="major"
                      value={formData.major || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="情報工学"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      学年
                    </label>
                    <select
                      name="grade"
                      value={formData.grade || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                      <option value="">学年を選択してください</option>
                      <option value="1年生">1年生</option>
                      <option value="2年生">2年生</option>
                      <option value="3年生">3年生</option>
                      <option value="4年生">4年生</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    スキル
                  </label>
                  <input
                    type="text"
                    name="skills"
                    value={formData.skills || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Python, JavaScript, React"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    自己紹介
                  </label>
                  <textarea
                    name="introduction"
                    value={formData.introduction || ''}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="ソフトウェア開発に興味があります..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    履歴書URL
                  </label>
                  <input
                    type="url"
                    name="resume_url"
                    value={formData.resume_url || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://example.com/resume.pdf"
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
                    <h3 className="font-medium text-gray-900 mb-2">氏名</h3>
                    <p className="text-gray-700">{profile.name || '未設定'}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">大学</h3>
                    <p className="text-gray-700">{profile.university || '未設定'}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">専攻</h3>
                    <p className="text-gray-700">{profile.major || '未設定'}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">学年</h3>
                    <p className="text-gray-700">{profile.grade || '未設定'}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-gray-900 mb-2">スキル</h3>
                  <p className="text-gray-700">{profile.skills || '未設定'}</p>
                </div>

                <div>
                  <h3 className="font-medium text-gray-900 mb-2">自己紹介</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{profile.introduction || '未設定'}</p>
                </div>

                {profile.resume_url && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">履歴書</h3>
                    <a 
                      href={profile.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      履歴書を表示
                    </a>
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
      </main>
    </div>
  );
}