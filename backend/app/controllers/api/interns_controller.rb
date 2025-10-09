class Api::InternsController < ApplicationController
  before_action :authenticate_user!
  before_action :set_intern, only: [:show, :update]
  before_action :ensure_intern_access, only: [:update]
  before_action :ensure_company_user, only: [:index]

  # GET /api/interns
  def index
    @interns = Intern.includes(:user)
    
    # フィルタリング
    @interns = @interns.by_university(params[:university]) if params[:university].present?
    @interns = @interns.by_major(params[:major]) if params[:major].present?
    @interns = @interns.by_grade(params[:grade]) if params[:grade].present?
    
    # スキルでのフィルタリング（部分マッチ）
    if params[:skills].present?
      @interns = @interns.where("skills LIKE ?", "%#{params[:skills]}%")
    end
    
    # ページネーション（オプション）
    page = params[:page] || 1
    per_page = params[:per_page] || 20
    @interns = @interns.page(page).per(per_page) if defined?(Kaminari)
    
    render_success(@interns.map { |intern| intern_data(intern) })
  end

  # GET /api/interns/:id
  def show
    render_success(intern_data(@intern))
  end

  # PUT /api/interns/:id
  def update
    if @intern.update(intern_params)
      render_success(intern_data(@intern), 'Profile updated successfully')
    else
      render_error(@intern.errors.full_messages)
    end
  end

  private

  def set_intern
    @intern = Intern.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Intern not found' }, status: :not_found
  end

  def intern_params
    params.require(:intern).permit(:name, :university, :major, :grade, :skills, :introduction, :resume_url)
  end

  def ensure_intern_access
    unless current_user.intern? && current_user.intern == @intern
      render_forbidden('You can only update your own profile')
    end
  end

  def ensure_company_user
    unless current_user_company?
      render_forbidden('Only companies can view intern list')
    end
  end

  def intern_data(intern)
    {
      id: intern.id,
      name: intern.name,
      university: intern.university,
      major: intern.major,
      grade: intern.grade,
      skills: intern.skills,
      introduction: intern.introduction,
      resume_url: intern.resume_url,
      profile_completed: intern.full_profile_completed?,
      created_at: intern.created_at
    }
  end
end