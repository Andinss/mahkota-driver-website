// scripts/seed-content.mts
// One-off: insert data/*.json into the PostgreSQL tables.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { db } from "../src/prisma/db";

const root = process.cwd();

async function readJson(file: string): Promise<Record<string, unknown>> {
  return JSON.parse(await readFile(path.join(root, "data", file), "utf-8")) as Record<string, unknown>;
}

type SeedTable = {
  deleteAll: () => Promise<void>;
  create: (data: Record<string, unknown>) => Promise<unknown>;
};
const s = db.orm.public as unknown as Record<string, SeedTable>;

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

// Wipe existing rows first.
for (const model of [
  "Vehicle",
  "Legal",
  "Statistics",
  "Testimonials",
  "Services",
  "Registration",
  "Contact",
  "Faq",
] as const) {
  await s[model].deleteAll();
}

await s.Statistics.create({ items: await readJson("statistics.json") });
await s.Testimonials.create({ items: await readJson("testimonials.json") });

const services = await readJson("services.json");
await s.Services.create({
  services: asArray(services.services),
  advantages: asArray(services.advantages),
});

await s.Registration.create(await readJson("registration.json"));

const contact = await readJson("contact.json");
const socialMedia = contact.socialMedia as { instagram?: string; facebook?: string } | undefined;
await s.Contact.create({
  whatsappUrl: String(contact.whatsappUrl),
  phone: String(contact.phone),
  address: String(contact.address),
  instagram: socialMedia?.instagram ?? null,
  facebook: socialMedia?.facebook ?? null,
  heroDescription: (contact.heroDescription as string) ?? null,
  heroImageUrl: (contact.heroImageUrl as string) ?? null,
  appMockupUrl: (contact.appMockupUrl as string) ?? null,
  homeAboutText: (contact.homeAboutText as string) ?? null,
  homeAboutPoints: asArray(contact.homeAboutPoints),
  aboutParagraphs: asArray(contact.aboutParagraphs),
  commitments: asArray(contact.commitments),
  heroHeadlines: asArray(contact.heroHeadlines),
  heroSubheadlines: asArray(contact.heroSubheadlines),
});

for (const vehicle of asArray((await readJson("fleet.json")).vehicles)) {
  await s.Vehicle.create(vehicle as Record<string, unknown>);
}

await s.Faq.create({ items: await readJson("faq.json") });

for (const category of ["terms", "privacy"] as const) {
  const data = (await readJson(`${category}.json`)) as {
    updatedAt: string;
    sections: unknown;
  };
  await s.Legal.create({
    category,
    updatedAt: data.updatedAt,
    sections: data.sections,
  });
}

console.log("Seed selesai.");
