import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_settings_contact_info_opening_hours_days" AS ENUM('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun');
  CREATE TYPE "public"."enum_site_settings_contact_info_opening_hours_mode" AS ENUM('open', 'closed');
  CREATE TYPE "public"."enum_site_settings_contact_info_opening_hours_open_time" AS ENUM('00:00', '00:30', '01:00', '01:30', '02:00', '02:30', '03:00', '03:30', '04:00', '04:30', '05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30');
  CREATE TYPE "public"."enum_site_settings_contact_info_opening_hours_close_time" AS ENUM('00:00', '00:30', '01:00', '01:30', '02:00', '02:30', '03:00', '03:30', '04:00', '04:30', '05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30');
  CREATE TYPE "public"."enum_site_settings_contact_info_opening_hours_break_start" AS ENUM('00:00', '00:30', '01:00', '01:30', '02:00', '02:30', '03:00', '03:30', '04:00', '04:30', '05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30');
  CREATE TYPE "public"."enum_site_settings_contact_info_opening_hours_break_end" AS ENUM('00:00', '00:30', '01:00', '01:30', '02:00', '02:30', '03:00', '03:30', '04:00', '04:30', '05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30');
  CREATE TYPE "public"."enum_site_settings_hero_slide_interval" AS ENUM('0', '4', '6', '8', '10');
  CREATE TABLE "site_settings_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"link_url" varchar
  );
  
  CREATE TABLE "site_settings_hero_slides_locales" (
  	"alt" varchar,
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_contact_info_opening_hours_days" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_site_settings_contact_info_opening_hours_days",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "site_settings_contact_info_opening_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"mode" "enum_site_settings_contact_info_opening_hours_mode" DEFAULT 'open' NOT NULL,
  	"open_time" "enum_site_settings_contact_info_opening_hours_open_time" DEFAULT '08:30',
  	"close_time" "enum_site_settings_contact_info_opening_hours_close_time" DEFAULT '16:30',
  	"has_break" boolean DEFAULT false,
  	"break_start" "enum_site_settings_contact_info_opening_hours_break_start" DEFAULT '12:00',
  	"break_end" "enum_site_settings_contact_info_opening_hours_break_end" DEFAULT '13:00'
  );
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_hero_media_attachment_uploaded_media__e94bc6e3_fk";
  
  DROP INDEX "site_settings_hero_media_attachment_hero_media_attachmen_idx";
  ALTER TABLE "site_settings" ADD COLUMN "hero_slide_interval" "enum_site_settings_hero_slide_interval" DEFAULT '6';
  ALTER TABLE "site_settings" ADD COLUMN "contact_info_fax" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "contact_info_closed_on_public_holidays" boolean DEFAULT true;
  ALTER TABLE "site_settings" ADD COLUMN "contact_info_map_embed" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "contact_info_map_link" varchar;
  ALTER TABLE "site_settings_hero_slides" ADD CONSTRAINT "site_settings_hero_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_hero_slides" ADD CONSTRAINT "site_settings_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_hero_slides_locales" ADD CONSTRAINT "site_settings_hero_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_hero_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_contact_info_opening_hours_days" ADD CONSTRAINT "site_settings_contact_info_opening_hours_days_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings_contact_info_opening_hours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_contact_info_opening_hours" ADD CONSTRAINT "site_settings_contact_info_opening_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_hero_slides_order_idx" ON "site_settings_hero_slides" USING btree ("_order");
  CREATE INDEX "site_settings_hero_slides_parent_id_idx" ON "site_settings_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "site_settings_hero_slides_image_idx" ON "site_settings_hero_slides" USING btree ("image_id");
  CREATE UNIQUE INDEX "site_settings_hero_slides_locales_locale_parent_id_unique" ON "site_settings_hero_slides_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_hero_slides_locales_parent_id_idx" ON "site_settings_hero_slides_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_contact_info_opening_hours_days_order_idx" ON "site_settings_contact_info_opening_hours_days" USING btree ("order");
  CREATE INDEX "site_settings_contact_info_opening_hours_days_parent_idx" ON "site_settings_contact_info_opening_hours_days" USING btree ("parent_id");
  CREATE INDEX "site_settings_contact_info_opening_hours_order_idx" ON "site_settings_contact_info_opening_hours" USING btree ("_order");
  CREATE INDEX "site_settings_contact_info_opening_hours_parent_id_idx" ON "site_settings_contact_info_opening_hours" USING btree ("_parent_id");
  ALTER TABLE "site_settings" DROP COLUMN "announcement_banner_enabled";
  ALTER TABLE "site_settings" DROP COLUMN "announcement_banner_external_url";
  ALTER TABLE "site_settings" DROP COLUMN "hero_media_attachment_uploaded_media_id";
  ALTER TABLE "site_settings" DROP COLUMN "hero_media_attachment_external_video_url";
  ALTER TABLE "site_settings_locales" DROP COLUMN "announcement_banner_message";
  ALTER TABLE "site_settings_locales" DROP COLUMN "contact_info_office_hours";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings_hero_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_hero_slides_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_contact_info_opening_hours_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_contact_info_opening_hours" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_settings_hero_slides" CASCADE;
  DROP TABLE "site_settings_hero_slides_locales" CASCADE;
  DROP TABLE "site_settings_contact_info_opening_hours_days" CASCADE;
  DROP TABLE "site_settings_contact_info_opening_hours" CASCADE;
  ALTER TABLE "site_settings" ADD COLUMN "announcement_banner_enabled" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "announcement_banner_external_url" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "hero_media_attachment_uploaded_media_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "hero_media_attachment_external_video_url" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "announcement_banner_message" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "contact_info_office_hours" varchar;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_hero_media_attachment_uploaded_media__e94bc6e3_fk" FOREIGN KEY ("hero_media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_settings_hero_media_attachment_hero_media_attachmen_idx" ON "site_settings" USING btree ("hero_media_attachment_uploaded_media_id");
  ALTER TABLE "site_settings" DROP COLUMN "hero_slide_interval";
  ALTER TABLE "site_settings" DROP COLUMN "contact_info_fax";
  ALTER TABLE "site_settings" DROP COLUMN "contact_info_closed_on_public_holidays";
  ALTER TABLE "site_settings" DROP COLUMN "contact_info_map_embed";
  ALTER TABLE "site_settings" DROP COLUMN "contact_info_map_link";
  DROP TYPE "public"."enum_site_settings_contact_info_opening_hours_days";
  DROP TYPE "public"."enum_site_settings_contact_info_opening_hours_mode";
  DROP TYPE "public"."enum_site_settings_contact_info_opening_hours_open_time";
  DROP TYPE "public"."enum_site_settings_contact_info_opening_hours_close_time";
  DROP TYPE "public"."enum_site_settings_contact_info_opening_hours_break_start";
  DROP TYPE "public"."enum_site_settings_contact_info_opening_hours_break_end";
  DROP TYPE "public"."enum_site_settings_hero_slide_interval";`)
}
