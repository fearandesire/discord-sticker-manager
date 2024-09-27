/*
  Warnings:

  - Added the required column `github` to the `AppInfo` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "AppInfo" ADD COLUMN     "github" TEXT NOT NULL;
