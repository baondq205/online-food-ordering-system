DO $$
DECLARE
    next_id BIGINT;
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'shipper_rating'
          AND column_name = 'id'
          AND is_identity = 'NO'
    ) THEN
        CREATE SEQUENCE IF NOT EXISTS shipper_rating_id_seq;

        ALTER SEQUENCE shipper_rating_id_seq
            OWNED BY shipper_rating.id;

        SELECT COALESCE(MAX(id), 0) + 1
        INTO next_id
        FROM shipper_rating;

        PERFORM setval('shipper_rating_id_seq', next_id, false);

        ALTER TABLE shipper_rating
            ALTER COLUMN id SET DEFAULT nextval('shipper_rating_id_seq');
    END IF;
END
$$;
