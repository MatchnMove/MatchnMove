import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "@/lib/password";

const prisma = new PrismaClient();

function isProductionEnvironment() {
  return (
    process.env.NODE_ENV === "production" ||
    process.env.RAILWAY_ENVIRONMENT_NAME === "production"
  );
}

async function seedPricingRule() {
  await prisma.pricingRule.upsert({
    where: { id: "default-rule" },
    update: {},
    create: {
      id: "default-rule",
      name: "Default lead pricing",
      baseLeadPrice: 2000,
      bedroomModifier: 1000,
      urgentModifier: 2000,
      distanceModifier: 2000
    }
  });
}

async function main() {
  await seedPricingRule();

  // The demo mover is a verified account with a login, so it must never be
  // created on the live site. Set ALLOW_DEMO_MOVER_SEED=true only on a
  // throwaway preview database.
  if (isProductionEnvironment() && process.env.ALLOW_DEMO_MOVER_SEED !== "true") {
    console.log("Seeded: default pricing rule. Skipped the demo mover in production.");
    return;
  }

  const seedPassword = process.env.SEED_MOVER_PASSWORD || randomBytes(18).toString("base64url");
  const pwd = await hashPassword(seedPassword);
  const now = new Date();
  const moverCompanyData = {
    companyName: "AKL Moving",
    businessDescription:
      "AKL Moving helps Auckland households and small businesses plan reliable local and regional moves with clear communication, careful loading, and practical move-day support.",
    nzbn: "9873670937863",
    nzbnVerificationStatus: "VERIFIED",
    nzbnVerifiedAt: now,
    nzbnRegisteredName: "AKL Moving",
    nzbnEntityStatus: "REGISTERED",
    nzbnVerificationSource: "SEED",
    nzbnVerificationError: null,
    yearsOperating: 5,
    logoUrl: "/images/movers/mover-partner-preview.svg",
    contactPerson: "Mark Henderson",
    phone: "+64 555 342 6578",
    authorizedRepresentativeName: "Mark Henderson",
    authorizedRepresentativeRole: "Owner",
    authorityDeclaredAt: now,
    serviceAreas: ["Auckland", "Wellington"],
  };

  const mover = await prisma.user.upsert({
    where: { email: "mover@matchnmove.co.nz" },
    update: {
      name: "Mark Henderson",
      emailVerifiedAt: now,
      role: "MOVER",
      moverCompany: {
        upsert: {
          update: moverCompanyData,
          create: moverCompanyData,
        },
      },
    },
    create: {
      email: "mover@matchnmove.co.nz",
      name: "Mark Henderson",
      passwordHash: pwd,
      emailVerifiedAt: now,
      role: "MOVER",
      moverCompany: {
        create: moverCompanyData,
      }
    },
    include: { moverCompany: true }
  });

  if (mover.moverCompany) {
    await prisma.moverDocument.deleteMany({ where: { moverCompanyId: mover.moverCompany.id } });
    await prisma.moverDocument.createMany({
      data: [
        {
          moverCompanyId: mover.moverCompany.id,
          type: "INSURANCE",
          fileName: "AKL Moving insurance certificate.pdf",
          mimeType: "application/pdf",
          fileSize: 18,
          fileUrl: "data:application/pdf;base64,JVBERi0xLjQKJUVPRg==",
          detectedMimeType: "application/pdf",
          scanStatus: "CLEAN",
          verificationStatus: "APPROVED",
          verificationNote: "Approved demo verification document.",
          reviewedAt: now,
          reviewedBy: "seed",
        },
        {
          moverCompanyId: mover.moverCompany.id,
          type: "NZBN_PROOF",
          fileName: "AKL Moving NZBN register extract.pdf",
          mimeType: "application/pdf",
          fileSize: 18,
          fileUrl: "data:application/pdf;base64,JVBERi0xLjQKJUVPRg==",
          detectedMimeType: "application/pdf",
          scanStatus: "CLEAN",
          verificationStatus: "APPROVED",
          verificationNote: "Approved demo NZBN proof.",
          reviewedAt: now,
          reviewedBy: "seed",
        },
      ],
    });
  }

  console.log("Seeded:", mover.email);
  if (!process.env.SEED_MOVER_PASSWORD) {
    console.log("New demo mover accounts get this generated password:", seedPassword);
  }
}

main().finally(async () => prisma.$disconnect());
