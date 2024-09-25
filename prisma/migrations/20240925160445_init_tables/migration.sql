-- CreateEnum
CREATE TYPE "CommandName" AS ENUM ('CREATE_STICKER', 'EDIT_STICKER', 'DELETE_STICKER', 'PING', 'HELP');

-- CreateTable
CREATE TABLE "CommandMetrics" (
    "id" TEXT NOT NULL,
    "commandName" "CommandName" NOT NULL,
    "guildId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "executedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommandMetrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyActiveUsers" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "userCount" INTEGER NOT NULL,
    "guildId" TEXT NOT NULL,

    CONSTRAINT "DailyActiveUsers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MonthlyActiveUsers" (
    "id" TEXT NOT NULL,
    "yearMonth" TEXT NOT NULL,
    "userCount" INTEGER NOT NULL,
    "guildId" TEXT NOT NULL,

    CONSTRAINT "MonthlyActiveUsers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StickerCreation" (
    "id" TEXT NOT NULL,
    "stickerId" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "guildId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StickerCreation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Guild" (
    "id" TEXT NOT NULL,
    "guildId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leftAt" TIMESTAMP(3),
    "hasPremium" BOOLEAN NOT NULL DEFAULT false,
    "memberCount" INTEGER NOT NULL,

    CONSTRAINT "Guild_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StickerMetrics" (
    "id" TEXT NOT NULL,
    "stickerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "guildId" TEXT NOT NULL,
    "usedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StickerMetrics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CommandMetrics_guildId_commandName_idx" ON "CommandMetrics"("guildId", "commandName");

-- CreateIndex
CREATE INDEX "CommandMetrics_executedAt_idx" ON "CommandMetrics"("executedAt");

-- CreateIndex
CREATE UNIQUE INDEX "DailyActiveUsers_date_guildId_key" ON "DailyActiveUsers"("date", "guildId");

-- CreateIndex
CREATE UNIQUE INDEX "MonthlyActiveUsers_yearMonth_guildId_key" ON "MonthlyActiveUsers"("yearMonth", "guildId");

-- CreateIndex
CREATE UNIQUE INDEX "Guild_guildId_key" ON "Guild"("guildId");

-- AddForeignKey
ALTER TABLE "CommandMetrics" ADD CONSTRAINT "CommandMetrics_guildId_fkey" FOREIGN KEY ("guildId") REFERENCES "Guild"("guildId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StickerCreation" ADD CONSTRAINT "StickerCreation_guildId_fkey" FOREIGN KEY ("guildId") REFERENCES "Guild"("guildId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StickerMetrics" ADD CONSTRAINT "StickerMetrics_guildId_fkey" FOREIGN KEY ("guildId") REFERENCES "Guild"("guildId") ON DELETE RESTRICT ON UPDATE CASCADE;
