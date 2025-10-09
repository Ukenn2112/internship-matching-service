class User < ApplicationRecord
  has_secure_password

  # Associations
  has_one :intern, dependent: :destroy
  has_one :company, dependent: :destroy

  # Validations
  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :user_type, presence: true, inclusion: { in: %w[intern company] }

  # Callbacks
  after_create :create_profile

  # Instance methods
  def intern?
    user_type == 'intern'
  end

  def company?
    user_type == 'company'
  end

  def profile
    intern? ? intern : company
  end

  private

  def create_profile
    if intern?
      create_intern!
    elsif company?
      create_company!
    end
  end
end
