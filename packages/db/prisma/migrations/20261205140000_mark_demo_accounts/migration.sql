-- AlterTable
ALTER TABLE "User" ADD COLUMN     "isDemo" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Mark demo accounts and contacts created before this column existed.
-- Sign-up never allowed numbers starting with 1 or 2.
UPDATE "User" SET "isDemo" = true
WHERE ("name" = 'Demo User' AND "number" ~ '^2[0-9]{9}$')
   OR "number" IN ('1000000001', '1000000002', '1000000003');
