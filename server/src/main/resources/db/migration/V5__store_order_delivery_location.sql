-- Older orders have no reliable delivery coordinates; do not invent a location.
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS delivery_address VARCHAR(255);
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS delivery_latitude NUMERIC(10,7);
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS delivery_longitude NUMERIC(10,7);
