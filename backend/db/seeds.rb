# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).

# Create sample users
puts "Creating sample users..."

# インターン生ユーザー
intern_user = User.find_or_create_by!(email: 'intern@example.com') do |user|
  user.password = 'password123'
  user.user_type = 'intern'
end

# インターン生プロフィールの更新
if intern_user.intern
  intern_user.intern.update!(
    name: '田中太郎',
    university: '東京大学',
    major: '情報工学',
    grade: '3年生',
    skills: 'Python, JavaScript, React, Node.js, SQL',
    introduction: 'ソフトウェア開発に興味があり、特にWebアプリケーション開発を学んでいます。チームワークを大切にし、新しい技術に挑戦することが好きです。'
  )
end

# 企業ユーザー
company_user = User.find_or_create_by!(email: 'company@example.com') do |user|
  user.password = 'password123'
  user.user_type = 'company'
end

# 企業プロフィールの更新
if company_user.company
  company_user.company.update!(
    name: 'テック株式会社',
    industry: 'IT・ソフトウェア',
    description: '最新技術を活用したWebサービスの開発・運営を行っています。インターン生にも実務経験を通じて成長できる環境を提供しています。',
    website: 'https://tech-company.example.com',
    location: '東京都渋谷区'
  )
end

# 別のインターン生
intern_user2 = User.find_or_create_by!(email: 'intern2@example.com') do |user|
  user.password = 'password123'
  user.user_type = 'intern'
end

if intern_user2.intern
  intern_user2.intern.update!(
    name: '佐藤花子',
    university: '早稲田大学',
    major: 'データサイエンス',
    grade: '修士1年',
    skills: 'Python, R, Machine Learning, SQL, Tableau',
    introduction: 'データ分析とAIに興味があります。統計学を活用したビジネス課題の解決に取り組みたいです。'
  )
end

# サンプルメッセージ
if intern_user.intern && company_user.company
  Message.find_or_create_by!(
    company: company_user.company,
    intern: intern_user.intern,
    content: 'はじめまして。貴社のインターンシップに興味があります。詳細について教えていただけますでしょうか。'
  )
  
  Message.find_or_create_by!(
    company: company_user.company,
    intern: intern_user.intern,
    content: 'ありがとうございます。来週、オンライン面談をさせていただければと思います。ご都合はいかがでしょうか？'
  )
end

# サンプル求人情報
puts "Creating sample job postings..."

if company_user.company
  JobPosting.find_or_create_by!(
    company: company_user.company,
    title: 'Webアプリケーション開発インターン'
  ) do |job_posting|
    job_posting.description = 'React.jsとRuby on Railsを使用したWebアプリケーションの開発業務に携わっていただきます。実際のプロダクト開発を通じて、フルスタック開発のスキルを身に付けることができます。'
    job_posting.requirements = '・プログラミングの基礎知識がある方\n・HTML, CSS, JavaScriptの基本的な理解\n・チームでの開発に興味がある方\n・週3日以上参加可能な方'
    job_posting.deadline = Date.current + 1.month
  end

  JobPosting.find_or_create_by!(
    company: company_user.company,
    title: 'データ分析インターン'
  ) do |job_posting|
    job_posting.description = 'Pythonを使用したデータ分析業務に従事していただきます。機械学習モデルの構築や、ビジネスインサイトの抽出など、実務レベルのデータサイエンス業務を体験できます。'
    job_posting.requirements = '・Pythonの基本的なスキル\n・統計学の基礎知識\n・SQL の使用経験（優遇）\n・データ分析に強い興味がある方'
    job_posting.deadline = Date.current + 6.weeks
  end

  JobPosting.find_or_create_by!(
    company: company_user.company,
    title: 'UI/UXデザインインターン'
  ) do |job_posting|
    job_posting.description = 'Webサービスのユーザーインターフェース設計・改善業務に携わっていただきます。ユーザビリティテストの実施や、デザインツールを使用したプロトタイプ作成などを行います。'
    job_posting.requirements = '・デザインに対する強い関心\n・Figma、Sketch等のデザインツール使用経験（優遇）\n・ユーザー視点での思考ができる方\n・週2日以上参加可能な方'
    job_posting.deadline = Date.current + 2.months
  end
end

puts "Sample data created successfully!"
puts "Intern user: intern@example.com (password: password123)"
puts "Company user: company@example.com (password: password123)"
puts "Created #{JobPosting.count} sample job postings"
