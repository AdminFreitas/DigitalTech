-- Registro auditável do consentimento informado em formulários do DigitalTech.
-- Migração aditiva e idempotente: preserva todos os registros existentes.
ALTER TABLE public.assinantes
  ADD COLUMN IF NOT EXISTS consentimento boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS consentimento_em timestamptz,
  ADD COLUMN IF NOT EXISTS consentimento_origem text;

ALTER TABLE public.crm_contacts
  ADD COLUMN IF NOT EXISTS privacy_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS privacy_consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS privacy_consent_source text;
