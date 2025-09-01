-- Fix account type enum values to match the new schema

-- Step 1: Create new enum type with correct values
CREATE TYPE "public"."account_type_new" AS ENUM('REGULAR', 'CASH', 'SAVINGS', 'CREDIT', 'DEBT');

-- Step 2: Add temporary column with new enum type
ALTER TABLE "financial_account" ADD COLUMN "type_new" "account_type_new";

-- Step 3: Migrate existing data with mapping
UPDATE "financial_account" SET "type_new" = 
    CASE "type"
        WHEN 'checking' THEN 'REGULAR'::account_type_new
        WHEN 'savings' THEN 'SAVINGS'::account_type_new
        WHEN 'credit_card' THEN 'CREDIT'::account_type_new
        WHEN 'loan' THEN 'DEBT'::account_type_new
        WHEN 'investment' THEN 'REGULAR'::account_type_new
        ELSE 'REGULAR'::account_type_new
    END;

-- Step 4: Drop the old column and rename the new one
ALTER TABLE "financial_account" DROP COLUMN "type";
ALTER TABLE "financial_account" RENAME COLUMN "type_new" TO "type";

-- Step 5: Set the column as NOT NULL since all rows should have values now
ALTER TABLE "financial_account" ALTER COLUMN "type" SET NOT NULL;

-- Step 6: Drop the old enum type
DROP TYPE "public"."account_type";

-- Step 7: Rename the new enum type to the original name
ALTER TYPE "public"."account_type_new" RENAME TO "account_type";

-- Step 8: Update the balance calculation function to use new enum values
CREATE OR REPLACE FUNCTION calculate_account_balance(account_id UUID, account_type account_type)
RETURNS NUMERIC(12,2) AS $$
DECLARE
    balance NUMERIC(12,2) := 0;
    initial_balance NUMERIC(12,2) := 0;
    credit_limit NUMERIC(12,2) := 0;
    total_credits NUMERIC(12,2) := 0;
    total_debits NUMERIC(12,2) := 0;
BEGIN
    -- Get account details
    SELECT fa.initial_balance
    INTO initial_balance
    FROM financial_account fa 
    WHERE fa.id = account_id;
    
    -- Calculate total credits and debits
    SELECT 
        COALESCE(SUM(CASE WHEN type = 'credit' THEN amount ELSE 0 END), 0) as credits,
        COALESCE(SUM(CASE WHEN type = 'debit' THEN amount ELSE 0 END), 0) as debits
    INTO total_credits, total_debits
    FROM transaction 
    WHERE account_id = calculate_account_balance.account_id;
    
    -- Calculate balance based on account type (updated for new enum values)
    CASE account_type
        WHEN 'REGULAR', 'CASH', 'SAVINGS' THEN
            -- Balance = Initial + Credits - Debits
            balance := initial_balance + total_credits - total_debits;
        WHEN 'CREDIT' THEN
            -- For credit accounts: positive balance = available credit, negative = debt owed
            -- Credits reduce debt (payments), debits increase debt (purchases)
            balance := initial_balance + total_credits - total_debits;
        WHEN 'DEBT' THEN
            -- For debt accounts: positive balance = amount owed, negative = overpayment
            -- Credits reduce debt (payments), debits increase debt (additional borrowing)
            balance := initial_balance + total_debits - total_credits;
        ELSE
            balance := initial_balance + total_credits - total_debits;
    END CASE;
    
    RETURN balance;
END;
$$ LANGUAGE plpgsql;