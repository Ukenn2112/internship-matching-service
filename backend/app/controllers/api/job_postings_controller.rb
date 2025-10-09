class Api::JobPostingsController < ApplicationController
  before_action :authenticate_user!, except: [:index, :show]
  before_action :ensure_company_user!, only: [:create, :update, :destroy]
  before_action :set_job_posting, only: [:show, :update, :destroy]
  before_action :ensure_job_owner!, only: [:update, :destroy]

  # GET /api/job_postings
  # 全ての求人情報を取得（認証不要、ゲストアクセス可能）
  # company_id パラメータでのフィルタリングをサポート
  def index
    @job_postings = JobPosting.includes(:company)
    
    # company_id パラメータが提供された場合、その企業の求人情報のみを返す
    @job_postings = @job_postings.by_company(params[:company_id]) if params[:company_id].present?
    
    # デフォルトで作成日時の降順で並び替え
    @job_postings = @job_postings.recent
    
    render json: @job_postings.map { |job_posting| format_job_posting(job_posting) }
  end

  # GET /api/job_postings/:id
  # 単一の求人情報詳細を取得
  def show
    render json: format_job_posting_detail(@job_posting)
  end

  # POST /api/job_postings
  # 求人情報の投稿（企業ユーザーのみ）
  def create
    @job_posting = current_user.company.job_postings.build(job_posting_params)

    if @job_posting.save
      render json: {
        message: 'Job posting created successfully',
        job_posting: format_job_posting_detail(@job_posting)
      }, status: :created
    else
      render json: {
        message: 'Failed to create job posting',
        errors: @job_posting.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # PUT /api/job_postings/:id
  # 求人情報の更新（投稿した企業のみ）
  def update
    if @job_posting.update(job_posting_params)
      render json: {
        message: 'Job posting updated successfully',
        job_posting: format_job_posting_detail(@job_posting)
      }
    else
      render json: {
        message: 'Failed to update job posting',
        errors: @job_posting.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # DELETE /api/job_postings/:id
  # 求人情報の削除（投稿した企業のみ）
  def destroy
    if @job_posting.destroy
      render json: { message: 'Job posting deleted successfully' }
    else
      render json: {
        message: 'Failed to delete job posting',
        errors: @job_posting.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  private

  def job_posting_params
    params.require(:job_posting).permit(:title, :description, :requirements, :deadline)
  end

  def set_job_posting
    @job_posting = JobPosting.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { message: 'Job posting not found' }, status: :not_found
  end

  def ensure_company_user!
    return if current_user.user_type == 'company'

    render json: { message: 'Only company users can perform this action' }, status: :forbidden
  end

  def ensure_job_owner!
    return if @job_posting.company_id == current_user.company.id

    render json: { message: 'You can only modify your own job postings' }, status: :forbidden
  end

  def format_job_posting(job_posting)
    {
      id: job_posting.id,
      title: job_posting.title,
      description: job_posting.description,
      requirements: job_posting.requirements,
      deadline: job_posting.deadline,
      company_id: job_posting.company_id,
      company_name: job_posting.company.name,
      company_industry: job_posting.company.industry,
      company_location: job_posting.company.location,
      created_at: job_posting.created_at,
      updated_at: job_posting.updated_at
    }
  end

  def format_job_posting_detail(job_posting)
    {
      id: job_posting.id,
      title: job_posting.title,
      description: job_posting.description,
      requirements: job_posting.requirements,
      deadline: job_posting.deadline,
      company_id: job_posting.company_id,
      company: {
        id: job_posting.company.id,
        name: job_posting.company.name,
        industry: job_posting.company.industry,
        location: job_posting.company.location,
        description: job_posting.company.description,
        website: job_posting.company.website
      },
      created_at: job_posting.created_at,
      updated_at: job_posting.updated_at
    }
  end
end