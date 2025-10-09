Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # API routes
  namespace :api do
    # Authentication routes
    namespace :auth do
      post :register
      post :login  
      delete :logout
      get :me
    end

    # Intern routes
    resources :interns, only: [:index, :show, :update]

    # Company routes  
    resources :companies, only: [:show, :update]

    # Job posting routes
    resources :job_postings, only: [:index, :show, :create, :update, :destroy]

    # Message routes
    resources :messages, only: [:index, :create] do
      member do
        put :read, to: 'messages#mark_as_read'
      end
    end
  end

  # Defines the root path route ("/")
  # root "posts#index"
end
