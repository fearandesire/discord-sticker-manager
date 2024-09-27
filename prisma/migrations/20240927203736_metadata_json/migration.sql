/*
  Warnings:

  - You are about to drop the column `homepage` on the `AppInfo` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AppInfo" DROP COLUMN "homepage",
ADD COLUMN     "metadata" JSONB DEFAULT '{}';
