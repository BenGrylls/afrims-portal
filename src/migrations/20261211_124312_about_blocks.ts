import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_about_pages_blocks_image_size" AS ENUM('full', 'medium', 'small');
  CREATE TYPE "public"."enum_about_pages_blocks_gallery_columns" AS ENUM('2', '3', '4');
  CREATE TABLE "about_pages_blocks_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_pages_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"caption" varchar,
  	"size" "enum_about_pages_blocks_image_size" DEFAULT 'full',
  	"block_name" varchar
  );
  
  CREATE TABLE "about_pages_blocks_gallery_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"caption" varchar
  );
  
  CREATE TABLE "about_pages_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"columns" "enum_about_pages_blocks_gallery_columns" DEFAULT '2',
  	"block_name" varchar
  );
  
  CREATE TABLE "about_pages_blocks_media" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"media_attachment_uploaded_media_id" integer,
  	"media_attachment_external_video_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_pages_blocks_timeline_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year_title" varchar NOT NULL,
  	"detail" varchar NOT NULL
  );
  
  CREATE TABLE "about_pages_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_pages_blocks_pdf" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"file_id" integer NOT NULL,
  	"block_name" varchar
  );
  
  ALTER TABLE "about_pages_blocks_text" ADD CONSTRAINT "about_pages_blocks_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_image" ADD CONSTRAINT "about_pages_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_image" ADD CONSTRAINT "about_pages_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_gallery_images" ADD CONSTRAINT "about_pages_blocks_gallery_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_gallery_images" ADD CONSTRAINT "about_pages_blocks_gallery_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages_blocks_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_gallery" ADD CONSTRAINT "about_pages_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_media" ADD CONSTRAINT "about_pages_blocks_media_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_media" ADD CONSTRAINT "about_pages_blocks_media_media_attachment_uploaded__5de280f3_fk" FOREIGN KEY ("media_attachment_uploaded_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_timeline_items" ADD CONSTRAINT "about_pages_blocks_timeline_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_timeline" ADD CONSTRAINT "about_pages_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_pdf" ADD CONSTRAINT "about_pages_blocks_pdf_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_pages_blocks_pdf" ADD CONSTRAINT "about_pages_blocks_pdf_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "about_pages_blocks_text_order_idx" ON "about_pages_blocks_text" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_text_parent_id_idx" ON "about_pages_blocks_text" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_text_path_idx" ON "about_pages_blocks_text" USING btree ("_path");
  CREATE INDEX "about_pages_blocks_text_locale_idx" ON "about_pages_blocks_text" USING btree ("_locale");
  CREATE INDEX "about_pages_blocks_image_order_idx" ON "about_pages_blocks_image" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_image_parent_id_idx" ON "about_pages_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_image_path_idx" ON "about_pages_blocks_image" USING btree ("_path");
  CREATE INDEX "about_pages_blocks_image_locale_idx" ON "about_pages_blocks_image" USING btree ("_locale");
  CREATE INDEX "about_pages_blocks_image_image_idx" ON "about_pages_blocks_image" USING btree ("image_id");
  CREATE INDEX "about_pages_blocks_gallery_images_order_idx" ON "about_pages_blocks_gallery_images" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_gallery_images_parent_id_idx" ON "about_pages_blocks_gallery_images" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_gallery_images_locale_idx" ON "about_pages_blocks_gallery_images" USING btree ("_locale");
  CREATE INDEX "about_pages_blocks_gallery_images_image_idx" ON "about_pages_blocks_gallery_images" USING btree ("image_id");
  CREATE INDEX "about_pages_blocks_gallery_order_idx" ON "about_pages_blocks_gallery" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_gallery_parent_id_idx" ON "about_pages_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_gallery_path_idx" ON "about_pages_blocks_gallery" USING btree ("_path");
  CREATE INDEX "about_pages_blocks_gallery_locale_idx" ON "about_pages_blocks_gallery" USING btree ("_locale");
  CREATE INDEX "about_pages_blocks_media_order_idx" ON "about_pages_blocks_media" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_media_parent_id_idx" ON "about_pages_blocks_media" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_media_path_idx" ON "about_pages_blocks_media" USING btree ("_path");
  CREATE INDEX "about_pages_blocks_media_locale_idx" ON "about_pages_blocks_media" USING btree ("_locale");
  CREATE INDEX "about_pages_blocks_media_media_attachment_media_attachme_idx" ON "about_pages_blocks_media" USING btree ("media_attachment_uploaded_media_id");
  CREATE INDEX "about_pages_blocks_timeline_items_order_idx" ON "about_pages_blocks_timeline_items" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_timeline_items_parent_id_idx" ON "about_pages_blocks_timeline_items" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_timeline_items_locale_idx" ON "about_pages_blocks_timeline_items" USING btree ("_locale");
  CREATE INDEX "about_pages_blocks_timeline_order_idx" ON "about_pages_blocks_timeline" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_timeline_parent_id_idx" ON "about_pages_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_timeline_path_idx" ON "about_pages_blocks_timeline" USING btree ("_path");
  CREATE INDEX "about_pages_blocks_timeline_locale_idx" ON "about_pages_blocks_timeline" USING btree ("_locale");
  CREATE INDEX "about_pages_blocks_pdf_order_idx" ON "about_pages_blocks_pdf" USING btree ("_order");
  CREATE INDEX "about_pages_blocks_pdf_parent_id_idx" ON "about_pages_blocks_pdf" USING btree ("_parent_id");
  CREATE INDEX "about_pages_blocks_pdf_path_idx" ON "about_pages_blocks_pdf" USING btree ("_path");
  CREATE INDEX "about_pages_blocks_pdf_locale_idx" ON "about_pages_blocks_pdf" USING btree ("_locale");
  CREATE INDEX "about_pages_blocks_pdf_file_idx" ON "about_pages_blocks_pdf" USING btree ("file_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "about_pages_blocks_text" CASCADE;
  DROP TABLE "about_pages_blocks_image" CASCADE;
  DROP TABLE "about_pages_blocks_gallery_images" CASCADE;
  DROP TABLE "about_pages_blocks_gallery" CASCADE;
  DROP TABLE "about_pages_blocks_media" CASCADE;
  DROP TABLE "about_pages_blocks_timeline_items" CASCADE;
  DROP TABLE "about_pages_blocks_timeline" CASCADE;
  DROP TABLE "about_pages_blocks_pdf" CASCADE;
  DROP TYPE "public"."enum_about_pages_blocks_image_size";
  DROP TYPE "public"."enum_about_pages_blocks_gallery_columns";`)
}
