import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_lab_articles_blocks_image_size" AS ENUM('full', 'medium', 'small');
  CREATE TYPE "public"."enum_lab_articles_blocks_gallery_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum_lab_articles_blocks_button_style" AS ENUM('primary', 'outline');
  CREATE TYPE "public"."enum_lab_articles_kind" AS ENUM('service', 'price', 'procedure', 'video', 'link');
  CREATE TYPE "public"."enum_about_pages_blocks_button_style" AS ENUM('primary', 'outline');
  CREATE TABLE "lab_articles_blocks_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "lab_articles_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"caption" varchar,
  	"size" "enum_lab_articles_blocks_image_size" DEFAULT 'full',
  	"block_name" varchar
  );
  
  CREATE TABLE "lab_articles_blocks_gallery_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"caption" varchar
  );
  
  CREATE TABLE "lab_articles_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"columns" "enum_lab_articles_blocks_gallery_columns" DEFAULT '2',
  	"block_name" varchar
  );
  
  CREATE TABLE "lab_articles_blocks_media" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"media_attachment_uploaded_media_id" integer,
  	"media_attachment_external_video_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "lab_articles_blocks_timeline_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year_title" varchar NOT NULL,
  	"detail" varchar NOT NULL
  );
  
  CREATE TABLE "lab_articles_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "lab_articles_blocks_fees_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"test_item" varchar NOT NULL,
  	"price" varchar NOT NULL
  );
  
  CREATE TABLE "lab_articles_blocks_fees" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"note" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "lab_articles_blocks_button" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar NOT NULL,
  	"style" "enum_lab_articles_blocks_button_style" DEFAULT 'primary',
  	"block_name" varchar
  );
  
  CREATE TABLE "lab_articles_blocks_pdf" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"file_id" integer NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_pages_blocks_fees_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"test_item" varchar NOT NULL,
  	"price" varchar NOT NULL
  );
  
  CREATE TABLE "about_pages_blocks_fees" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"note" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_pages_blocks_button" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar NOT NULL,
  	"style" "enum_about_pages_blocks_button_style" DEFAULT 'primary',
  	"block_name" varchar
  );
  
  ALTER TABLE "lab_articles" ADD COLUMN "kind" "enum_lab_articles_kind" DEFAULT 'service' NOT NULL;
  ALTER TABLE "lab_articles_blocks_text" ADD CONSTRAINT "lab_articles_blocks_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_image" ADD CONSTRAINT "lab_articles_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_image" ADD CONSTRAINT "lab_articles_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_gallery_images" ADD CONSTRAINT "lab_articles_blocks_gallery_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_gallery_images" ADD CONSTRAINT "lab_articles_blocks_gallery_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles_blocks_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_gallery" ADD CONSTRAINT "lab_articles_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_media" ADD CONSTRAINT "lab_articles_blocks_media_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_media" ADD CONSTRAINT "lab_articles_blocks_media_media_attachment_uploaded_59179728_fk" FOREIGN KEY ("media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_timeline_items" ADD CONSTRAINT "lab_articles_blocks_timeline_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_timeline" ADD CONSTRAINT "lab_articles_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_fees_rows" ADD CONSTRAINT "lab_articles_blocks_fees_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles_blocks_fees"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_fees" ADD CONSTRAINT "lab_articles_blocks_fees_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_button" ADD CONSTRAINT "lab_articles_blocks_button_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_pdf" ADD CONSTRAINT "lab_articles_blocks_pdf_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lab_articles_blocks_pdf" ADD CONSTRAINT "lab_articles_blocks_pdf_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lab_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_fees_rows" ADD CONSTRAINT "about_pages_blocks_fees_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages_blocks_fees"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_fees" ADD CONSTRAINT "about_pages_blocks_fees_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_button" ADD CONSTRAINT "about_pages_blocks_button_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "lab_articles_blocks_text_order_idx" ON "lab_articles_blocks_text" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_text_parent_id_idx" ON "lab_articles_blocks_text" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_text_path_idx" ON "lab_articles_blocks_text" USING btree ("_path");
  CREATE INDEX "lab_articles_blocks_text_locale_idx" ON "lab_articles_blocks_text" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_image_order_idx" ON "lab_articles_blocks_image" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_image_parent_id_idx" ON "lab_articles_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_image_path_idx" ON "lab_articles_blocks_image" USING btree ("_path");
  CREATE INDEX "lab_articles_blocks_image_locale_idx" ON "lab_articles_blocks_image" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_image_image_idx" ON "lab_articles_blocks_image" USING btree ("image_id");
  CREATE INDEX "lab_articles_blocks_gallery_images_order_idx" ON "lab_articles_blocks_gallery_images" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_gallery_images_parent_id_idx" ON "lab_articles_blocks_gallery_images" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_gallery_images_locale_idx" ON "lab_articles_blocks_gallery_images" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_gallery_images_image_idx" ON "lab_articles_blocks_gallery_images" USING btree ("image_id");
  CREATE INDEX "lab_articles_blocks_gallery_order_idx" ON "lab_articles_blocks_gallery" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_gallery_parent_id_idx" ON "lab_articles_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_gallery_path_idx" ON "lab_articles_blocks_gallery" USING btree ("_path");
  CREATE INDEX "lab_articles_blocks_gallery_locale_idx" ON "lab_articles_blocks_gallery" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_media_order_idx" ON "lab_articles_blocks_media" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_media_parent_id_idx" ON "lab_articles_blocks_media" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_media_path_idx" ON "lab_articles_blocks_media" USING btree ("_path");
  CREATE INDEX "lab_articles_blocks_media_locale_idx" ON "lab_articles_blocks_media" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_media_media_attachment_media_attachm_idx" ON "lab_articles_blocks_media" USING btree ("media_attachment_uploaded_media_id");
  CREATE INDEX "lab_articles_blocks_timeline_items_order_idx" ON "lab_articles_blocks_timeline_items" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_timeline_items_parent_id_idx" ON "lab_articles_blocks_timeline_items" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_timeline_items_locale_idx" ON "lab_articles_blocks_timeline_items" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_timeline_order_idx" ON "lab_articles_blocks_timeline" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_timeline_parent_id_idx" ON "lab_articles_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_timeline_path_idx" ON "lab_articles_blocks_timeline" USING btree ("_path");
  CREATE INDEX "lab_articles_blocks_timeline_locale_idx" ON "lab_articles_blocks_timeline" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_fees_rows_order_idx" ON "lab_articles_blocks_fees_rows" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_fees_rows_parent_id_idx" ON "lab_articles_blocks_fees_rows" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_fees_rows_locale_idx" ON "lab_articles_blocks_fees_rows" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_fees_order_idx" ON "lab_articles_blocks_fees" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_fees_parent_id_idx" ON "lab_articles_blocks_fees" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_fees_path_idx" ON "lab_articles_blocks_fees" USING btree ("_path");
  CREATE INDEX "lab_articles_blocks_fees_locale_idx" ON "lab_articles_blocks_fees" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_button_order_idx" ON "lab_articles_blocks_button" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_button_parent_id_idx" ON "lab_articles_blocks_button" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_button_path_idx" ON "lab_articles_blocks_button" USING btree ("_path");
  CREATE INDEX "lab_articles_blocks_button_locale_idx" ON "lab_articles_blocks_button" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_pdf_order_idx" ON "lab_articles_blocks_pdf" USING btree ("_order");
  CREATE INDEX "lab_articles_blocks_pdf_parent_id_idx" ON "lab_articles_blocks_pdf" USING btree ("_parent_id");
  CREATE INDEX "lab_articles_blocks_pdf_path_idx" ON "lab_articles_blocks_pdf" USING btree ("_path");
  CREATE INDEX "lab_articles_blocks_pdf_locale_idx" ON "lab_articles_blocks_pdf" USING btree ("_locale");
  CREATE INDEX "lab_articles_blocks_pdf_file_idx" ON "lab_articles_blocks_pdf" USING btree ("file_id");
  CREATE INDEX "about_pages_blocks_fees_rows_order_idx" ON "about_pages_blocks_fees_rows" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_fees_rows_parent_id_idx" ON "about_pages_blocks_fees_rows" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_fees_rows_locale_idx" ON "about_pages_blocks_fees_rows" USING btree ("_locale");
  CREATE INDEX "about_pages_blocks_fees_order_idx" ON "about_pages_blocks_fees" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_fees_parent_id_idx" ON "about_pages_blocks_fees" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_fees_path_idx" ON "about_pages_blocks_fees" USING btree ("_path");
  CREATE INDEX "about_pages_blocks_fees_locale_idx" ON "about_pages_blocks_fees" USING btree ("_locale");
  CREATE INDEX "about_pages_blocks_button_order_idx" ON "about_pages_blocks_button" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_button_parent_id_idx" ON "about_pages_blocks_button" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_button_path_idx" ON "about_pages_blocks_button" USING btree ("_path");
  CREATE INDEX "about_pages_blocks_button_locale_idx" ON "about_pages_blocks_button" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "lab_articles_blocks_text" CASCADE;
  DROP TABLE "lab_articles_blocks_image" CASCADE;
  DROP TABLE "lab_articles_blocks_gallery_images" CASCADE;
  DROP TABLE "lab_articles_blocks_gallery" CASCADE;
  DROP TABLE "lab_articles_blocks_media" CASCADE;
  DROP TABLE "lab_articles_blocks_timeline_items" CASCADE;
  DROP TABLE "lab_articles_blocks_timeline" CASCADE;
  DROP TABLE "lab_articles_blocks_fees_rows" CASCADE;
  DROP TABLE "lab_articles_blocks_fees" CASCADE;
  DROP TABLE "lab_articles_blocks_button" CASCADE;
  DROP TABLE "lab_articles_blocks_pdf" CASCADE;
  DROP TABLE "about_pages_blocks_fees_rows" CASCADE;
  DROP TABLE "about_pages_blocks_fees" CASCADE;
  DROP TABLE "about_pages_blocks_button" CASCADE;
  ALTER TABLE "lab_articles" DROP COLUMN "kind";
  DROP TYPE "public"."enum_lab_articles_blocks_image_size";
  DROP TYPE "public"."enum_lab_articles_blocks_gallery_columns";
  DROP TYPE "public"."enum_lab_articles_blocks_button_style";
  DROP TYPE "public"."enum_lab_articles_kind";
  DROP TYPE "public"."enum_about_pages_blocks_button_style";`)
}
