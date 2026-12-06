CREATE TABLE "Session" (
  "id" TEXT NOT NULL DEFAULT ('session_' || gen_random_uuid()::text),
  "email" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Session_email_created_at_idx" ON "Session"("email", "created_at");
CREATE TABLE "SessionMessage" (
  "id" TEXT NOT NULL DEFAULT ('message_' || gen_random_uuid()::text),
  "session_id" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "response" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SessionMessage_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "SessionMessage_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "SessionMessage_session_id_created_at_idx" ON "SessionMessage"("session_id", "created_at");
