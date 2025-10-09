'use client';

import { useEffect, useState, useRef, Fragment } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';

// メッセージの型定義
interface Message {
  id: number;
  content: string;
  read: boolean;
  read_at: string | null;
  created_at: string;
  sender: {
    type: 'company' | 'intern';
    id: number;
    name: string;
  };
  recipient: {
    type: 'company' | 'intern';
    id: number;
    name: string;
  };
}

// 会話相手の型定義
interface ChatPartner {
  id: number;
  name: string;
  type: 'company' | 'intern';
  lastMessage?: Message;
  unreadCount: number;
}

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

export default function MessagesPage() {
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatPartners, setChatPartners] = useState<ChatPartner[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<ChatPartner | null>(null);
  const [messageContent, setMessageContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  
  // メッセージリストの参照
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ユーザー情報を取得
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/login');
      return;
    }

    try {
      const userData = JSON.parse(storedUser);
      setUser(userData);
    } catch (err) {
      console.error('ユーザー情報の解析エラー:', err);
      router.push('/login');
      return;
    }
  }, [router]);

  // メッセージ履歴を取得
  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('http://localhost:3001/api/messages', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('メッセージの取得に失敗しました');
      }

      const data = await response.json();
      const allMessages = data.data || [];
      
      // 会話相手ごとにメッセージをグループ化
      const partnersMap = new Map<string, ChatPartner>();
      
      allMessages.forEach((message: Message) => {
        let partner: ChatPartner;
        // APIから返されるsender/recipient情報を使用して送信者を判断
        const isFromMe = message.sender.type === user?.user_type && message.sender.id === user?.profile.id;
        
        if (isFromMe) {
          // 自分が送信者の場合、受信者を相手とする
          partner = {
            id: message.recipient.id,
            name: message.recipient.name,
            type: message.recipient.type,
            unreadCount: 0
          };
        } else {
          // 自分が受信者の場合、送信者を相手とする
          partner = {
            id: message.sender.id,
            name: message.sender.name,
            type: message.sender.type,
            unreadCount: message.read ? 0 : 1
          };
        }

        const key = `${partner.type}-${partner.id}`;
        const existingPartner = partnersMap.get(key);
        
        if (existingPartner) {
          if (!message.read && !isFromMe) {
            existingPartner.unreadCount += 1;
          }
          // より新しいメッセージで最終メッセージを更新
          if (!existingPartner.lastMessage || new Date(message.created_at) > new Date(existingPartner.lastMessage.created_at)) {
            existingPartner.lastMessage = message;
          }
        } else {
          partnersMap.set(key, {
            ...partner,
            lastMessage: message,
            unreadCount: (!message.read && !isFromMe) ? 1 : 0
          });
        }
      });

      const partners = Array.from(partnersMap.values()).sort((a, b) => {
        const aTime = a.lastMessage ? new Date(a.lastMessage.created_at).getTime() : 0;
        const bTime = b.lastMessage ? new Date(b.lastMessage.created_at).getTime() : 0;
        return bTime - aTime;
      });

      setChatPartners(partners);
      setMessages(allMessages);

    } catch (err) {
      console.error('メッセージ取得エラー:', err);
      setError(err instanceof Error ? err.message : 'メッセージの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  // 特定の相手とのメッセージを取得
  const fetchPartnerMessages = async (partner: ChatPartner) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`http://localhost:3001/api/messages?partner_id=${partner.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('メッセージの取得に失敗しました');
      }

      const data = await response.json();
      const partnerMessages = data.data || [];
      
      // メッセージを時間順（古い→新しい）でソート
      const sortedMessages = partnerMessages.sort((a: Message, b: Message) => {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      });
      
      setMessages(sortedMessages);

      // 未読メッセージを既読にする（自分宛ての未読メッセージのみ）
      const unreadMessages = partnerMessages.filter((msg: Message) => 
        !msg.read && 
        msg.recipient.type === user?.user_type && 
        msg.recipient.id === user?.profile.id
      );

      if (unreadMessages.length > 0) {
        // 批量标记已读时，跳过单个消息的计数更新
        for (const message of unreadMessages) {
          await markAsRead(message.id, true); // 传入true跳过单个更新
        }

        // 所有未读消息标记为已读后，将该聊天伙伴的未读计数清零
        if (selectedPartner) {
          setChatPartners(prevPartners => 
            prevPartners.map(partner => {
              if (partner.type === selectedPartner.type && partner.id === selectedPartner.id) {
                return {
                  ...partner,
                  unreadCount: 0 // 直接清零角标
                };
              }
              return partner;
            })
          );
        }
      }

    } catch (err) {
      console.error('パートナーメッセージ取得エラー:', err);
      setError(err instanceof Error ? err.message : 'メッセージの取得に失敗しました');
    }
  };

  // メッセージを既読にする
  const markAsRead = async (messageId: number, skipCountUpdate: boolean = false) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`http://localhost:3001/api/messages/${messageId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // 既読マーク成功後、該当するメッセージの状態を更新
        setMessages(prevMessages => 
          prevMessages.map(msg => 
            msg.id === messageId ? { ...msg, read: true, read_at: new Date().toISOString() } : msg
          )
        );

        // 只有在非批量处理时才更新单个消息的未读计数
        if (!skipCountUpdate && selectedPartner) {
          setChatPartners(prevPartners => 
            prevPartners.map(partner => {
              if (partner.type === selectedPartner.type && partner.id === selectedPartner.id) {
                return {
                  ...partner,
                  unreadCount: Math.max(0, partner.unreadCount - 1) // 确保不会变成负数
                };
              }
              return partner;
            })
          );
        }
      }
    } catch (err) {
      console.error('既読マークエラー:', err);
    }
  };

  // メッセージを送信
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageContent.trim() || !selectedPartner || !user) return;

    setSending(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const requestBody = {
        message: {
          content: messageContent.trim(),
          ...(selectedPartner.type === 'intern' 
            ? { intern_id: selectedPartner.id }
            : { company_id: selectedPartner.id }
          )
        }
      };

      const response = await fetch('http://localhost:3001/api/messages', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error('メッセージの送信に失敗しました');
      }

      setMessageContent('');
      // メッセージ一覧を再取得
      await fetchPartnerMessages(selectedPartner);

    } catch (err) {
      console.error('メッセージ送信エラー:', err);
      setError(err instanceof Error ? err.message : 'メッセージの送信に失敗しました');
    } finally {
      setSending(false);
    }
  };

  // 初期データ取得
  useEffect(() => {
    if (user) {
      fetchMessages();
    }
  }, [user]);

  // 相手を選択
  const selectPartner = (partner: ChatPartner) => {
    setSelectedPartner(partner);
    
    // 立即清除该伙伴的未读角标，提供即时视觉反馈
    if (partner.unreadCount > 0) {
      setChatPartners(prevPartners => 
        prevPartners.map(p => {
          if (p.type === partner.type && p.id === partner.id) {
            return {
              ...p,
              unreadCount: 0 // 立即清零角标
            };
          }
          return p;
        })
      );
    }
    
    fetchPartnerMessages(partner);
  };

  // メッセージが更新された時に最下部にスクロール
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // メッセージリストが更新された時に自動スクロール
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 2秒ごとにメッセージを自動更新（選択中の相手の詳細メッセージ + 全体のメッセージリスト）
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (selectedPartner && user) {
      interval = setInterval(async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) return;

          // 1. 选中伙伴的详细消息更新
          const partnerResponse = await fetch(`http://localhost:3001/api/messages?partner_id=${selectedPartner.id}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          if (partnerResponse.ok) {
            const partnerData = await partnerResponse.json();
            const partnerMessages = partnerData.data || [];
            
            // メッセージを時間順（古い→新しい）でソート
            const sortedMessages = partnerMessages.sort((a: Message, b: Message) => {
              return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
            });
            
            // 新しいメッセージのみ更新（自動スクロールは行わない）
            setMessages(sortedMessages);

            // 未読メッセージを既読にする（自分宛ての未読メッセージのみ）
            const unreadMessages = partnerMessages.filter((msg: Message) => 
              !msg.read && 
              msg.recipient.type === user?.user_type && 
              msg.recipient.id === user?.profile.id
            );

            if (unreadMessages.length > 0) {
              // 批量标记已读时，跳过单个消息的计数更新
              for (const message of unreadMessages) {
                await markAsRead(message.id, true); // 传入true跳过单个更新
              }
            }
          }

          // 2. 全体メッセージリストの更新（最后一条消息预览和未读计数同步）
          const allMessagesResponse = await fetch('http://localhost:3001/api/messages', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          if (allMessagesResponse.ok) {
            const allData = await allMessagesResponse.json();
            const allMessages = allData.data || [];

            // 会话相手ごとにメッセージをグループ化
            const partnersMap = new Map<string, ChatPartner>();
            
            allMessages.forEach((message: Message) => {
              let partner: ChatPartner;
              // APIから返されるsender/recipient情報を使用して送信者を判断
              const isFromMe = message.sender.type === user?.user_type && message.sender.id === user?.profile.id;
              
              if (isFromMe) {
                // 自分が送信者の場合、受信者を相手とする
                partner = {
                  id: message.recipient.id,
                  name: message.recipient.name,
                  type: message.recipient.type,
                  unreadCount: 0
                };
              } else {
                // 自分が受信者の場合、送信者を相手とする
                partner = {
                  id: message.sender.id,
                  name: message.sender.name,
                  type: message.sender.type,
                  unreadCount: message.read ? 0 : 1
                };
              }

              const key = `${partner.type}-${partner.id}`;
              const existingPartner = partnersMap.get(key);
              
              if (existingPartner) {
                if (!message.read && !isFromMe) {
                  existingPartner.unreadCount += 1;
                }
                // より新しいメッセージで最終メッセージを更新
                if (!existingPartner.lastMessage || new Date(message.created_at) > new Date(existingPartner.lastMessage.created_at)) {
                  existingPartner.lastMessage = message;
                }
              } else {
                partnersMap.set(key, {
                  ...partner,
                  lastMessage: message,
                  unreadCount: (!message.read && !isFromMe) ? 1 : 0
                });
              }
            });

            const partners = Array.from(partnersMap.values()).sort((a, b) => {
              const aTime = a.lastMessage ? new Date(a.lastMessage.created_at).getTime() : 0;
              const bTime = b.lastMessage ? new Date(b.lastMessage.created_at).getTime() : 0;
              return bTime - aTime;
            });

            // 如果当前选中的伙伴存在未读消息，需要将其清零（因为正在查看）
            const updatedPartners = partners.map(partner => {
              if (selectedPartner && partner.type === selectedPartner.type && partner.id === selectedPartner.id) {
                return {
                  ...partner,
                  unreadCount: 0 // 当前查看的对话未读计数为0
                };
              }
              return partner;
            });

            setChatPartners(updatedPartners);
          }
        } catch (err) {
          console.error('自動更新エラー:', err);
        }
      }, 2000); // 2秒间隔
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [selectedPartner, user]); // selectedPartner或user变化时重新设置定时器

  // 全局消息刷新：即使没有选中聊天伙伴也要检查新消息
  useEffect(() => {
    let globalInterval: NodeJS.Timeout;
    
    if (user && !selectedPartner) { // 只有在没有选中聊天伙伴时才运行全局刷新
      globalInterval = setInterval(async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) return;

          // 获取所有消息来更新消息列表和未读角标
          const response = await fetch('http://localhost:3001/api/messages', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          if (response.ok) {
            const data = await response.json();
            const allMessages = data.data || [];

            // 会话相手ごとにメッセージをグループ化
            const partnersMap = new Map<string, ChatPartner>();
            
            allMessages.forEach((message: Message) => {
              let partner: ChatPartner;
              // APIから返されるsender/recipient情報を使用して送信者を判断
              const isFromMe = message.sender.type === user?.user_type && message.sender.id === user?.profile.id;
              
              if (isFromMe) {
                // 自分が送信者の場合、受信者を相手とする
                partner = {
                  id: message.recipient.id,
                  name: message.recipient.name,
                  type: message.recipient.type,
                  unreadCount: 0
                };
              } else {
                // 自分が受信者の場合、送信者を相手とする
                partner = {
                  id: message.sender.id,
                  name: message.sender.name,
                  type: message.sender.type,
                  unreadCount: message.read ? 0 : 1
                };
              }

              const key = `${partner.type}-${partner.id}`;
              const existingPartner = partnersMap.get(key);
              
              if (existingPartner) {
                if (!message.read && !isFromMe) {
                  existingPartner.unreadCount += 1;
                }
                // より新しいメッセージで最終メッセージを更新
                if (!existingPartner.lastMessage || new Date(message.created_at) > new Date(existingPartner.lastMessage.created_at)) {
                  existingPartner.lastMessage = message;
                }
              } else {
                partnersMap.set(key, {
                  ...partner,
                  lastMessage: message,
                  unreadCount: (!message.read && !isFromMe) ? 1 : 0
                });
              }
            });

            const partners = Array.from(partnersMap.values()).sort((a, b) => {
              const aTime = a.lastMessage ? new Date(a.lastMessage.created_at).getTime() : 0;
              const bTime = b.lastMessage ? new Date(b.lastMessage.created_at).getTime() : 0;
              return bTime - aTime;
            });

            setChatPartners(partners);
            setMessages(allMessages);
          }
        } catch (err) {
          console.error('全局消息更新エラー:', err);
        }
      }, 2000); // 2秒间隔
    }

    return () => {
      if (globalInterval) {
        clearInterval(globalInterval);
      }
    };
  }, [user, selectedPartner]); // user或selectedPartner变化时重新设置定时器

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-500">読み込み中...</div>
          </div>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-red-500 mb-4">ログインが必要です</div>
            <button 
              onClick={() => router.push('/login')}
              className="bg-black text-white px-4 py-2 rounded text-sm hover:bg-gray-800 transition-colors"
            >
              ログインページへ
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* パンくずナビ */}
        <nav className="mb-6">
          <button 
            onClick={() => router.push('/')}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
          >
            <svg width="16" height="16" className="mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            ホームに戻る
          </button>
        </nav>

        {/* エラーメッセージ */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="flex" style={{ height: 'calc(100vh - 200px)', minHeight: '500px' }}>
            {/* 左側：会話一覧 */}
            <div className="w-1/3 border-r border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <svg width="20" height="20" className="mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
                  </svg>
                  メッセージ
                </h2>
              </div>
              <div className="overflow-y-auto" style={{ height: 'calc(100% - 80px)' }}>
                {chatPartners.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">
                    メッセージがありません
                  </div>
                ) : (
                  chatPartners.map((partner) => (
                    <div
                      key={`${partner.type}-${partner.id}`}
                      onClick={() => selectPartner(partner)}
                      className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedPartner?.id === partner.id && selectedPartner?.type === partner.type
                          ? 'bg-blue-50 border-blue-200'
                          : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold mr-3 ${
                            partner.type === 'intern' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                          }`}>
                            {partner.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900 text-left">
                              {partner.name}
                            </div>
                          </div>
                        </div>
                        {partner.unreadCount > 0 && (
                          <div className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                            {partner.unreadCount}
                          </div>
                        )}
                      </div>
                      {partner.lastMessage && (
                        <div className="mt-2 text-sm text-gray-600 truncate">
                          {(() => {
                            // 判断最后一条消息是自己发送的还是对方发送的
                            const isFromMe = partner.lastMessage!.sender.type === user?.user_type && 
                                           partner.lastMessage!.sender.id === user?.profile.id;
                            const prefix = isFromMe ? '私：' : '相手：';
                            return `${prefix}${partner.lastMessage.content}`;
                          })()}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 右側：チャット画面 */}
            <div className="flex-1 flex flex-col">
              {selectedPartner ? (
                <>
                  {/* チャットヘッダー */}
                  <div className="p-4 border-b border-gray-100 bg-white shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold mr-3 shadow-sm ${
                          selectedPartner.type === 'intern' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                        }`}>
                          {selectedPartner.name.charAt(0)}
                        </div>
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => {
                              router.push(selectedPartner.type === 'intern' ? `/profile/${selectedPartner.id}` : `/company-profile/${selectedPartner.id}`);
                            }}
                            className="font-semibold text-gray-900 hover:text-emerald-600 transition-colors text-left text-lg"
                          >
                            {selectedPartner.name}
                          </button>
                          <div className={`text-xs px-2 py-1 rounded-full ${
                            selectedPartner.type === 'intern' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'
                          }`}>
                            {selectedPartner.type === 'intern' ? 'インターン生' : '企業'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* メッセージリスト */}
                  <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                    {messages.map((message, index) => {
                      // sender（発信者）が自分の場合は自分が送信したメッセージ（右側）
                      // sender（発信者）が相手の場合は相手から受信したメッセージ（左側）
                      const isFromMe = message.sender.type === user.user_type && message.sender.id === user.profile.id;
                      
                      // 日期分割线逻辑
                      const currentDate = new Date(message.created_at).toDateString();
                      const previousDate = index > 0 ? new Date(messages[index - 1].created_at).toDateString() : null;
                      const showDateSeparator = currentDate !== previousDate;
                      
                      return (
                        <Fragment key={message.id}>
                          {/* 日期分割线 */}
                          {showDateSeparator && (
                            <div className="flex items-center justify-center my-6">
                              <div className="flex-grow border-t border-gray-200"></div>
                              <div className="px-4 py-2 bg-white text-xs text-gray-500 rounded-full shadow-sm border border-gray-100">
                                {new Date(message.created_at).toLocaleDateString('ja-JP', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  weekday: 'short'
                                })}
                              </div>
                              <div className="flex-grow border-t border-gray-200"></div>
                            </div>
                          )}
                          
                          {/* メッセージ */}
                          <div className={`flex items-end space-x-2 mb-4 ${isFromMe ? 'flex-row-reverse space-x-reverse' : ''}`}>
                            {/* アバター */}
                            {!isFromMe && (
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                                selectedPartner?.type === 'intern' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                              }`}>
                                {selectedPartner?.name.charAt(0) || 'U'}
                              </div>
                            )}
                            
                            {/* メッセージバブル */}
                            <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-sm ${
                              isFromMe
                                ? 'bg-emerald-500 text-white rounded-br-md'
                                : 'bg-white text-gray-900 border border-gray-100 rounded-bl-md'
                            }`}>
                              <div className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</div>
                            </div>
                            
                            {/* 時刻表示 */}
                            <div className={`text-xs text-gray-400 px-1 ${isFromMe ? 'text-right' : 'text-left'}`}>
                              {new Date(message.created_at).toLocaleTimeString('ja-JP', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                              {/* メッセージ状態表示 */}
                              <div className="text-xs opacity-60 mt-1">
                                {isFromMe ? (message.read ? '既読' : '送信') : (message.read ? '既読' : '受信')}
                              </div>
                            </div>
                          </div>
                        </Fragment>
                      );
                    })}
                    {/* 自動スクロール用の要素 */}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* メッセージ入力 */}
                  <form onSubmit={sendMessage} className="p-4 border-t border-gray-100 bg-gray-50">
                    <div className="flex items-end space-x-3">
                      <div className="flex-1 bg-white rounded-2xl border border-gray-200 shadow-sm">
                        <input
                          type="text"
                          value={messageContent}
                          onChange={(e) => setMessageContent(e.target.value)}
                          placeholder="メッセージを入力..."
                          className="w-full px-4 py-3 bg-transparent rounded-2xl focus:outline-none focus:ring-0 text-sm"
                          disabled={sending}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={sending || !messageContent.trim()}
                        className="bg-emerald-500 text-white p-3 rounded-full hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                      >
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                        </svg>
                        <span className="sr-only">{sending ? '送信中...' : '送信'}</span>
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  会話を開始するには、左側から相手を選択してください
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}