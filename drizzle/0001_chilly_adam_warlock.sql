CREATE TYPE "public"."contract_status" AS ENUM('DRAFT', 'PENDING_ACCEPTANCE', 'ACCEPTED', 'ACTIVE', 'SUSPENDED', 'REJECTED', 'CANCELLED', 'COMPLETED');--> statement-breakpoint
CREATE TABLE "escrow_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contract_id" uuid NOT NULL,
	"total_allocated" bigint NOT NULL,
	"available_balance" bigint NOT NULL,
	"reserved_balance" bigint DEFAULT 0 NOT NULL,
	"disbursed_balance" bigint DEFAULT 0 NOT NULL,
	"returned_balance" bigint DEFAULT 0 NOT NULL,
	"closed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "escrow_accounts_contract_id_unique" UNIQUE("contract_id"),
	CONSTRAINT "balanced_escrow" CHECK ("escrow_accounts"."total_allocated"="escrow_accounts"."available_balance"+"escrow_accounts"."reserved_balance"+"escrow_accounts"."disbursed_balance"+"escrow_accounts"."returned_balance" and least("escrow_accounts"."available_balance","escrow_accounts"."reserved_balance","escrow_accounts"."disbursed_balance","escrow_accounts"."returned_balance")>=0)
);
--> statement-breakpoint
ALTER TABLE "escrow_accounts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "contract_amendments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contract_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"proposed_changes" jsonb NOT NULL,
	"reason" text NOT NULL,
	"proposed_by" uuid NOT NULL,
	"farmer_accepted_at" timestamp with time zone,
	"applied_at" timestamp with time zone,
	"rejected_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contract_amendments_contract_id_version_unique" UNIQUE("contract_id","version")
);
--> statement-breakpoint
ALTER TABLE "contract_amendments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "field_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"farmer_id" uuid NOT NULL,
	"officer_member_id" uuid NOT NULL,
	"assigned_by" uuid NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "field_assignments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "contracts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"farmer_id" uuid NOT NULL,
	"farm_id" uuid NOT NULL,
	"contract_number" text NOT NULL,
	"crop_type" text NOT NULL,
	"variety" text,
	"start_date" date NOT NULL,
	"expected_harvest_date" date NOT NULL,
	"target_yield" numeric NOT NULL,
	"yield_unit" text NOT NULL,
	"total_budget" bigint NOT NULL,
	"terms" jsonb NOT NULL,
	"status" "contract_status" DEFAULT 'DRAFT' NOT NULL,
	"farmer_accepted_at" timestamp with time zone,
	"activated_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"actual_yield" numeric,
	"verified_by" uuid,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contracts_contract_number_unique" UNIQUE("contract_number"),
	CONSTRAINT "valid_contract" CHECK ("contracts"."start_date"<"contracts"."expected_harvest_date" and "contracts"."target_yield">0 and "contracts"."total_budget">0)
);
--> statement-breakpoint
ALTER TABLE "contracts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "farms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"farmer_id" uuid NOT NULL,
	"name" text NOT NULL,
	"address" text NOT NULL,
	"latitude" numeric NOT NULL,
	"longitude" numeric NOT NULL,
	"area_hectare" numeric NOT NULL,
	"land_type" text,
	"status" "account_status" DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "farms_company_id_farmer_id_id_unique" UNIQUE("company_id","farmer_id","id"),
	CONSTRAINT "farm_coordinates" CHECK ("farms"."latitude" between -90 and 90 and "farms"."longitude" between -180 and 180 and "farms"."area_hectare">0)
);
--> statement-breakpoint
ALTER TABLE "farms" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "contract_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contract_id" uuid NOT NULL,
	"action" text NOT NULL,
	"actor_id" uuid NOT NULL,
	"details" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contract_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "escrow_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"escrow_account_id" uuid NOT NULL,
	"reference_key" text NOT NULL,
	"transaction_type" text NOT NULL,
	"amount" bigint NOT NULL,
	"balance_before" jsonb NOT NULL,
	"balance_after" jsonb NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "escrow_transactions_reference_key_unique" UNIQUE("reference_key")
);
--> statement-breakpoint
ALTER TABLE "escrow_transactions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "crop_plans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contract_id" uuid NOT NULL,
	"name" text NOT NULL,
	"validation_source" text NOT NULL,
	"validated_by" text NOT NULL,
	"validated_at" date NOT NULL,
	"activities" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crop_plans_contract_id_unique" UNIQUE("contract_id")
);
--> statement-breakpoint
ALTER TABLE "crop_plans" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "escrow_accounts" ADD CONSTRAINT "escrow_accounts_contract_id_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_amendments" ADD CONSTRAINT "contract_amendments_contract_id_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_amendments" ADD CONSTRAINT "contract_amendments_proposed_by_users_id_fk" FOREIGN KEY ("proposed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "field_assignments" ADD CONSTRAINT "field_assignments_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "field_assignments" ADD CONSTRAINT "field_assignments_company_id_farmer_id_company_farmers_company_id_farmer_id_fk" FOREIGN KEY ("company_id","farmer_id") REFERENCES "public"."company_farmers"("company_id","farmer_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "field_assignments" ADD CONSTRAINT "field_assignments_company_id_officer_member_id_company_members_company_id_id_fk" FOREIGN KEY ("company_id","officer_member_id") REFERENCES "public"."company_members"("company_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_verified_by_users_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_company_id_farmer_id_farm_id_farms_company_id_farmer_id_id_fk" FOREIGN KEY ("company_id","farmer_id","farm_id") REFERENCES "public"."farms"("company_id","farmer_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "farms" ADD CONSTRAINT "farms_company_id_farmer_id_company_farmers_company_id_farmer_id_fk" FOREIGN KEY ("company_id","farmer_id") REFERENCES "public"."company_farmers"("company_id","farmer_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_events" ADD CONSTRAINT "contract_events_contract_id_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_events" ADD CONSTRAINT "contract_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escrow_transactions" ADD CONSTRAINT "escrow_transactions_escrow_account_id_escrow_accounts_id_fk" FOREIGN KEY ("escrow_account_id") REFERENCES "public"."escrow_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escrow_transactions" ADD CONSTRAINT "escrow_transactions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crop_plans" ADD CONSTRAINT "crop_plans_contract_id_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "one_pending_amendment" ON "contract_amendments" USING btree ("contract_id") WHERE "contract_amendments"."applied_at" is null and "contract_amendments"."rejected_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "active_primary_officer" ON "field_assignments" USING btree ("company_id","farmer_id") WHERE "field_assignments"."ended_at" is null;--> statement-breakpoint
CREATE INDEX "contract_company_status" ON "contracts" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "contract_farmer" ON "contracts" USING btree ("farmer_id");--> statement-breakpoint
CREATE INDEX "contract_history" ON "contract_events" USING btree ("contract_id","created_at");
--> statement-breakpoint
CREATE FUNCTION public.prevent_contract_history_change()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION 'Contract history and escrow entries are append-only';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER immutable_contract_events BEFORE UPDATE OR DELETE
ON public.contract_events FOR EACH ROW
EXECUTE FUNCTION public.prevent_contract_history_change();
--> statement-breakpoint
CREATE TRIGGER immutable_escrow_transactions BEFORE UPDATE OR DELETE
ON public.escrow_transactions FOR EACH ROW
EXECUTE FUNCTION public.prevent_contract_history_change();
