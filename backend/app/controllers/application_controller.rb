class ApplicationController < ActionController::API
  before_action :authenticate_request, except: []
  
  private

  def authenticate_request
    @decoded_auth_token = decode_authentication_token
    @current_user = User.find(@decoded_auth_token[:user_id]) if @decoded_auth_token
  rescue ActiveRecord::RecordNotFound
    render_unauthorized('Invalid token')
  end

  def decode_authentication_token
    auth_header = request.headers['Authorization']
    return nil unless auth_header
    
    token = auth_header.split(' ').last
    decoded_token = JwtService.decode(token)
    
    return nil unless JwtService.valid_payload?(decoded_token)
    
    decoded_token
  end

  def current_user
    @current_user
  end

  def current_user_intern?
    current_user&.intern?
  end

  def current_user_company?
    current_user&.company?
  end

  def render_unauthorized(message = 'Unauthorized')
    render json: { error: message }, status: :unauthorized
    nil
  end

  def render_forbidden(message = 'Forbidden')
    render json: { error: message }, status: :forbidden
  end

  def render_success(data, message = 'Success')
    render json: { message: message, data: data }, status: :ok
  end

  def authenticate_user!
    authenticate_request
    render_unauthorized('Missing or invalid token') unless @current_user
  end

  def render_created(data, message = 'Created successfully')
    render json: { message: message, data: data }, status: :created
  end

  def render_error(errors, status = :unprocessable_entity)
    render json: { errors: errors }, status: status
  end
end
