# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2025_09_28_143236) do
  create_table "companies", force: :cascade do |t|
    t.integer "user_id", null: false
    t.string "name"
    t.string "industry"
    t.text "description"
    t.string "website"
    t.string "location"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_companies_on_user_id"
  end

  create_table "interns", force: :cascade do |t|
    t.integer "user_id", null: false
    t.string "name"
    t.string "university"
    t.string "major"
    t.string "grade"
    t.text "skills"
    t.text "introduction"
    t.string "resume_url"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_interns_on_user_id"
  end

  create_table "job_postings", force: :cascade do |t|
    t.integer "company_id", null: false
    t.string "title", null: false
    t.text "description"
    t.text "requirements"
    t.date "deadline"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["company_id"], name: "index_job_postings_on_company_id"
  end

  create_table "messages", force: :cascade do |t|
    t.integer "company_id", null: false
    t.integer "intern_id", null: false
    t.text "content"
    t.datetime "read_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "sender_type", default: "company", null: false
    t.index ["company_id"], name: "index_messages_on_company_id"
    t.index ["intern_id"], name: "index_messages_on_intern_id"
    t.index ["sender_type"], name: "index_messages_on_sender_type"
  end

  create_table "users", force: :cascade do |t|
    t.string "email"
    t.string "password_digest"
    t.string "user_type"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  add_foreign_key "companies", "users"
  add_foreign_key "interns", "users"
  add_foreign_key "job_postings", "companies"
  add_foreign_key "messages", "companies"
  add_foreign_key "messages", "interns"
end
