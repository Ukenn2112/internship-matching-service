class Company < ApplicationRecord
  belongs_to :user
  has_many :messages, dependent: :destroy
  has_many :job_postings, dependent: :destroy

  # Validations
  validates :name, presence: true, allow_blank: true
  validates :industry, presence: true, allow_blank: true
  validates :location, presence: true, allow_blank: true

  # Scopes
  scope :by_industry, ->(industry) { where(industry: industry) }
  scope :by_location, ->(location) { where(location: location) }

  # Instance methods
  def full_profile_completed?
    [name, industry, description, location].all?(&:present?)
  end
end
