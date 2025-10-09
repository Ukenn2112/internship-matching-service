class JobPosting < ApplicationRecord
  belongs_to :company
  
  validates :title, presence: true, length: { maximum: 200 }
  validates :description, presence: true, length: { maximum: 5000 }
  validates :requirements, length: { maximum: 3000 }
  validates :deadline, presence: true
  validates :company_id, presence: true
  
  validate :deadline_cannot_be_in_the_past
  
  scope :active, -> { where('deadline >= ?', Date.current) }
  scope :by_company, ->(company_id) { where(company_id: company_id) }
  scope :recent, -> { order(created_at: :desc) }
  
  private
  
  def deadline_cannot_be_in_the_past
    return unless deadline.present? && deadline < Date.current
    
    errors.add(:deadline, 'cannot be in the past')
  end
end