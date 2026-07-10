/*
  Warnings:

  - A unique constraint covering the columns `[session_hash]` on the table `Session` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Session" ADD COLUMN "session_hash" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Session_session_hash_key" ON "Session"("session_hash");
