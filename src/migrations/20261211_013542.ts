import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('th', 'en');
  CREATE TYPE "public"."enum_users_permissions" AS ENUM('site_settings', 'about', 'executives', 'divisions', 'labs', 'procurement', 'approval', 'projects', 'calendar', 'users', 'audit');
  CREATE TYPE "public"."enum_users_role" AS ENUM('super_admin', 'admin', 'approver', 'staff');
  CREATE TYPE "public"."enum_lab_articles_sub_page_category" AS ENUM('infectious', 'health', 'narcotics', 'environment', 'manual');
  CREATE TYPE "public"."enum_procurements_category" AS ENUM('plan', 'tor', 'invitation', 'median_price', 'winner', 'contract', 'newsletter');
  CREATE TYPE "public"."enum_procurements_status" AS ENUM('draft', 'pending_review', 'published');
  CREATE TYPE "public"."enum_executives_record_type" AS ENUM('current', 'directory');
  CREATE TYPE "public"."enum_divisions_slug" AS ENUM('admin', 'research', 'analysis', 'others');
  CREATE TYPE "public"."enum_projects_and_reports_item_type" AS ENUM('project', 'annual_report', 'news');
  CREATE TYPE "public"."enum_calendar_events_event_type" AS ENUM('cms_event', 'public_holiday');
  CREATE TYPE "public"."enum_site_settings_splash_modal_occasion_theme" AS ENUM('royal_gold', 'mourning', 'afrims_green');
  CREATE TYPE "public"."enum_site_settings_splash_modal_display_frequency" AS ENUM('once_per_session', 'always');
  CREATE TABLE "users_permissions" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_users_permissions",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"full_name" varchar NOT NULL,
  	"role" "enum_users_role" DEFAULT 'staff' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "lab_articles_fee_rates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "lab_articles_fee_rates_locales" (
  	"test_item" varchar NOT NULL,
  	"price" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "lab_articles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"sub_page_category" "enum_lab_articles_sub_page_category" NOT NULL,
  	"media_attachment_uploaded_media_id" integer,
  	"media_attachment_external_video_url" varchar,
  	"pdf_document_id" integer,
  	"rendered_pdf_page_urls" jsonb,
  	"external_link" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "lab_articles_locales" (
  	"title" varchar NOT NULL,
  	"department" varchar,
  	"summary" varchar,
  	"details_text" varchar,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "procurements" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"category" "enum_procurements_category" NOT NULL,
  	"fiscal_year" varchar DEFAULT '2569' NOT NULL,
  	"budget_amount" varchar,
  	"published_date" timestamp(3) with time zone NOT NULL,
  	"status" "enum_procurements_status" DEFAULT 'published',
  	"pdf_file_id" integer,
  	"external_url" varchar,
  	"rendered_pdf_page_urls" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "procurements_locales" (
  	"title" varchar NOT NULL,
  	"procurement_method" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "executives" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"record_type" "enum_executives_record_type" DEFAULT 'current' NOT NULL,
  	"order_number" numeric DEFAULT 1 NOT NULL,
  	"media_attachment_uploaded_media_id" integer,
  	"media_attachment_external_video_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "executives_locales" (
  	"full_name" varchar NOT NULL,
  	"position" varchar NOT NULL,
  	"term_period" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "divisions_sub_units" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"external_url" varchar
  );
  
  CREATE TABLE "divisions_sub_units_locales" (
  	"unit_name" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "divisions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" "enum_divisions_slug" NOT NULL,
  	"media_attachment_uploaded_media_id" integer,
  	"media_attachment_external_video_url" varchar,
  	"pdf_document_id" integer,
  	"rendered_pdf_page_urls" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "divisions_locales" (
  	"title" varchar NOT NULL,
  	"summary" varchar,
  	"overview" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "projects_and_reports" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"item_type" "enum_projects_and_reports_item_type" DEFAULT 'project' NOT NULL,
  	"published_date" timestamp(3) with time zone,
  	"tag" varchar NOT NULL,
  	"external_url" varchar,
  	"media_attachment_uploaded_media_id" integer,
  	"media_attachment_external_video_url" varchar,
  	"pdf_document_id" integer,
  	"rendered_pdf_page_urls" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "projects_and_reports_locales" (
  	"title" varchar NOT NULL,
  	"summary" varchar NOT NULL,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "external_links" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"sort_order" numeric DEFAULT 1,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "external_links_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "calendar_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"event_date" timestamp(3) with time zone NOT NULL,
  	"event_type" "enum_calendar_events_event_type" DEFAULT 'cms_event' NOT NULL,
  	"external_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "calendar_events_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "audit_logs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"actor_email" varchar NOT NULL,
  	"actor_role" varchar,
  	"action" varchar NOT NULL,
  	"module" varchar NOT NULL,
  	"target_title" varchar NOT NULL,
  	"ip_address" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"lab_articles_id" integer,
  	"procurements_id" integer,
  	"executives_id" integer,
  	"divisions_id" integer,
  	"projects_and_reports_id" integer,
  	"external_links_id" integer,
  	"calendar_events_id" integer,
  	"audit_logs_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_id" integer,
  	"splash_modal_enabled" boolean DEFAULT false,
  	"splash_modal_occasion_theme" "enum_site_settings_splash_modal_occasion_theme" DEFAULT 'royal_gold',
  	"splash_modal_enable_site_grayscale" boolean DEFAULT false,
  	"splash_modal_display_frequency" "enum_site_settings_splash_modal_display_frequency" DEFAULT 'once_per_session',
  	"splash_modal_start_date" timestamp(3) with time zone,
  	"splash_modal_end_date" timestamp(3) with time zone,
  	"splash_modal_poster_image_id" integer,
  	"splash_modal_secondary_button_url" varchar,
  	"announcement_banner_enabled" boolean DEFAULT false,
  	"announcement_banner_external_url" varchar,
  	"hero_media_attachment_uploaded_media_id" integer,
  	"hero_media_attachment_external_video_url" varchar,
  	"contact_info_email" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_locales" (
  	"splash_modal_headline" varchar,
  	"splash_modal_subheadline" varchar,
  	"splash_modal_sign_off_text" varchar,
  	"splash_modal_enter_button_text" varchar DEFAULT 'เข้าสู่เว็บไซต์',
  	"splash_modal_secondary_button_label" varchar,
  	"announcement_banner_message" varchar,
  	"hero_eyebrow" varchar,
  	"hero_headline" varchar,
  	"hero_subheadline" varchar,
  	"contact_info_address" varchar,
  	"contact_info_phone" varchar,
  	"contact_info_office_hours" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "about_pages_history_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "about_pages_history_timeline_locales" (
  	"year_title" varchar NOT NULL,
  	"detail" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "about_pages_vision_mission_missions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "about_pages_vision_mission_missions_locales" (
  	"item_text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "about_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"history_media_attachment_uploaded_media_id" integer,
  	"history_media_attachment_external_video_url" varchar,
  	"structure_media_attachment_uploaded_media_id" integer,
  	"structure_media_attachment_external_video_url" varchar,
  	"structure_pdf_document_id" integer,
  	"culture_motto_media_attachment_uploaded_media_id" integer,
  	"culture_motto_media_attachment_external_video_url" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "about_pages_locales" (
  	"history_summary" varchar,
  	"history_content" jsonb,
  	"structure_description" varchar,
  	"vision_mission_vision" varchar,
  	"vision_mission_mission_and_strategy" jsonb,
  	"culture_motto_motto" varchar,
  	"culture_motto_detail_text" varchar,
  	"culture_motto_description" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "users_permissions" ADD CONSTRAINT "users_permissions_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_fee_rates" ADD CONSTRAINT "lab_articles_fee_rates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_fee_rates_locales" ADD CONSTRAINT "lab_articles_fee_rates_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles_fee_rates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles" ADD CONSTRAINT "lab_articles_media_attachment_uploaded_media_id_media_id_fk" FOREIGN KEY ("media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lab_articles" ADD CONSTRAINT "lab_articles_pdf_document_id_media_id_fk" FOREIGN KEY ("pdf_document_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lab_articles_locales" ADD CONSTRAINT "lab_articles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "procurements" ADD CONSTRAINT "procurements_pdf_file_id_media_id_fk" FOREIGN KEY ("pdf_file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "procurements_locales" ADD CONSTRAINT "procurements_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."procurements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "executives" ADD CONSTRAINT "executives_media_attachment_uploaded_media_id_media_id_fk" FOREIGN KEY ("media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "executives_locales" ADD CONSTRAINT "executives_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."executives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "divisions_sub_units" ADD CONSTRAINT "divisions_sub_units_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "divisions_sub_units_locales" ADD CONSTRAINT "divisions_sub_units_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."divisions_sub_units"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "divisions" ADD CONSTRAINT "divisions_media_attachment_uploaded_media_id_media_id_fk" FOREIGN KEY ("media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "divisions" ADD CONSTRAINT "divisions_pdf_document_id_media_id_fk" FOREIGN KEY ("pdf_document_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "divisions_locales" ADD CONSTRAINT "divisions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_and_reports" ADD CONSTRAINT "projects_and_reports_pdf_document_id_media_id_fk" FOREIGN KEY ("pdf_document_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_and_reports" ADD CONSTRAINT "projects_and_reports_media_attachment_uploaded_medi_45c3db95_fk" FOREIGN KEY ("media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_and_reports_locales" ADD CONSTRAINT "projects_and_reports_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_and_reports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "external_links_locales" ADD CONSTRAINT "external_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."external_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calendar_events_locales" ADD CONSTRAINT "calendar_events_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calendar_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_lab_articles_fk" FOREIGN KEY ("lab_articles_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_procurements_fk" FOREIGN KEY ("procurements_id") REFERENCES "public"."procurements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_executives_fk" FOREIGN KEY ("executives_id") REFERENCES "public"."executives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "public"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_projects_and_reports_fk" FOREIGN KEY ("projects_and_reports_id") REFERENCES "public"."projects_and_reports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_external_links_fk" FOREIGN KEY ("external_links_id") REFERENCES "public"."external_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_calendar_events_fk" FOREIGN KEY ("calendar_events_id") REFERENCES "public"."calendar_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audit_logs_fk" FOREIGN KEY ("audit_logs_id") REFERENCES "public"."audit_logs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_splash_modal_poster_image_id_media_id_fk" FOREIGN KEY ("splash_modal_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_hero_media_attachment_uploaded_media__e94bc6e3_fk" FOREIGN KEY ("hero_media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_locales" ADD CONSTRAINT "site_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_history_timeline" ADD CONSTRAINT "about_pages_history_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_history_timeline_locales" ADD CONSTRAINT "about_pages_history_timeline_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages_history_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_vision_mission_missions" ADD CONSTRAINT "about_pages_vision_mission_missions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_vision_mission_missions_locales" ADD CONSTRAINT "about_pages_vision_mission_missions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages_vision_mission_missions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages" ADD CONSTRAINT "about_pages_structure_pdf_document_id_media_id_fk" FOREIGN KEY ("structure_pdf_document_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_pages" ADD CONSTRAINT "about_pages_history_media_attachment_uploaded_media_944a3a48_fk" FOREIGN KEY ("history_media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_pages" ADD CONSTRAINT "about_pages_structure_media_attachment_uploaded_med_af84ea3f_fk" FOREIGN KEY ("structure_media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_pages" ADD CONSTRAINT "about_pages_culture_motto_media_attachment_uploaded_95ddb16c_fk" FOREIGN KEY ("culture_motto_media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_pages_locales" ADD CONSTRAINT "about_pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_permissions_order_idx" ON "users_permissions" USING btree ("order");
  CREATE INDEX "users_permissions_parent_idx" ON "users_permissions" USING btree ("parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "lab_articles_fee_rates_order_idx" ON "lab_articles_fee_rates" USING btree ("_order");
  CREATE INDEX "lab_articles_fee_rates_parent_id_idx" ON "lab_articles_fee_rates" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "lab_articles_fee_rates_locales_locale_parent_id_unique" ON "lab_articles_fee_rates_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "lab_articles_fee_rates_locales_parent_id_idx" ON "lab_articles_fee_rates_locales" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_media_attachment_media_attachment_uploaded__idx" ON "lab_articles" USING btree ("media_attachment_uploaded_media_id");
  CREATE INDEX "lab_articles_pdf_document_idx" ON "lab_articles" USING btree ("pdf_document_id");
  CREATE INDEX "lab_articles_updated_at_idx" ON "lab_articles" USING btree ("updated_at");
  CREATE INDEX "lab_articles_created_at_idx" ON "lab_articles" USING btree ("created_at");
  CREATE UNIQUE INDEX "lab_articles_locales_locale_parent_id_unique" ON "lab_articles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "lab_articles_locales_parent_id_idx" ON "lab_articles_locales" USING btree ("_parent_id");
  CREATE INDEX "procurements_pdf_file_idx" ON "procurements" USING btree ("pdf_file_id");
  CREATE INDEX "procurements_updated_at_idx" ON "procurements" USING btree ("updated_at");
  CREATE INDEX "procurements_created_at_idx" ON "procurements" USING btree ("created_at");
  CREATE UNIQUE INDEX "procurements_locales_locale_parent_id_unique" ON "procurements_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "procurements_locales_parent_id_idx" ON "procurements_locales" USING btree ("_parent_id");
  CREATE INDEX "executives_media_attachment_media_attachment_uploaded_me_idx" ON "executives" USING btree ("media_attachment_uploaded_media_id");
  CREATE INDEX "executives_updated_at_idx" ON "executives" USING btree ("updated_at");
  CREATE INDEX "executives_created_at_idx" ON "executives" USING btree ("created_at");
  CREATE UNIQUE INDEX "executives_locales_locale_parent_id_unique" ON "executives_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "executives_locales_parent_id_idx" ON "executives_locales" USING btree ("_parent_id");
  CREATE INDEX "divisions_sub_units_order_idx" ON "divisions_sub_units" USING btree ("_order");
  CREATE INDEX "divisions_sub_units_parent_id_idx" ON "divisions_sub_units" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "divisions_sub_units_locales_locale_parent_id_unique" ON "divisions_sub_units_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "divisions_sub_units_locales_parent_id_idx" ON "divisions_sub_units_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "divisions_slug_idx" ON "divisions" USING btree ("slug");
  CREATE INDEX "divisions_media_attachment_media_attachment_uploaded_med_idx" ON "divisions" USING btree ("media_attachment_uploaded_media_id");
  CREATE INDEX "divisions_pdf_document_idx" ON "divisions" USING btree ("pdf_document_id");
  CREATE INDEX "divisions_updated_at_idx" ON "divisions" USING btree ("updated_at");
  CREATE INDEX "divisions_created_at_idx" ON "divisions" USING btree ("created_at");
  CREATE UNIQUE INDEX "divisions_locales_locale_parent_id_unique" ON "divisions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "divisions_locales_parent_id_idx" ON "divisions_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_and_reports_media_attachment_media_attachment_u_idx" ON "projects_and_reports" USING btree ("media_attachment_uploaded_media_id");
  CREATE INDEX "projects_and_reports_pdf_document_idx" ON "projects_and_reports" USING btree ("pdf_document_id");
  CREATE INDEX "projects_and_reports_updated_at_idx" ON "projects_and_reports" USING btree ("updated_at");
  CREATE INDEX "projects_and_reports_created_at_idx" ON "projects_and_reports" USING btree ("created_at");
  CREATE UNIQUE INDEX "projects_and_reports_locales_locale_parent_id_unique" ON "projects_and_reports_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_and_reports_locales_parent_id_idx" ON "projects_and_reports_locales" USING btree ("_parent_id");
  CREATE INDEX "external_links_updated_at_idx" ON "external_links" USING btree ("updated_at");
  CREATE INDEX "external_links_created_at_idx" ON "external_links" USING btree ("created_at");
  CREATE UNIQUE INDEX "external_links_locales_locale_parent_id_unique" ON "external_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "external_links_locales_parent_id_idx" ON "external_links_locales" USING btree ("_parent_id");
  CREATE INDEX "calendar_events_updated_at_idx" ON "calendar_events" USING btree ("updated_at");
  CREATE INDEX "calendar_events_created_at_idx" ON "calendar_events" USING btree ("created_at");
  CREATE UNIQUE INDEX "calendar_events_locales_locale_parent_id_unique" ON "calendar_events_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "calendar_events_locales_parent_id_idx" ON "calendar_events_locales" USING btree ("_parent_id");
  CREATE INDEX "audit_logs_updated_at_idx" ON "audit_logs" USING btree ("updated_at");
  CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_lab_articles_id_idx" ON "payload_locked_documents_rels" USING btree ("lab_articles_id");
  CREATE INDEX "payload_locked_documents_rels_procurements_id_idx" ON "payload_locked_documents_rels" USING btree ("procurements_id");
  CREATE INDEX "payload_locked_documents_rels_executives_id_idx" ON "payload_locked_documents_rels" USING btree ("executives_id");
  CREATE INDEX "payload_locked_documents_rels_divisions_id_idx" ON "payload_locked_documents_rels" USING btree ("divisions_id");
  CREATE INDEX "payload_locked_documents_rels_projects_and_reports_id_idx" ON "payload_locked_documents_rels" USING btree ("projects_and_reports_id");
  CREATE INDEX "payload_locked_documents_rels_external_links_id_idx" ON "payload_locked_documents_rels" USING btree ("external_links_id");
  CREATE INDEX "payload_locked_documents_rels_calendar_events_id_idx" ON "payload_locked_documents_rels" USING btree ("calendar_events_id");
  CREATE INDEX "payload_locked_documents_rels_audit_logs_id_idx" ON "payload_locked_documents_rels" USING btree ("audit_logs_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX "site_settings_splash_modal_splash_modal_poster_image_idx" ON "site_settings" USING btree ("splash_modal_poster_image_id");
  CREATE INDEX "site_settings_hero_media_attachment_hero_media_attachmen_idx" ON "site_settings" USING btree ("hero_media_attachment_uploaded_media_id");
  CREATE UNIQUE INDEX "site_settings_locales_locale_parent_id_unique" ON "site_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_locales_parent_id_idx" ON "site_settings_locales" USING btree ("_parent_id");
  CREATE INDEX "about_pages_history_timeline_order_idx" ON "about_pages_history_timeline" USING btree ("_order");
  CREATE INDEX "about_pages_history_timeline_parent_id_idx" ON "about_pages_history_timeline" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "about_pages_history_timeline_locales_locale_parent_id_unique" ON "about_pages_history_timeline_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "about_pages_history_timeline_locales_parent_id_idx" ON "about_pages_history_timeline_locales" USING btree ("_parent_id");
  CREATE INDEX "about_pages_vision_mission_missions_order_idx" ON "about_pages_vision_mission_missions" USING btree ("_order");
  CREATE INDEX "about_pages_vision_mission_missions_parent_id_idx" ON "about_pages_vision_mission_missions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "about_pages_vision_mission_missions_locales_locale_parent_id" ON "about_pages_vision_mission_missions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "about_pages_vision_mission_missions_locales_parent_id_idx" ON "about_pages_vision_mission_missions_locales" USING btree ("_parent_id");
  CREATE INDEX "about_pages_history_media_attachment_history_media_attac_idx" ON "about_pages" USING btree ("history_media_attachment_uploaded_media_id");
  CREATE INDEX "about_pages_structure_media_attachment_structure_media_a_idx" ON "about_pages" USING btree ("structure_media_attachment_uploaded_media_id");
  CREATE INDEX "about_pages_structure_structure_pdf_document_idx" ON "about_pages" USING btree ("structure_pdf_document_id");
  CREATE INDEX "about_pages_culture_motto_media_attachment_culture_motto_idx" ON "about_pages" USING btree ("culture_motto_media_attachment_uploaded_media_id");
  CREATE UNIQUE INDEX "about_pages_locales_locale_parent_id_unique" ON "about_pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "about_pages_locales_parent_id_idx" ON "about_pages_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_permissions" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "lab_articles_fee_rates" CASCADE;
  DROP TABLE "lab_articles_fee_rates_locales" CASCADE;
  DROP TABLE "lab_articles" CASCADE;
  DROP TABLE "lab_articles_locales" CASCADE;
  DROP TABLE "procurements" CASCADE;
  DROP TABLE "procurements_locales" CASCADE;
  DROP TABLE "executives" CASCADE;
  DROP TABLE "executives_locales" CASCADE;
  DROP TABLE "divisions_sub_units" CASCADE;
  DROP TABLE "divisions_sub_units_locales" CASCADE;
  DROP TABLE "divisions" CASCADE;
  DROP TABLE "divisions_locales" CASCADE;
  DROP TABLE "projects_and_reports" CASCADE;
  DROP TABLE "projects_and_reports_locales" CASCADE;
  DROP TABLE "external_links" CASCADE;
  DROP TABLE "external_links_locales" CASCADE;
  DROP TABLE "calendar_events" CASCADE;
  DROP TABLE "calendar_events_locales" CASCADE;
  DROP TABLE "audit_logs" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "site_settings_locales" CASCADE;
  DROP TABLE "about_pages_history_timeline" CASCADE;
  DROP TABLE "about_pages_history_timeline_locales" CASCADE;
  DROP TABLE "about_pages_vision_mission_missions" CASCADE;
  DROP TABLE "about_pages_vision_mission_missions_locales" CASCADE;
  DROP TABLE "about_pages" CASCADE;
  DROP TABLE "about_pages_locales" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_users_permissions";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_lab_articles_sub_page_category";
  DROP TYPE "public"."enum_procurements_category";
  DROP TYPE "public"."enum_procurements_status";
  DROP TYPE "public"."enum_executives_record_type";
  DROP TYPE "public"."enum_divisions_slug";
  DROP TYPE "public"."enum_projects_and_reports_item_type";
  DROP TYPE "public"."enum_calendar_events_event_type";
  DROP TYPE "public"."enum_site_settings_splash_modal_occasion_theme";
  DROP TYPE "public"."enum_site_settings_splash_modal_display_frequency";`)
}
