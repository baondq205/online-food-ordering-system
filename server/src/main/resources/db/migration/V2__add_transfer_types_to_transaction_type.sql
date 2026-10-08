DO $$
BEGIN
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
    END IF;

    DROP TYPE IF EXISTS transactiontype CASCADE;
END $$;
