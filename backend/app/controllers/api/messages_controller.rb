class Api::MessagesController < ApplicationController
  before_action :authenticate_user!
  before_action :set_message, only: [:mark_as_read]

  # POST /api/messages
  def create
    @message = build_message
    
    if @message.save
      render_created(message_data(@message), 'Message sent successfully')
    else
      render_error(@message.errors.full_messages)
    end
  end

  # GET /api/messages
  def index
    @messages = fetch_user_messages
    
    # 会話相手でフィルタリング
    if params[:partner_id].present?
      @messages = filter_by_partner(@messages)
    end
    
    # 未読メッセージのみ
    @messages = @messages.unread if params[:unread_only] == 'true'
    
    # ページネーション
    page = params[:page] || 1
    per_page = params[:per_page] || 50
    
    @messages = @messages.recent.limit(per_page.to_i).offset((page.to_i - 1) * per_page.to_i)
    
    render_success(@messages.map { |message| message_data(message) })
  end

  # PUT /api/messages/:id/read
  def mark_as_read
    if can_mark_as_read?(@message)
      @message.mark_as_read!
      render_success(message_data(@message), 'Message marked as read')
    else
      render_forbidden('You can only mark messages sent to you as read')
    end
  end

  private

  def set_message
    @message = Message.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Message not found' }, status: :not_found
  end

  def message_params
    params.require(:message).permit(:content, :company_id, :intern_id)
  end

  def build_message
    if current_user_company?
      current_user.company.messages.build(
        content: message_params[:content],
        intern_id: message_params[:intern_id],
        sender_type: 'company'
      )
    elsif current_user_intern?
      Message.new(
        content: message_params[:content],
        company_id: message_params[:company_id],
        intern: current_user.intern,
        sender_type: 'intern'
      )
    end
  end

  def fetch_user_messages
    if current_user_company?
      Message.where(company: current_user.company)
    elsif current_user_intern?
      Message.where(intern: current_user.intern)
    else
      Message.none
    end
  end

  def filter_by_partner(messages)
    if current_user_company?
      messages.where(intern_id: params[:partner_id])
    elsif current_user_intern?
      messages.where(company_id: params[:partner_id])
    else
      messages
    end
  end

  def can_mark_as_read?(message)
    if current_user_company?
      # 企業は自分宛のメッセージ（インターンから送られた）を既読にできる
      message.company == current_user.company
    elsif current_user_intern?
      # インターンは自分宛のメッセージ（企業から送られた）を既読にできる
      message.intern == current_user.intern
    else
      false
    end
  end

  def message_data(message)
    {
      id: message.id,
      content: message.content,
      read: message.read?,
      read_at: message.read_at,
      created_at: message.created_at,
      sender: sender_data(message),
      recipient: recipient_data(message)
    }
  end

  def sender_data(message)
    # sender_typeフィールドを使用して発送者を判定
    if message.sent_by_company?
      {
        type: 'company',
        id: message.company.id,
        name: message.company.name
      }
    else
      {
        type: 'intern',
        id: message.intern.id,
        name: message.intern.name
      }
    end
  end

  def recipient_data(message)
    # sender_typeフィールドを使用して受信者を判定
    if message.sent_by_company?
      # 企業が送信者の場合、インターンが受信者
      {
        type: 'intern',
        id: message.intern.id,
        name: message.intern.name
      }
    else
      # インターンが送信者の場合、企業が受信者
      {
        type: 'company',
        id: message.company.id,
        name: message.company.name
      }
    end
  end
end