'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// ユーザー情報の型定義
interface User {
  id: number;
  email: string;
  user_type: 'intern' | 'company';
  profile: {
    id: number;
    name: string | null;
    [key: string]: any;
  };
}

// ヘッダーコンポーネント
export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const router = useRouter();

  // コンポーネントマウント時にユーザー情報を取得
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('ユーザー情報の解析エラー:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  // 未読メッセージ数を取得する関数
  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token || !user) return;

      const response = await fetch('http://localhost:3001/api/messages', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const allMessages = data.data || [];

        // 自分宛ての未読メッセージ数をカウント
        const unreadMessages = allMessages.filter((message: any) => 
          !message.read && 
          message.recipient.type === user?.user_type && 
          message.recipient.id === user?.profile.id
        );

        setUnreadCount(unreadMessages.length);
      }
    } catch (err) {
      console.error('未読メッセージ数取得エラー:', err);
    }
  };

  // ユーザーがログインしている場合、定期的に未読メッセージ数を更新
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (user) {
      // 初回取得
      fetchUnreadCount();
      
      // 5秒ごとに更新
      interval = setInterval(fetchUnreadCount, 5000);
    } else {
      setUnreadCount(0);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [user]);

  // ログアウト処理
  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        // サーバーにログアウトリクエスト送信
        await fetch('http://localhost:3001/api/auth/logout', {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (err) {
      console.error('ログアウトエラー:', err);
    } finally {
      // ローカルストレージをクリア
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      router.push('/');
    }
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="bg-black text-white w-8 h-8 rounded flex items-center justify-center text-sm font-bold">
                庵
              </div>
            </div>
            <div className="ml-3">
              <Link href="/" className="text-lg font-semibold text-gray-900 hover:text-gray-700 transition-colors">
                庵のインターン求人
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {loading ? (
              <div className="text-gray-500 text-sm">読み込み中...</div>
            ) : user ? (
              // ログイン済みの場合
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-700">
                  <Link 
                    href={user.user_type === 'intern' ? `/profile/${user.profile.id}` : `/company-profile/${user.profile.id}`}
                    className="font-medium hover:text-blue-600 transition-colors cursor-pointer"
                  >
                    {user.profile.name || user.email}
                  </Link>
                  <span className="ml-2 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                    {user.user_type === 'intern' ? 'インターン生' : '企業'}
                  </span>
                </div>
                
                {/* 企業ユーザー専用機能 */}
                {user.user_type === 'company' && (
                  <Link 
                    href="/create-job"
                    className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-2 text-sm font-medium flex items-center space-x-2 rounded-lg transition-colors shadow-sm"
                    title="新しい求人を投稿"
                  >
                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                    </svg>
                    <span>求人を投稿</span>
                  </Link>
                )}
                
                <Link 
                  href="/messages"
                  className="text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium flex items-center space-x-1 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors relative"
                >
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
                  </svg>
                  <span>メッセージ</span>
                  {unreadCount > 0 && (
                    <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold shadow-sm">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </div>
                  )}
                </Link>
                <button 
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  ログアウト
                </button>
              </div>
            ) : (
              // 未ログインの場合
              <>
                <Link 
                  href="/login"
                  className="text-gray-700 hover:text-gray-900 px-3 py-2 text-sm font-medium"
                >
                  ログイン
                </Link>
                <Link 
                  href="/register"
                  className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                >
                  会員登録
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}