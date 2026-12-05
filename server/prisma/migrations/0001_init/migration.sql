-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SURVIVOR', 'PROVIDER_STAFF', 'ADMIN');

-- CreateEnum
CREATE TYPE "Language" AS ENUM ('am', 'en');

-- CreateEnum
CREATE TYPE "ServiceCategory" AS ENUM ('LEGAL', 'HEALTHCARE', 'PSYCHOSOCIAL', 'PROTECTION');

-- CreateEnum
CREATE TYPE "AgeRange" AS ENUM ('UNDER_18', 'AGE_18_24', 'AGE_25_34', 'AGE_35_44', 'AGE_45_54', 'AGE_55_PLUS');

-- CreateEnum
CREATE TYPE "SafeContactMethod" AS ENUM ('NONE', 'PHONE', 'SMS', 'EMAIL', 'IN_PERSON');

-- CreateEnum
CREATE TYPE "AccessibilityNeed" AS ENUM ('VISION', 'HEARING', 'MOBILITY', 'COGNITIVE', 'SPEECH', 'LOW_LITERACY');

-- CreateEnum
CREATE TYPE "IssueType" AS ENUM ('PHYSICAL', 'SEXUAL', 'PSYCHOLOGICAL', 'ECONOMIC', 'HARMFUL_TRADITIONAL_PRACTICE', 'ONLINE_ABUSE', 'OTHER');

-- CreateEnum
CREATE TYPE "PreviousReport" AS ENUM ('NONE', 'POLICE', 'OTHER');

-- CreateEnum
CREATE TYPE "IssueStatus" AS ENUM ('ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ReportPurpose" AS ENUM ('DOCUMENTATION', 'LEGAL_COMPLAINT', 'PROTECTION_ORDER', 'OTHER');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('DRAFT', 'READY', 'REFERRED');

-- CreateEnum
CREATE TYPE "ProviderType" AS ENUM ('ORGANIZATION', 'INDIVIDUAL');

-- CreateEnum
CREATE TYPE "SubmissionMode" AS ENUM ('PARTNER_DASHBOARD', 'MANUAL');

-- CreateEnum
CREATE TYPE "AgreementStatus" AS ENUM ('NONE', 'RECORDED');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "BriefVersion" AS ENUM ('NONE', 'AI_ENHANCED', 'STRUCTURED_ORIGINAL');

-- CreateEnum
CREATE TYPE "ReferralStatus" AS ENUM ('SENT', 'PENDING_MANUAL_DELIVERY', 'DELIVERED_MANUALLY', 'RECEIVED', 'IN_REVIEW', 'SUPPORT_ARRANGED', 'UNABLE_TO_ASSIST', 'CLOSED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "ConsentStatus" AS ENUM ('GRANTED', 'WITHDRAWN');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "alias" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "preferredLanguage" "Language" NOT NULL DEFAULT 'en',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "email" TEXT,
    "providerId" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SurvivorProfile" (
    "userId" TEXT NOT NULL,
    "fullName" TEXT,
    "ageRange" "AgeRange",
    "region" TEXT,
    "city" TEXT,
    "preferredLanguage" "Language" NOT NULL DEFAULT 'en',
    "safeContactMethod" "SafeContactMethod",
    "safeContactDetail" TEXT,
    "safeContactTime" TEXT,
    "accessibilityNeeds" "AccessibilityNeed"[],
    "supportNeeds" "ServiceCategory"[],
    "anonymity" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SurvivorProfile_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "CaseIssue" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "issueType" "IssueType" NOT NULL,
    "occurredOn" DATE,
    "occurredPeriodNote" TEXT,
    "isOngoing" BOOLEAN NOT NULL,
    "incidentRegion" TEXT,
    "incidentCity" TEXT,
    "incidentPlaceNote" TEXT,
    "perpetratorRelationship" TEXT,
    "perpetratorDetails" TEXT,
    "narrative" TEXT NOT NULL,
    "healthConcern" BOOLEAN,
    "healthConcernNote" TEXT,
    "previousReport" "PreviousReport",
    "previousReportNote" TEXT,
    "witnessesNote" TEXT,
    "desiredOutcomes" TEXT[],
    "anonymity" JSONB NOT NULL DEFAULT '{}',
    "status" "IssueStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CaseIssue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "issueId" TEXT NOT NULL,
    "purpose" "ReportPurpose"[],
    "evidenceAvailable" TEXT[],
    "previousLegalAction" TEXT,
    "urgency" TEXT,
    "additionalStatement" TEXT,
    "legalSupportRequested" BOOLEAN NOT NULL DEFAULT false,
    "status" "ReportStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Provider" (
    "id" TEXT NOT NULL,
    "type" "ProviderType" NOT NULL,
    "name" TEXT NOT NULL,
    "categories" "ServiceCategory"[],
    "description" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "addressNote" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "contactChannels" JSONB NOT NULL,
    "workingHours" JSONB NOT NULL,
    "languages" "Language"[],
    "issueTypesServed" "IssueType"[],
    "legalFocus" TEXT[],
    "intakeRequirements" TEXT,
    "isVolunteer" BOOLEAN NOT NULL DEFAULT false,
    "submissionMode" "SubmissionMode" NOT NULL DEFAULT 'PARTNER_DASHBOARD',
    "agreementStatus" "AgreementStatus" NOT NULL DEFAULT 'NONE',
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Provider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationDocument" (
    "id" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "storedPath" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Referral" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "category" "ServiceCategory" NOT NULL,
    "issueId" TEXT NOT NULL,
    "reportId" TEXT,
    "consentId" TEXT NOT NULL,
    "submissionMode" "SubmissionMode" NOT NULL,
    "payload" TEXT NOT NULL,
    "briefVersion" "BriefVersion" NOT NULL DEFAULT 'NONE',
    "status" "ReferralStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Referral_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsentRecord" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "fieldsShared" TEXT[],
    "wordingVersion" TEXT NOT NULL,
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "withdrawnAt" TIMESTAMP(3),
    "status" "ConsentStatus" NOT NULL DEFAULT 'GRANTED',

    CONSTRAINT "ConsentRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferralUpdate" (
    "id" TEXT NOT NULL,
    "referralId" TEXT NOT NULL,
    "actorUserId" TEXT,
    "status" "ReferralStatus" NOT NULL,
    "messageToSurvivor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReferralUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" TEXT NOT NULL,
    "actorUserId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_alias_key" ON "User"("alias");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "CaseIssue_userId_idx" ON "CaseIssue"("userId");

-- CreateIndex
CREATE INDEX "Report_userId_idx" ON "Report"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Referral_consentId_key" ON "Referral"("consentId");

-- CreateIndex
CREATE INDEX "Referral_userId_idx" ON "Referral"("userId");

-- CreateIndex
CREATE INDEX "Referral_providerId_idx" ON "Referral"("providerId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SurvivorProfile" ADD CONSTRAINT "SurvivorProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseIssue" ADD CONSTRAINT "CaseIssue_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "CaseIssue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationDocument" ADD CONSTRAINT "VerificationDocument_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Referral" ADD CONSTRAINT "Referral_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Referral" ADD CONSTRAINT "Referral_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Referral" ADD CONSTRAINT "Referral_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "CaseIssue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Referral" ADD CONSTRAINT "Referral_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Referral" ADD CONSTRAINT "Referral_consentId_fkey" FOREIGN KEY ("consentId") REFERENCES "ConsentRecord"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsentRecord" ADD CONSTRAINT "ConsentRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsentRecord" ADD CONSTRAINT "ConsentRecord_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralUpdate" ADD CONSTRAINT "ReferralUpdate_referralId_fkey" FOREIGN KEY ("referralId") REFERENCES "Referral"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralUpdate" ADD CONSTRAINT "ReferralUpdate_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

