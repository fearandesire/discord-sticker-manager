-- CreateEnum
CREATE TYPE "GlobalMetadataKeys" AS ENUM ('GMETA_CREATE_STICKER_MSG', 'GMETA_EDIT_STICKER_MSG', 'GMETA_DELETE_STICKER_MSG', 'GMETA_GLOBAL_MSG');

-- CreateTable
CREATE TABLE "GuildConfig" (
    "id" TEXT NOT NULL,
    "guildId" TEXT NOT NULL,
    "logsChannelId" TEXT,

    CONSTRAINT "GuildConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GlobalMetadata" (
    "id" TEXT NOT NULL,
    "key" "GlobalMetadataKeys" NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "GlobalMetadata_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GuildConfig_guildId_key" ON "GuildConfig"("guildId");

-- CreateIndex
CREATE UNIQUE INDEX "GlobalMetadata_key_key" ON "GlobalMetadata"("key");

-- AddForeignKey
ALTER TABLE "GuildConfig" ADD CONSTRAINT "GuildConfig_guildId_fkey" FOREIGN KEY ("guildId") REFERENCES "Guild"("guildId") ON DELETE RESTRICT ON UPDATE CASCADE;
