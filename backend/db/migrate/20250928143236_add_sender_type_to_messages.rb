class AddSenderTypeToMessages < ActiveRecord::Migration[8.0]
  def change
    add_column :messages, :sender_type, :string, null: false, default: 'company'
    add_index :messages, :sender_type
    
    # 既存のメッセージのsender_typeを設定（後で手動で修正する必要がある場合）
    # デフォルトでは'company'に設定されるが、実際のデータに基づいて調整が必要
  end
end
