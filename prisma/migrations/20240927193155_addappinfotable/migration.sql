-- CreateTable
CREATE TABLE "AppInfo" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "homepage" TEXT NOT NULL,

    CONSTRAINT "AppInfo_pkey" PRIMARY KEY ("id")
);
