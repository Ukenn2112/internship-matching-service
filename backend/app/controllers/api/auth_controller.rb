class Api::AuthController < ApplicationController
  before_action :authenticate_user!, only: [:logout, :me]

  # POST /api/auth/register
  def register
    @user = User.new(user_params)
    
    if @user.save
      token = JwtService.encode(user_id: @user.id)
      render_created(
        {
          token: token,
          user: user_data(@user)
        },
        'User registered successfully'
      )
    else
      render_error(@user.errors.full_messages)
    end
  end

  # POST /api/auth/login
  def login
    @user = User.find_by(email: params[:email])
    
    if @user&.authenticate(params[:password])
      token = JwtService.encode(user_id: @user.id)
      render_success(
        {
          token: token,
          user: user_data(@user)
        },
        'Logged in successfully'
      )
    else
      render_unauthorized('Invalid email or password')
    end
  end

  # DELETE /api/auth/logout
  def logout
    # JWT tokens are stateless, so we just return success
    # In a production environment, you might want to maintain a blacklist of tokens
    render_success(nil, 'Logged out successfully')
  end

  # GET /api/auth/me
  # 現在ログインしているユーザーの情報を取得
  def me
    render_success(user_data(current_user), 'User information retrieved successfully')
  end

  private

  def user_params
    params.require(:user).permit(:email, :password, :user_type)
  end

  def user_data(user)
    {
      id: user.id,
      email: user.email,
      user_type: user.user_type,
      profile: user.profile&.as_json(except: [:created_at, :updated_at])
    }
  end
end