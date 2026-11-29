-- Add contract attachment metadata columns to enterprise_demands.
-- Each column stores a JSON object:
--   { "url": string, "fileName": string, "size": number, "uploadedAt": string }
-- where `url` is either an uploaded attachment path (`/api/uploads/<file>`) or
-- a built-in template marker (`template:cooperation` | `template:agency`) used by demo seed data.

ALTER TABLE enterprise_demands
  ADD COLUMN IF NOT EXISTS enterprise_contract JSONB NULL,
  ADD COLUMN IF NOT EXISTS claimer_cooperation_contract JSONB NULL,
  ADD COLUMN IF NOT EXISTS claimer_agency_contract JSONB NULL;
