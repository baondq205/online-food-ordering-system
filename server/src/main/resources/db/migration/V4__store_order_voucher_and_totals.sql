-- Nullable snapshots preserve the distinction between legacy orders and new orders without a voucher.
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS voucher_id BIGINT;
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS order_fee NUMERIC(38,2);
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(38,2);

-- Hibernate may already have created the voucher relation on existing installations.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint c
        JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
        WHERE c.conrelid = 'customer_orders'::regclass
          AND c.contype = 'f'
          AND a.attname = 'voucher_id'
    ) THEN
        ALTER TABLE customer_orders ADD CONSTRAINT fk_customer_orders_voucher
            FOREIGN KEY (voucher_id) REFERENCES voucher(id);
    END IF;
END $$;
