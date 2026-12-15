BEGIN;

ALTER TABLE "SessionMessage" DROP CONSTRAINT "SessionMessage_session_id_fkey";
ALTER TABLE "CartProduct" DROP CONSTRAINT "CartProduct_cart_id_fkey";
ALTER TABLE "CartProduct" DROP CONSTRAINT "CartProduct_product_id_fkey";
ALTER TABLE "OrderProduct" DROP CONSTRAINT "OrderProduct_order_id_fkey";

ALTER TABLE "SessionMessage" ADD CONSTRAINT "SessionMessage_session_id_fkey"
  FOREIGN KEY ("session_id") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CartProduct" ADD CONSTRAINT "CartProduct_cart_id_fkey"
  FOREIGN KEY ("cart_id") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CartProduct" ADD CONSTRAINT "CartProduct_product_id_fkey"
  FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderProduct" ADD CONSTRAINT "OrderProduct_order_id_fkey"
  FOREIGN KEY ("order_id") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
