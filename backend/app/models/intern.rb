class Intern < ApplicationRecord
  belongs_to :user
  has_many :messages, dependent: :destroy

  # Validations
  validates :name, presence: true, allow_blank: true
  validates :university, presence: true, allow_blank: true  
  validates :major, presence: true, allow_blank: true
  validates :grade, presence: true, allow_blank: true, inclusion: { in: %w[1年生 2年生 3年生 4年生 修士1年 修士2年 博士], allow_blank: true }

  # Scopes
  scope :by_university, ->(university) { where(university: university) }
  scope :by_major, ->(major) { where(major: major) }
  scope :by_grade, ->(grade) { where(grade: grade) }

  # Instance methods
  def full_profile_completed?
    [name, university, major, grade, skills, introduction].all?(&:present?)
  end
end
