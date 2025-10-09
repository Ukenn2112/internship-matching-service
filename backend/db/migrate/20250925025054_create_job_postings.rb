class CreateJobPostings < ActiveRecord::Migration[8.0]
  def change
    create_table :job_postings do |t|
      t.integer :company_id, null: false
      t.string :title, null: false
      t.text :description
      t.text :requirements
      t.date :deadline

      t.timestamps
    end
    
    add_index :job_postings, :company_id
    add_foreign_key :job_postings, :companies
  end
end
