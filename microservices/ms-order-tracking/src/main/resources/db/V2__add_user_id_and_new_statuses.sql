-- Migración: agregar user_id a order_tracking si no existe
-- Ejecutar manualmente en la DB o integrar con Flyway/Liquibase

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'order_tracking' AND column_name = 'user_id'
    ) THEN
        ALTER TABLE order_tracking ADD COLUMN user_id BIGINT;
        CREATE INDEX IF NOT EXISTS idx_order_tracking_user_id ON order_tracking(user_id);
    END IF;

    -- Ampliar enum si es de tipo texto (string) — verificar según motor
    -- PostgreSQL con columna VARCHAR / TEXT no requiere migración de enum.
    -- Si es ENUM de Postgres nativo, ejecutar:
    -- ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'PENDING';
    -- ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'PAID';
    -- ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'READY';
    -- ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'DISPATCHED';
    -- ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'ON_THE_WAY';
    -- ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'NEARBY';
END $$;
