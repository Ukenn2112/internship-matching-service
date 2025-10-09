class CreateInterns < ActiveRecord::Migration[8.0]
  def change
    create_table :interns do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name
      t.string :university
      t.string :major
      t.string :grade
      t.text :skills
      t.text :introduction
      t.string :resume_url

      t.timestamps
    end
  end
end
