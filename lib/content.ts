// lib/content.ts
// Functions for reading and writing content per category in PostgreSQL
// via Prisma (src/prisma/contract.prisma). Most categories are singleton
// rows (one per category, arrays stored as JSON columns). Fleet vehicles
// are stored as individual rows in the Vehicle table.

import { db } from "@/src/prisma/db";
import { validateCategory } from "@/lib/validation";
import type {
  AllContent,
  StatisticsData,
  TestimonialsData,
  ServicesData,
  RegistrationData,
  ContactData,
  FleetData,
  FaqData,
  LegalData,
} from "@/types/content";

/** Valid content categories */
export const VALID_CATEGORIES = [
  "statistics",
  "testimonials",
  "services",
  "registration",
  "contact",
  "fleet",
  "faq",
  "terms",
  "privacy",
] as const;

export type ContentCategory = (typeof VALID_CATEGORIES)[number];

/** Map category name to its Prisma model */
type CategoryModelMap = Record<
  ContentCategory,
  | "Statistics"
  | "Testimonials"
  | "Services"
  | "Registration"
  | "Contact"
  | "Legal"
  | "Vehicle"
  | "Faq"
>;

type CategoryDataMap = {
  statistics: StatisticsData;
  testimonials: TestimonialsData;
  services: ServicesData;
  registration: RegistrationData;
  contact: ContactData;
  fleet: FleetData;
  faq: FaqData;
  terms: LegalData;
  privacy: LegalData;
};

const categoryModel: CategoryModelMap = {
  statistics: "Statistics",
  testimonials: "Testimonials",
  services: "Services",
  registration: "Registration",
  contact: "Contact",
  terms: "Legal",
  privacy: "Legal",
  fleet: "Vehicle",
  faq: "Faq",
};

/**
 * Check if a string is a valid content category.
 */
export function isValidCategory(category: string): category is ContentCategory {
  return VALID_CATEGORIES.includes(category as ContentCategory);
}

/**
 * Primitive JSON column helper: columns of type Json come back from the
 * database as objects or strings, so normalize to unknown objects.
 */
function asObject(value: unknown): Record<string, unknown> {
  if (typeof value === "string") {
    const parsed: unknown = JSON.parse(value);

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }

    return {};
  }

  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  return [];
}

/**
 * Drop null/undefined values so the data matches schemas where optional
 * fields are not nullable (e.g. fleet vehicles read back from the DB).
 */
function stripNullValues(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripNullValues);

  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};

    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val === null || val === undefined) continue;
      out[key] = stripNullValues(val);
    }

    return out;
  }

  return value;
}

interface SingletonRow {
  id: number;
  [key: string]: unknown;
}

/** Loose structural type for the models in db.orm.public. */
interface ContentTable {
  all: () => Promise<SingletonRow[]>;
  create: (data: Record<string, unknown>) => Promise<unknown>;
  update: (data: Record<string, unknown>) => Promise<unknown>;
  deleteAll: () => Promise<void>;
}

/** Access the ORM models as a plain record of tables. */
function ormTables(): Record<string, ContentTable> {
  return db.orm.public as unknown as Record<string, ContentTable>;
}

/**
 * Read the singleton row of a category's table.
 */
async function readSingleton(model: string): Promise<SingletonRow | null> {
  const table = ormTables()[model];

  if (!table) {
    throw new Error(`No Prisma model registered for "${model}"`);
  }

  const rows = await table.all();
  return rows?.[0] ?? null;
}

/**
 * Upsert the singleton row of a category's table.
 */
async function upsertSingleton(
  model: keyof typeof db.orm.public,
  data: Record<string, unknown>,
): Promise<void> {
  const existing = await readSingleton(model);
  const table = ormTables()[model];

  if (existing) {
    await table.update({ id: existing.id, ...data });
  } else {
    await table.create(data);
  }
}

/**
 * Read a single category's data from the database.
 *
 * @throws Error if category invalid or data not found
 */
export async function readCategory<T extends ContentCategory>(
  category: T,
): Promise<CategoryDataMap[T]> {
  if (!isValidCategory(category)) {
    throw new Error(`Invalid category: ${category}`);
  }

  const model = categoryModel[category];
  const row = await readSingleton(model);

  if (!row) {
    throw new Error(`Data not found for category "${category}"`);
  }

  if (category === "fleet") {
    // Fleet is stored as individual Vehicle rows.
    const vehicles = await ormTables().Vehicle.all();
    const list = asArray(vehicles).map((v) => stripNullValues(v)) as unknown;

    return {
      vehicles: asArray(list),
    } as unknown as CategoryDataMap[T];
  }

  if (category === "terms" || category === "privacy") {
    // Legal is stored in one row per category.
    const all = (await ormTables().Legal.all()) as unknown as Array<{
      category: string;
      updatedAt: string;
      sections: unknown;
    }>;

    const legal = all?.find((r) => r.category === category);

    if (!legal) {
      throw new Error(`Data not found for category "${category}"`);
    }

    return {
      updatedAt: legal.updatedAt,
      sections: asArray(legal.sections),
    } as unknown as CategoryDataMap[T];
  }

  if (category === "registration") {
    return {
      steps: asArray(row.steps as unknown[]),
      estimateMinutes: row.estimateMinutes,
    } as unknown as CategoryDataMap[T];
  }

  if (category === "contact") {
    const contact: Record<string, unknown> = {};

    for (const key of [
      "whatsappUrl",
      "phone",
      "address",
      "footerDescription",
      "heroDescription",
      "heroImageUrl",
      "appMockupUrl",
      "homeAboutText",
      "homeAboutPoints",
      "aboutParagraphs",
      "commitments",
      "heroHeadlines",
      "heroSubheadlines",
      "heroImageUrls",
      "heroBadges",
      "heroSettings",
      "homeSectionSettings",
    ]) {
      // Optional columns may be null — keep them absent.
      if (row[key] !== undefined && row[key] !== null) {
        contact[key] = row[key];
      }
    }

    // Contact schema stores socialMedia as { instagram, facebook } strings.
    contact.socialMedia = {
      instagram: (row.instagram as string) || "",
      facebook: (row.facebook as string) || "",
    };

    return contact as unknown as CategoryDataMap[T];
  }

  if (category === "services") {
    return {
      services: asArray(row.services),
      advantages: asArray(row.advantages),
    } as unknown as CategoryDataMap[T];
  }

  if (category === "faq") {
    // Rows store items either as a bare array (legacy) or as { items: [...] };
    // the public type is always FaqData = { items: [...] }.
    const columnValue = row.items;

    const items = Array.isArray(columnValue)
      ? asArray(columnValue)
      : asArray(asObject(columnValue).items);

    return {
      items,
    } as unknown as CategoryDataMap[T];
  }

  if (category === "testimonials") {
    // Support both a bare array and an object containing { items: [...] }.
    const columnValue = row.items;

    // Format utama: kolom items berisi array langsung.
    if (Array.isArray(columnValue)) {
      return {
        items: columnValue,
      } as unknown as CategoryDataMap[T];
    }

    // Format lama: kolom items berisi object { items: [...] }.
    if (columnValue && typeof columnValue === "object") {
      const testimonialData = asObject(columnValue);

      return {
        items: asArray(testimonialData.items),
      } as unknown as CategoryDataMap[T];
    }

    // Fallback jika struktur lama menyimpan items di row.
    return {
      items: asArray(asObject(row).items),
    } as unknown as CategoryDataMap[T];
  }

  // Statistics: JSON column holds the data object.
  return asObject(row.items ?? row) as unknown as CategoryDataMap[T];
}

/**
 * Replace a category's data in the database.
 */
export async function writeCategory<T extends ContentCategory>(
  category: T,
  data: unknown,
): Promise<{ success: true; data: CategoryDataMap[T] }> {
  if (!isValidCategory(category)) {
    throw new Error(`Invalid category: ${category}`);
  }

  const validationResult = validateCategory(category, data);

  if (!validationResult.success) {
    const messages = validationResult.error.issues.map(
      (issue: { message: string; path: (string | number)[] }) =>
        `${issue.path.join(".")}: ${issue.message}`,
    );

    throw new Error(
      `Validation failed for category "${category}": ${messages.join(", ")}`,
    );
  }

  const validated = validationResult.data as Record<string, unknown>;

  if (category === "fleet") {
    await writeVehicles(stripNullValues(validated.vehicles) as unknown);

    return {
      success: true,
      data: validated as unknown as CategoryDataMap[T],
    };
  }

  await upsertSingleton(
    categoryModel[category],
    buildRowForCategory(category, validated),
  );

  return {
    success: true,
    data: validated as unknown as CategoryDataMap[T],
  };
}

/**
 * Map validated category data to the database row columns.
 * JSON columns (arrays/objects) are kept as-is.
 */
function buildRowForCategory(
  category: Exclude<ContentCategory, "fleet">,
  data: Record<string, unknown>,
): Record<string, unknown> {
  if (category === "registration") {
    const { steps, estimateMinutes } = data as unknown as RegistrationData;

    return {
      steps,
      estimateMinutes,
    };
  }

  if (category === "contact") {
    const contact = data as unknown as ContactData;

    return {
      whatsappUrl: contact.whatsappUrl,
      phone: contact.phone,
      address: contact.address,
      footerDescription: contact.footerDescription ?? undefined,
      instagram: contact.socialMedia?.instagram ?? null,
      facebook: contact.socialMedia?.facebook ?? null,

      // Optional fields: keep undefined (not null).
      heroDescription: contact.heroDescription ?? undefined,
      heroImageUrl: contact.heroImageUrl ?? undefined,
      appMockupUrl: contact.appMockupUrl ?? undefined,
      homeAboutText: contact.homeAboutText ?? undefined,
      homeAboutPoints: contact.homeAboutPoints ?? undefined,
      aboutParagraphs: contact.aboutParagraphs ?? undefined,
      commitments: contact.commitments ?? undefined,
      heroHeadlines: contact.heroHeadlines ?? undefined,
      heroSubheadlines: contact.heroSubheadlines ?? undefined,
      heroImageUrls: contact.heroImageUrls ?? undefined,
      heroBadges: contact.heroBadges ?? undefined,
      heroSettings: contact.heroSettings ?? undefined,
      homeSectionSettings: contact.homeSectionSettings ?? undefined,
    };
  }

  if (category === "statistics") return data;

  if (category === "testimonials") return data;

  if (category === "services") {
    const { services, advantages } = data as unknown as ServicesData;

    return {
      services,
      advantages,
    };
  }

  if (category === "faq") return data;

  if (category === "terms" || category === "privacy") {
    const { updatedAt, sections } = data as unknown as LegalData;

    return {
      category,
      updatedAt,
      sections,
    };
  }

  return data;
}

/**
 * Read all content categories and return a combined AllContent object.
 *
 * @throws Error if any category data is missing
 */
export async function readAllContent(): Promise<AllContent> {
  const [
    statistics,
    testimonials,
    services,
    registration,
    contact,
    fleet,
    faq,
    terms,
    privacy,
  ] = await Promise.all([
    readCategory("statistics"),
    readCategory("testimonials"),
    readCategory("services"),
    readCategory("registration"),
    readCategory("contact"),
    readCategory("fleet"),
    readCategory("faq"),
    readCategory("terms"),
    readCategory("privacy"),
  ]);

  return {
    statistics,
    testimonials,
    services,
    registration,
    contact,
    fleet,
    faq,
    terms,
    privacy,
  };
}

/**
 * Replace the Vehicle table with the given vehicles (CMS real CRUD).
 */
export async function writeVehicles(vehicles: unknown): Promise<void> {
  const list = asArray<Record<string, unknown>>(vehicles);
  const vehicleTable = ormTables().Vehicle;

  await vehicleTable.deleteAll();

  for (const vehicle of list) {
    await vehicleTable.create(vehicle);
  }
}
