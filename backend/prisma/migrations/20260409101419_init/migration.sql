-- CreateTable
CREATE TABLE "CandidateProfile" (
    "id" SERIAL NOT NULL,
    "title" TEXT,
    "firstName" TEXT,
    "lastName" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "city" TEXT,
    "county" TEXT,
    "postcode" TEXT,
    "country" TEXT,
    "dob" TEXT,
    "gender" TEXT,
    "genderSameAsBirth" BOOLEAN DEFAULT true,
    "nationality" TEXT,
    "maritalStatus" TEXT,
    "sexualOrientation" TEXT,
    "religion" TEXT,
    "ethnicity" TEXT,
    "niNumber" TEXT,
    "disability" BOOLEAN DEFAULT false,
    "rightToWork" TEXT,
    "requiresSponsorship" BOOLEAN DEFAULT false,
    "cvJson" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CandidateProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Referee" (
    "id" SERIAL NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 1,
    "title" TEXT,
    "name" TEXT,
    "jobTitle" TEXT,
    "organisation" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "city" TEXT,
    "postcode" TEXT,
    "country" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Referee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppliedJob" (
    "id" SERIAL NOT NULL,
    "university" TEXT,
    "jobTitle" TEXT,
    "partnerCompany" TEXT,
    "portalUrl" TEXT,
    "vacancyId" TEXT,
    "appRefNumber" TEXT,
    "submittedDate" TIMESTAMP(3),
    "closingDate" TIMESTAMP(3),
    "salary" TEXT,
    "duration" TEXT,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'submitted',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppliedJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Instruction" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "hint" TEXT,
    "content" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Instruction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppSetting" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT,

    CONSTRAINT "AppSetting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Instruction_key_key" ON "Instruction"("key");

-- CreateIndex
CREATE UNIQUE INDEX "AppSetting_key_key" ON "AppSetting"("key");
