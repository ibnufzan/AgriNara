CREATE TABLE "farm_report_attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"report_id" uuid NOT NULL,
	"storage_path" text NOT NULL,
	"file_type" text NOT NULL,
	"file_size" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "farm_report_attachments_storage_path_unique" UNIQUE("storage_path"),
	CONSTRAINT "report_attachment_size" CHECK ("farm_report_attachments"."file_size" between 1 and 3145728),
	CONSTRAINT "report_attachment_type" CHECK ("farm_report_attachments"."file_type" in ('image/jpeg', 'image/png', 'image/webp'))
);
--> statement-breakpoint
ALTER TABLE "farm_report_attachments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "farm_report_attachments" ADD CONSTRAINT "farm_report_attachments_report_id_farm_reports_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."farm_reports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "report_attachments_report" ON "farm_report_attachments" USING btree ("report_id","created_at");