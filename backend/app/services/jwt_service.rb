class JwtService
  SECRET_KEY = Rails.application.credentials.secret_key_base || 'your_secret_key'

  def self.encode(payload, exp = 24.hours.from_now)
    payload[:exp] = exp.to_i
    JWT.encode(payload, SECRET_KEY)
  end

  def self.decode(token)
    decoded = JWT.decode(token, SECRET_KEY)[0]
    HashWithIndifferentAccess.new decoded
  rescue JWT::DecodeError, JWT::ExpiredSignature => e
    Rails.logger.error "JWT decode error: #{e.message}"
    nil
  end

  def self.valid_payload?(payload)
    payload && payload[:user_id] && payload[:exp] && payload[:exp] > Time.current.to_i
  end
end