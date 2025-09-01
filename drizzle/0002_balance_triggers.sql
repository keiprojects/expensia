-- Balance calculation triggers for automatic balance updates

-- Function to calculate balance based on account type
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
    SELECT fa.initial_balance, fa.credit_limit 
    INTO initial_balance, credit_limit
    FROM financial_account fa 
    WHERE fa.id = account_id;
    
    -- Calculate total credits and debits
    SELECT 
        COALESCE(SUM(CASE WHEN type = 'credit' THEN amount ELSE 0 END), 0) as credits,
        COALESCE(SUM(CASE WHEN type = 'debit' THEN amount ELSE 0 END), 0) as debits
    INTO total_credits, total_debits
    FROM transaction 
    WHERE account_id = calculate_account_balance.account_id;
    
    -- Calculate balance based on account type
    CASE account_type
        WHEN 'checking', 'savings' THEN
            -- Balance = Initial + Credits - Debits
            balance := initial_balance + total_credits - total_debits;
        WHEN 'credit_card' THEN
            -- Balance = Credit Limit - Current Debt
            -- Credits reduce debt (payments), debits increase debt (purchases)
            balance := COALESCE(credit_limit, 0) - (total_debits - total_credits);
        WHEN 'loan' THEN
            -- Balance = Principal Remaining (starts at initial_balance as loan amount)
            -- Credits reduce principal (payments), debits increase principal (rarely used)
            balance := initial_balance - total_credits + total_debits;
        WHEN 'investment' THEN
            -- Balance = Initial + Credits - Debits (like checking but for investments)
            balance := initial_balance + total_credits - total_debits;
        ELSE
            balance := initial_balance + total_credits - total_debits;
    END CASE;
    
    RETURN balance;
END;
$$ LANGUAGE plpgsql;

-- Function to update account balance
CREATE OR REPLACE FUNCTION update_account_balance()
RETURNS TRIGGER AS $$
DECLARE
    account_record RECORD;
    new_balance NUMERIC(12,2);
    old_balance NUMERIC(12,2) := 0;
    change_amount NUMERIC(12,2) := 0;
    change_type transaction_type;
BEGIN
    -- Get account info
    SELECT fa.id, fa.type 
    INTO account_record
    FROM financial_account fa 
    WHERE fa.id = COALESCE(NEW.account_id, OLD.account_id);
    
    -- Calculate new balance
    new_balance := calculate_account_balance(account_record.id, account_record.type);
    
    -- Get current balance for history tracking
    SELECT current_balance INTO old_balance
    FROM account_balance 
    WHERE account_id = account_record.id;
    
    IF old_balance IS NULL THEN
        old_balance := 0;
    END IF;
    
    -- Calculate change
    change_amount := new_balance - old_balance;
    change_type := CASE WHEN change_amount >= 0 THEN 'credit'::transaction_type ELSE 'debit'::transaction_type END;
    
    -- Update or insert account balance
    INSERT INTO account_balance (account_id, current_balance, last_calculated, version)
    VALUES (account_record.id, new_balance, NOW(), 1)
    ON CONFLICT (account_id) 
    DO UPDATE SET 
        current_balance = EXCLUDED.current_balance,
        last_calculated = EXCLUDED.last_calculated,
        version = account_balance.version + 1;
    
    -- Insert balance history record
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        INSERT INTO balance_history (
            account_id, 
            transaction_id, 
            previous_balance, 
            new_balance, 
            change_amount, 
            change_type,
            calculated_at
        )
        VALUES (
            account_record.id,
            NEW.id,
            old_balance,
            new_balance,
            ABS(change_amount),
            change_type,
            NOW()
        );
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO balance_history (
            account_id, 
            transaction_id, 
            previous_balance, 
            new_balance, 
            change_amount, 
            change_type,
            calculated_at
        )
        VALUES (
            account_record.id,
            OLD.id,
            old_balance,
            new_balance,
            ABS(change_amount),
            change_type,
            NOW()
        );
    END IF;
    
    -- Return appropriate record
    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Create triggers on transaction table
DROP TRIGGER IF EXISTS trigger_update_balance_on_insert ON transaction;
DROP TRIGGER IF EXISTS trigger_update_balance_on_update ON transaction;
DROP TRIGGER IF EXISTS trigger_update_balance_on_delete ON transaction;

CREATE TRIGGER trigger_update_balance_on_insert
    AFTER INSERT ON transaction
    FOR EACH ROW
    EXECUTE FUNCTION update_account_balance();

CREATE TRIGGER trigger_update_balance_on_update
    AFTER UPDATE ON transaction
    FOR EACH ROW
    WHEN (OLD.account_id IS DISTINCT FROM NEW.account_id OR 
          OLD.amount IS DISTINCT FROM NEW.amount OR 
          OLD.type IS DISTINCT FROM NEW.type)
    EXECUTE FUNCTION update_account_balance();

CREATE TRIGGER trigger_update_balance_on_delete
    AFTER DELETE ON transaction
    FOR EACH ROW
    EXECUTE FUNCTION update_account_balance();

-- Function to initialize account balance when financial_account is created
CREATE OR REPLACE FUNCTION initialize_account_balance()
RETURNS TRIGGER AS $$
BEGIN
    -- Create initial account balance record
    INSERT INTO account_balance (account_id, current_balance, last_calculated, version)
    VALUES (NEW.id, NEW.initial_balance, NOW(), 1);
    
    -- Create initial balance history record
    INSERT INTO balance_history (
        account_id, 
        transaction_id, 
        previous_balance, 
        new_balance, 
        change_amount, 
        change_type,
        calculated_at
    )
    VALUES (
        NEW.id,
        NULL,
        0,
        NEW.initial_balance,
        ABS(NEW.initial_balance),
        CASE WHEN NEW.initial_balance >= 0 THEN 'credit'::transaction_type ELSE 'debit'::transaction_type END,
        NOW()
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for financial account creation
DROP TRIGGER IF EXISTS trigger_initialize_balance ON financial_account;
CREATE TRIGGER trigger_initialize_balance
    AFTER INSERT ON financial_account
    FOR EACH ROW
    EXECUTE FUNCTION initialize_account_balance();

-- Add indexes for balance queries optimization
CREATE INDEX IF NOT EXISTS idx_account_balance_account_id ON account_balance(account_id);
CREATE INDEX IF NOT EXISTS idx_account_balance_last_calculated ON account_balance(last_calculated);
CREATE INDEX IF NOT EXISTS idx_balance_history_account_id ON balance_history(account_id);
CREATE INDEX IF NOT EXISTS idx_balance_history_calculated_at ON balance_history(calculated_at);
CREATE INDEX IF NOT EXISTS idx_transaction_account_id ON transaction(account_id);
CREATE INDEX IF NOT EXISTS idx_transaction_date ON transaction(date);
CREATE INDEX IF NOT EXISTS idx_transaction_user_id ON transaction(user_id);
CREATE INDEX IF NOT EXISTS idx_financial_account_user_id ON financial_account(user_id);
CREATE INDEX IF NOT EXISTS idx_financial_account_type ON financial_account(type);