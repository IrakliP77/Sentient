-- Migration: Add is_sentient_team field to agent_templates
-- This migration adds support for marking templates as Sentient team templates

BEGIN;

-- Add is_sentient_team column to agent_templates table
ALTER TABLE agent_templates ADD COLUMN IF NOT EXISTS is_sentient_team BOOLEAN DEFAULT false;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_agent_templates_is_sentient_team ON agent_templates(is_sentient_team);

-- Add comment
COMMENT ON COLUMN agent_templates.is_sentient_team IS 'Indicates if this template is created by the Sentient team (official templates)';

COMMIT; 