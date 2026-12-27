-- Add payment fields
ALTER TABLE "Order"
ADD COLUMN "paymentMethod" TEXT,
ADD COLUMN "paymentStatus" TEXT NOT NULL DEFAULT 'PENDING';

-- Preserve existing demo orders
UPDATE "Order"
SET
    "status" = 'PENDING',
    "paymentMethod" = 'ONLINE',
    "paymentStatus" = 'DEMO'
WHERE
    "status" = 'DEMO'
    AND "gatewayId" IS NULL
    AND "paymentId" IS NULL;