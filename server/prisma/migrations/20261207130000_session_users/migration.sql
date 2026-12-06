CREATE TABLE "User" (
  "id" TEXT NOT NULL DEFAULT ('user_' || gen_random_uuid()::text),
  "email" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
INSERT INTO "User" ("email") SELECT DISTINCT "email" FROM "Session";

ALTER TABLE "Session" ADD COLUMN "user_id" TEXT;
UPDATE "Session" SET "user_id" = "User"."id" FROM "User" WHERE "Session"."email" = "User"."email";
ALTER TABLE "Session" ALTER COLUMN "user_id" SET NOT NULL;
DROP INDEX "Session_email_created_at_idx";
ALTER TABLE "Session" DROP COLUMN "email";
CREATE INDEX "Session_user_id_created_at_idx" ON "Session"("user_id", "created_at");
ALTER TABLE "Session" ADD CONSTRAINT "Session_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
