class Message < ApplicationRecord
  belongs_to :company
  belongs_to :intern

  # Validations
  validates :content, presence: true
  validates :sender_type, presence: true, inclusion: { in: %w[company intern] }

  # Scopes
  scope :unread, -> { where(read_at: nil) }
  scope :read, -> { where.not(read_at: nil) }
  scope :between_users, ->(company_id, intern_id) { where(company_id: company_id, intern_id: intern_id) }
  scope :recent, -> { order(created_at: :desc) }
  scope :sent_by_company, -> { where(sender_type: 'company') }
  scope :sent_by_intern, -> { where(sender_type: 'intern') }

  # Instance methods
  def read?
    read_at.present?
  end

  def unread?
    !read?
  end

  def mark_as_read!
    update!(read_at: Time.current) if unread?
  end

  def conversation_partner_for(user)
    if user.intern?
      company
    elsif user.company?
      intern
    end
  end

  # 発送者かどうかを判定
  def sent_by_company?
    sender_type == 'company'
  end

  def sent_by_intern?
    sender_type == 'intern'
  end

  # 発送者の情報を取得
  def sender
    if sent_by_company?
      company
    else
      intern
    end
  end

  # 受信者の情報を取得
  def recipient
    if sent_by_company?
      intern
    else
      company
    end
  end
end
