CREATE TYPE "public"."agent_run_status" AS ENUM('QUEUED', 'ANALYZING', 'PLANNING', 'WAITING_VERIFICATION', 'WAITING_APPROVAL', 'REVISION_REQUIRED', 'APPROVED', 'EXECUTING', 'WAITING_SUPPLIER', 'COMPLETED', 'REJECTED', 'FAILED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."agent_tool_status" AS ENUM('PENDING', 'SUCCESS', 'FAILED');--> statement-breakpoint
CREATE TYPE "public"."agent_trigger_type" AS ENUM('FARM_REPORT_SUBMITTED', 'FARM_REPORT_VERIFIED', 'MANUAL_RUN', 'APPROVAL_DECISION', 'PROCUREMENT_REVISION', 'INVENTORY_EXCEPTION', 'SCHEDULED_MONITORING', 'WEATHER_RISK_DETECTION');--> statement-breakpoint
CREATE TABLE "agent_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"contract_id" uuid NOT NULL,
	"report_id" uuid,
	"triggered_by" uuid,
	"trigger_type" "agent_trigger_type" NOT NULL,
	"trigger_key" text NOT NULL,
	"model_name" text NOT NULL,
	"status" "agent_run_status" DEFAULT 'QUEUED' NOT NULL,
	"context_snapshot" jsonb,
	"state_data" jsonb,
	"result_summary" text,
	"error_message" text,
	"retry_count" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agent_runs_trigger_key_unique" UNIQUE("trigger_key")
);
--> statement-breakpoint
ALTER TABLE "agent_runs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "agent_tool_calls" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agent_run_id" uuid NOT NULL,
	"tool_name" text NOT NULL,
	"input_data" jsonb NOT NULL,
	"output_data" jsonb,
	"status" "agent_tool_status" DEFAULT 'PENDING' NOT NULL,
	"duration_ms" integer,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "agent_tool_calls" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_contract_id_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_report_id_farm_reports_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."farm_reports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_triggered_by_users_id_fk" FOREIGN KEY ("triggered_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_tool_calls" ADD CONSTRAINT "agent_tool_calls_agent_run_id_agent_runs_id_fk" FOREIGN KEY ("agent_run_id") REFERENCES "public"."agent_runs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "agent_runs_company_status" ON "agent_runs" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "agent_runs_contract_created" ON "agent_runs" USING btree ("contract_id","created_at");--> statement-breakpoint
CREATE INDEX "agent_tool_calls_run_created" ON "agent_tool_calls" USING btree ("agent_run_id","created_at");