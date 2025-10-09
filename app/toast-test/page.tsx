'use client';

import { useState } from 'react';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../hooks/useToast';
import { useConfirmDialog } from '../hooks/useConfirmDialog';

export default function ToastTest() {
  const { toasts, showSuccess, showError, showWarning, showInfo, removeToast } = useToast();
  const { isOpen, options, showConfirm, handleConfirm, handleCancel } = useConfirmDialog();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Toastコンポーネントテスト</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <button
            onClick={() => showSuccess('成功！操作が完了しました。')}
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            成功メッセージを表示
          </button>
          
          <button
            onClick={() => showError('エラー！操作が失敗しました。もう一度お試しください。')}
            className="bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
          >
            エラーメッセージを表示
          </button>
          
          <button
            onClick={() => showWarning('警告！この操作にご注意ください。')}
            className="bg-yellow-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-yellow-700 transition-colors"
          >
            警告メッセージを表示
          </button>
          
          <button
            onClick={() => showInfo('情報：こちらはお知らせメッセージです。')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            情報メッセージを表示
          </button>
        </div>

        <div className="bg-white rounded-lg p-6 shadow">
          <h2 className="text-xl font-semibold mb-4">長いメッセージテスト</h2>
          <button
            onClick={() => showInfo('こちらは長いメッセージ内容で、Toastコンポーネントが長いテキストをどのように処理するかをテストするためのものです。\n\nこちらには改行テストも含まれています。\n\n• リスト項目1\n• リスト項目2\n• リスト項目3')}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            長いメッセージを表示
          </button>
        </div>

        <div className="mt-8 bg-white rounded-lg p-6 shadow">
          <h2 className="text-xl font-semibold mb-4">複数メッセージテスト</h2>
          <button
            onClick={() => {
              showSuccess('第一番目のメッセージ');
              setTimeout(() => showWarning('第二番目のメッセージ'), 500);
              setTimeout(() => showInfo('第三番目のメッセージ'), 1000);
              setTimeout(() => showError('第四番目のメッセージ'), 1500);
            }}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors"
          >
            連続して複数メッセージを表示
          </button>
        </div>

        <div className="mt-8 bg-white rounded-lg p-6 shadow">
          <h2 className="text-xl font-semibold mb-4">確認ダイアログテスト</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={async () => {
                const confirmed = await showConfirm({
                  title: '削除確認',
                  message: 'このアイテムを削除してもよろしいですか？\n\nこの操作は元に戻すことができません。',
                  confirmText: '削除',
                  cancelText: 'キャンセル',
                  type: 'danger'
                });
                if (confirmed) {
                  showSuccess('アイテムが削除されました');
                } else {
                  showInfo('削除操作がキャンセルされました');
                }
              }}
              className="bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
            >
              危険な操作の確認
            </button>

            <button
              onClick={async () => {
                const confirmed = await showConfirm({
                  title: '应聘确认',
                  message: '「软件开发工程师」的求人に応募しますか？\n\n応募メッセージが企業に送信されます。',
                  confirmText: '応募する',
                  cancelText: 'キャンセル',
                  type: 'info'
                });
                if (confirmed) {
                  showSuccess('応募メッセージを送信しました！');
                } else {
                  showInfo('応募をキャンセルしました');
                }
              }}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              応募確認デモ
            </button>

            <button
              onClick={async () => {
                const confirmed = await showConfirm({
                  title: '设置变更',
                  message: '設定を変更しますか？\n\n変更は即座に反映されます。',
                  confirmText: '変更する',
                  cancelText: 'キャンセル',
                  type: 'warning'
                });
                if (confirmed) {
                  showSuccess('設定が変更されました');
                } else {
                  showInfo('設定変更をキャンセルしました');
                }
              }}
              className="bg-yellow-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-yellow-700 transition-colors"
            >
              警告確認デモ
            </button>
          </div>
        </div>
      </div>

      {/* Toastコンポーネント */}
      <Toast messages={toasts} onRemove={removeToast} />
      
      {/* 確認ダイアログコンポーネント */}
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
    </div>
  );
}