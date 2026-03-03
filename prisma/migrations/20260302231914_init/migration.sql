-- CreateTable
CREATE TABLE "AxieClass" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "namePt" TEXT,
    "role" TEXT,
    "position" TEXT,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AxiePart" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "partId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "namePt" TEXT,
    "type" TEXT NOT NULL,
    "typePt" TEXT,
    "classId" TEXT,
    "cardId" TEXT,
    "energy" INTEGER,
    "attack" INTEGER,
    "defense" INTEGER,
    "description" TEXT,
    "imageUrl" TEXT,
    "rarity" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "AxiePart_classId_fkey" FOREIGN KEY ("classId") REFERENCES "AxieClass" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "AxiePart_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "Card" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Card" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cardId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "namePt" TEXT,
    "energy" INTEGER NOT NULL,
    "attack" INTEGER NOT NULL DEFAULT 0,
    "defense" INTEGER NOT NULL DEFAULT 0,
    "abilityType" TEXT,
    "description" TEXT,
    "effectDetails" TEXT,
    "classId" TEXT,
    "partType" TEXT,
    "hasEvolution" BOOLEAN NOT NULL DEFAULT false,
    "evolutionData" TEXT,
    "imageUrl" TEXT,
    "rarity" TEXT,
    "metaScore" REAL,
    "usageRate" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Card_classId_fkey" FOREIGN KEY ("classId") REFERENCES "AxieClass" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Rune" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "runeId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "namePt" TEXT,
    "effectType" TEXT,
    "description" TEXT,
    "effectDetails" TEXT,
    "rarity" TEXT,
    "tier" INTEGER,
    "imageUrl" TEXT,
    "contractAddr" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Charm" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "charmId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "namePt" TEXT,
    "effectType" TEXT,
    "description" TEXT,
    "effectDetails" TEXT,
    "rarity" TEXT,
    "tier" INTEGER,
    "imageUrl" TEXT,
    "contractAddr" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TrackedAccount" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "roninAddress" TEXT NOT NULL,
    "nickname" TEXT,
    "lastScan" DATETIME,
    "axieCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TrackedAxie" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "axieId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "name" TEXT,
    "classId" TEXT,
    "stage" INTEGER NOT NULL DEFAULT 1,
    "hp" INTEGER,
    "speed" INTEGER,
    "skill" INTEGER,
    "morale" INTEGER,
    "mouthPart" TEXT,
    "eyesPart" TEXT,
    "earsPart" TEXT,
    "hornPart" TEXT,
    "backPart" TEXT,
    "tailPart" TEXT,
    "imageUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TrackedAxie_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "TrackedAccount" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TeamComposition" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "description" TEXT,
    "axie1Id" TEXT,
    "axie2Id" TEXT,
    "axie3Id" TEXT,
    "strategy" TEXT,
    "synergies" TEXT,
    "winRate" REAL,
    "gamesPlayed" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "AxieClass_name_key" ON "AxieClass"("name");

-- CreateIndex
CREATE UNIQUE INDEX "AxiePart_partId_key" ON "AxiePart"("partId");

-- CreateIndex
CREATE INDEX "AxiePart_type_idx" ON "AxiePart"("type");

-- CreateIndex
CREATE INDEX "AxiePart_classId_idx" ON "AxiePart"("classId");

-- CreateIndex
CREATE INDEX "AxiePart_name_idx" ON "AxiePart"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Card_cardId_key" ON "Card"("cardId");

-- CreateIndex
CREATE INDEX "Card_classId_idx" ON "Card"("classId");

-- CreateIndex
CREATE INDEX "Card_energy_idx" ON "Card"("energy");

-- CreateIndex
CREATE INDEX "Card_metaScore_idx" ON "Card"("metaScore");

-- CreateIndex
CREATE UNIQUE INDEX "Rune_runeId_key" ON "Rune"("runeId");

-- CreateIndex
CREATE UNIQUE INDEX "Charm_charmId_key" ON "Charm"("charmId");

-- CreateIndex
CREATE UNIQUE INDEX "TrackedAccount_roninAddress_key" ON "TrackedAccount"("roninAddress");

-- CreateIndex
CREATE UNIQUE INDEX "TrackedAxie_axieId_key" ON "TrackedAxie"("axieId");

-- CreateIndex
CREATE INDEX "TrackedAxie_accountId_idx" ON "TrackedAxie"("accountId");

-- CreateIndex
CREATE INDEX "TrackedAxie_classId_idx" ON "TrackedAxie"("classId");
