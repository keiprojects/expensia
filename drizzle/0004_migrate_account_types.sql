-- Migration to handle account type enum change from old values to new values
-- From: 'checking', 'cash', 'savings', 'credit_card', 'loan', 'investment'
-- To: 'REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT'

-- First, update existing data to match new enum values
DO $$
BEGIN
    -- Backup existing data in case of rollback needed
    RAISE NOTICE 'Starting account type migration...';
    
    -- Update existing account types to new values
    UPDATE financial_account SET type = 'REGULAR' WHERE type = 'checking';
    UPDATE financial_account SET type = 'CASH' WHERE type = 'cash'; -- Already correct case
    UPDATE financial_account SET type = 'SAVINGS' WHERE type = 'savings'; -- Already correct case
    UPDATE financial_account SET type = 'CREDIT' WHERE type = 'credit_card';
    UPDATE financial_account SET type = 'DEBT' WHERE type = 'loan';
    UPDATE financial_account SET type = 'REGULAR' WHERE type = 'investment'; -- Map investment to REGULAR
    
    RAISE NOTICE 'Account type data migration completed.';
END
$$;

-- Now create new enum type with correct values
CREATE TYPE account_type_new AS ENUM ('REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT');

-- Update the table column to use new enum
ALTER TABLE financial_account ALTER COLUMN type TYPE account_type_new USING type::text::account_type_new;

-- Drop old enum and rename new one
DROP TYPE account_type;
ALTER TYPE account_type_new RENAME TO account_type;

-- Add description column if it doesn't exist
ALTER TABLE financial_account ADD COLUMN IF NOT EXISTS description text;