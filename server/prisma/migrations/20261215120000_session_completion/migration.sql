ALTER TABLE "Session" ADD COLUMN "is_finished" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "finished_at" TIMESTAMP(3);

UPDATE "Session" AS s
SET "is_finished" = true, "finished_at" = p."updated_at"
FROM "Cart" AS cart
JOIN "Checkout" AS c ON c."cart_id" = cart.id
JOIN "Payment" AS p ON p."checkout_id" = c.id
WHERE s.id = cart.session_id AND p.status = 'SUCCESSFUL';

CREATE FUNCTION finish_session_after_payment() RETURNS trigger AS $$
BEGIN
  IF NEW.status = 'SUCCESSFUL' THEN
    UPDATE "Session" AS s
    SET "is_finished" = true, "finished_at" = NEW."updated_at"
    FROM "Cart" AS cart
    JOIN "Checkout" AS c ON c."cart_id" = cart.id
    WHERE c.id = NEW.checkout_id AND s.id = cart.session_id AND s.is_finished = false;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER finish_session_after_payment
AFTER INSERT OR UPDATE OF status ON "Payment"
FOR EACH ROW EXECUTE FUNCTION finish_session_after_payment();
