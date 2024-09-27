/*
  Warnings:

  - A unique constraint covering the columns `[id]` on the table `AppInfo` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updatedAt` to the `AppInfo` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "AppInfo" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "AppInfo_id_key" ON "AppInfo"("id");
