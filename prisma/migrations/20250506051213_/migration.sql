/*
  Warnings:

  - You are about to drop the column `userId` on the `Listing` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Listing" DROP CONSTRAINT "Listing_userId_fkey";

-- AlterTable
ALTER TABLE "Listing" DROP COLUMN "userId",
ADD COLUMN     "listerId" INTEGER;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "isPrivateLister" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "PrivateLister" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "dob" TIMESTAMP(3) NOT NULL,
    "streetAddress" TEXT NOT NULL,
    "apt" TEXT NOT NULL,

    CONSTRAINT "PrivateLister_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PrivateLister_userId_key" ON "PrivateLister"("userId");

-- AddForeignKey
ALTER TABLE "PrivateLister" ADD CONSTRAINT "PrivateLister_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_listerId_fkey" FOREIGN KEY ("listerId") REFERENCES "PrivateLister"("id") ON DELETE SET NULL ON UPDATE CASCADE;
