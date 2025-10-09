class Api::CompaniesController < ApplicationController
  before_action :authenticate_user!
  before_action :set_company, only: [:show, :update]
  before_action :ensure_company_access, only: [:update]

  # GET /api/companies/:id
  def show
    render_success(company_data(@company))
  end

  # PUT /api/companies/:id
  def update
    if @company.update(company_params)
      render_success(company_data(@company), 'Profile updated successfully')
    else
      render_error(@company.errors.full_messages)
    end
  end

  private

  def set_company
    @company = Company.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Company not found' }, status: :not_found
  end

  def company_params
    params.require(:company).permit(:name, :industry, :description, :website, :location)
  end

  def ensure_company_access
    unless current_user.company? && current_user.company == @company
      render_forbidden('You can only update your own profile')
    end
  end

  def company_data(company)
    {
      id: company.id,
      name: company.name,
      industry: company.industry,
      description: company.description,
      website: company.website,
      location: company.location,
      profile_completed: company.full_profile_completed?,
      created_at: company.created_at
    }
  end
end