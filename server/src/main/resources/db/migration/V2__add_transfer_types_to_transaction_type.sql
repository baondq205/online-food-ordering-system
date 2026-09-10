-- Recreate transaction_type enum to strictly contain ('DEPOSIT', 'TRANSFER_IN', 'TRANSFER_OUT')
DO $$
BEGIN
    -- Only run migration if old enum has other values
    IF EXISTS (
        SELECT 1 FROM pg_type t
        JOIN pg_enum e ON t.oid = e.enumtypid
        WHERE t.typname = 'transaction_type' AND e.enumlabel NOT IN ('DEPOSIT', 'TRANSFER_IN', 'TRANSFER_OUT')
    ) THEN
        ALTER TYPE transaction_type RENAME TO transaction_type_old;
        CREATE TYPE transaction_type AS ENUM ('DEPOSIT', 'TRANSFER_IN', 'TRANSFER_OUT');
        ALTER TABLE wallet_transaction ALTER COLUMN type TYPE transaction_type USING type::text::transaction_type;
        DROP CAST IF EXISTS (varchar AS transaction_type_old);
        DROP CAST IF EXISTS (transaction_type_old AS varchar);
        DROP TYPE transaction_type_old;
--         CREATE CAST (varchar AS transaction_type) WITH INOUT AS IMPLICIT;
--         CREATE CAST (transaction_type AS varchar) WITH INOUT AS IMPLICIT;
    END IF;

    DROP TYPE IF EXISTS transactiontype CASCADE;
END $$;
