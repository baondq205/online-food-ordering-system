DO $$
DECLARE
    next_id BIGINT;
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'chat_message'
          AND column_name = 'id'
          AND is_identity = 'NO'
    ) THEN
        CREATE SEQUENCE IF NOT EXISTS chat_message_id_seq;

        ALTER SEQUENCE chat_message_id_seq
            OWNED BY chat_message.id;

        SELECT COALESCE(MAX(id), 0) + 1
        INTO next_id
        FROM chat_message;

        PERFORM setval('chat_message_id_seq', next_id, false);

        ALTER TABLE chat_message
            ALTER COLUMN id SET DEFAULT nextval('chat_message_id_seq');
    END IF;
END
$$;
