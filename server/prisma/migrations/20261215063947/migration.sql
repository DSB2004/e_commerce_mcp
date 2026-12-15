-- AlterTable
ALTER TABLE "Cart" ALTER COLUMN "id" SET DEFAULT ('cart_' || gen_random_uuid()::text),
ALTER COLUMN "session_id" SET DEFAULT ('session_' || gen_random_uuid()::text);

-- AlterTable
ALTER TABLE "CartProduct" ALTER COLUMN "id" SET DEFAULT ('cart_product_' || gen_random_uuid()::text);

-- AlterTable
ALTER TABLE "Checkout" ALTER COLUMN "id" SET DEFAULT ('checkout_' || gen_random_uuid()::text);

-- AlterTable
ALTER TABLE "Order" ALTER COLUMN "id" SET DEFAULT ('order_' || gen_random_uuid()::text);

-- AlterTable
ALTER TABLE "OrderProduct" ALTER COLUMN "id" SET DEFAULT ('order_product_' || gen_random_uuid()::text);

-- AlterTable
ALTER TABLE "Payment" ALTER COLUMN "id" SET DEFAULT ('payment_' || gen_random_uuid()::text);

-- AlterTable
ALTER TABLE "Product" ALTER COLUMN "id" SET DEFAULT ('product_' || gen_random_uuid()::text);

-- AlterTable
ALTER TABLE "Session" ALTER COLUMN "id" SET DEFAULT ('session_' || gen_random_uuid()::text);

-- AlterTable
ALTER TABLE "SessionMessage" ALTER COLUMN "id" SET DEFAULT ('message_' || gen_random_uuid()::text);

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "id" SET DEFAULT ('user_' || gen_random_uuid()::text);
