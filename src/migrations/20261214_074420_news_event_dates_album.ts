import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "projects_and_reports_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "projects_and_reports" ADD COLUMN "event_date" timestamp(3) with time zone;
  ALTER TABLE "projects_and_reports" ADD COLUMN "event_end_date" timestamp(3) with time zone;
  ALTER TABLE "projects_and_reports_rels" ADD CONSTRAINT "projects_and_reports_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects_and_reports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_and_reports_rels" ADD CONSTRAINT "projects_and_reports_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_and_reports_rels_order_idx" ON "projects_and_reports_rels" USING btree ("order");
  CREATE INDEX "projects_and_reports_rels_parent_idx" ON "projects_and_reports_rels" USING btree ("parent_id");
  CREATE INDEX "projects_and_reports_rels_path_idx" ON "projects_and_reports_rels" USING btree ("path");
  CREATE INDEX "projects_and_reports_rels_media_id_idx" ON "projects_and_reports_rels" USING btree ("media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "projects_and_reports_rels" CASCADE;
  ALTER TABLE "projects_and_reports" DROP COLUMN "event_date";
  ALTER TABLE "projects_and_reports" DROP COLUMN "event_end_date";`)
}
