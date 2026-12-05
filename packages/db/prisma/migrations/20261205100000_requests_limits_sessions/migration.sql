-- CreateEnum
CREATE TYPE "MoneyRequestStatus" AS ENUM ('Pending', 'Paid', 'Declined', 'Cancelled');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "sessionVersion" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "p2pTransfer" ADD COLUMN     "requestId" TEXT;

-- CreateTable
CREATE TABLE "MoneyRequest" (
    "id" SERIAL NOT NULL,
    "amount" INTEGER NOT NULL,
    "note" TEXT,
    "status" "MoneyRequestStatus" NOT NULL DEFAULT 'Pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "requesterId" INTEGER NOT NULL,
    "payerId" INTEGER NOT NULL,

    CONSTRAINT "MoneyRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "MoneyRequest_requesterId_idx" ON "MoneyRequest"("requesterId");

-- CreateIndex
CREATE INDEX "MoneyRequest_payerId_idx" ON "MoneyRequest"("payerId");

-- CreateIndex
CREATE UNIQUE INDEX "p2pTransfer_requestId_key" ON "p2pTransfer"("requestId");

-- CreateIndex
CREATE INDEX "p2pTransfer_fromUserId_idx" ON "p2pTransfer"("fromUserId");

-- CreateIndex
CREATE INDEX "p2pTransfer_toUserId_idx" ON "p2pTransfer"("toUserId");

-- CreateIndex
CREATE INDEX "OnRampTransaction_userId_idx" ON "OnRampTransaction"("userId");

-- AddForeignKey
ALTER TABLE "MoneyRequest" ADD CONSTRAINT "MoneyRequest_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MoneyRequest" ADD CONSTRAINT "MoneyRequest_payerId_fkey" FOREIGN KEY ("payerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

