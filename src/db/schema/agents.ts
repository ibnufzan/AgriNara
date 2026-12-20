import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { contracts } from './contracts';
import { companies, createdAt, updatedAt, users } from './identity';
import { farmReports } from './operations';

const id = () => uuid('id').primaryKey().defaultRandom();
const dateTime = (name: string) => timestamp(name, { withTimezone: true });

export const agentRunStatus = pgEnum('agent_run_status', [
  'QUEUED',
  'ANALYZING',
  'PLANNING',
  'WAITING_VERIFICATION',
  'WAITING_APPROVAL',
  'REVISION_REQUIRED',
  'APPROVED',
  'EXECUTING',
  'WAITING_SUPPLIER',
  'COMPLETED',
  'REJECTED',
  'FAILED',
  'CANCELLED',
]);

export const agentTriggerType = pgEnum('agent_trigger_type', [
  'FARM_REPORT_SUBMITTED',
  'FARM_REPORT_VERIFIED',
  'MANUAL_RUN',
  'APPROVAL_DECISION',
  'PROCUREMENT_REVISION',
  'INVENTORY_EXCEPTION',
  'SCHEDULED_MONITORING',
  'WEATHER_RISK_DETECTION',
]);

export const agentToolStatus = pgEnum('agent_tool_status', [
  'PENDING',
  'SUCCESS',
  'FAILED',
]);

export const agentRuns = pgTable(
  'agent_runs',
  {
    id: id(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id),
    contractId: uuid('contract_id')
      .notNull()
      .references(() => contracts.id),
    reportId: uuid('report_id').references(() => farmReports.id),
    triggeredBy: uuid('triggered_by').references(() => users.id),
    triggerType: agentTriggerType('trigger_type').notNull(),
    triggerKey: text('trigger_key').notNull().unique(),
    modelName: text('model_name').notNull(),
    status: agentRunStatus('status').notNull().default('QUEUED'),
    contextSnapshot: jsonb('context_snapshot'),
    stateData: jsonb('state_data'),
    resultSummary: text('result_summary'),
    errorMessage: text('error_message'),
    retryCount: integer('retry_count').notNull().default(0),
    startedAt: dateTime('started_at'),
    completedAt: dateTime('completed_at'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('agent_runs_company_status').on(t.companyId, t.status),
    index('agent_runs_contract_created').on(t.contractId, t.createdAt),
  ],
).enableRLS();

export const agentToolCalls = pgTable(
  'agent_tool_calls',
  {
    id: id(),
    agentRunId: uuid('agent_run_id')
      .notNull()
      .references(() => agentRuns.id),
    toolName: text('tool_name').notNull(),
    inputData: jsonb('input_data').notNull(),
    outputData: jsonb('output_data'),
    status: agentToolStatus('status').notNull().default('PENDING'),
    durationMs: integer('duration_ms'),
    errorMessage: text('error_message'),
    createdAt: createdAt(),
  },
  (t) => [
    index('agent_tool_calls_run_created').on(t.agentRunId, t.createdAt),
  ],
).enableRLS();
