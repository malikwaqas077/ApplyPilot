-- CreateTable
CREATE TABLE "DiscoveredJob" (
    "id" SERIAL NOT NULL,
    "university" TEXT,
    "jobTitle" TEXT NOT NULL,
    "partnerCompany" TEXT,
    "portalUrl" TEXT NOT NULL,
    "vacancyId" TEXT,
    "jobsAcUkUrl" TEXT,
    "closingDate" TIMESTAMP(3),
    "salary" TEXT,
    "duration" TEXT,
    "location" TEXT,
    "jobDescription" TEXT,
    "status" TEXT NOT NULL DEFAULT 'discovered',
    "portalLoginId" INTEGER,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DiscoveredJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PortalLogin" (
    "id" SERIAL NOT NULL,
    "portalName" TEXT NOT NULL,
    "portalUrl" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordEnc" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PortalLogin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DiscoveredJob_status_idx" ON "DiscoveredJob"("status");

-- CreateIndex
CREATE INDEX "DiscoveredJob_vacancyId_idx" ON "DiscoveredJob"("vacancyId");

-- AddForeignKey
ALTER TABLE "DiscoveredJob" ADD CONSTRAINT "DiscoveredJob_portalLoginId_fkey" FOREIGN KEY ("portalLoginId") REFERENCES "PortalLogin"("id") ON DELETE SET NULL ON UPDATE CASCADE;
