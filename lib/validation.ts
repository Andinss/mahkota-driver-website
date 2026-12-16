import { z } from "zod";

// ============================================
// Statistics
// ============================================
export const statisticsSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string(),
        label: z.string().min(1).max(30),
        value: z.number().min(0),
        suffix: z.string(),
        decimals: z.number().optional(),
      }),
    )
    .length(3),
});

// ============================================
// Testimonials
// ============================================
export const testimonialsSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      name: z.string().min(1),
      description: z.string().optional(),
      photoUrl: z.string().nullable(),
      quote: z.string().min(1),
      rating: z.number().int().min(1).max(5),
    }),
  ),
});

// ============================================
// Services
// ============================================
export const servicesSchema = z.object({
  services: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().min(1),
        description: z.string().max(150),
        iconAlt: z.string().min(1),
      }),
    )
    .min(3),

  advantages: z
    .array(
      z.object({
        id: z.string(),
        title: z.string().min(1),
        description: z.string().max(120),
        iconAlt: z.string().optional(),
      }),
    )
    .min(3),
});

// ============================================
// Registration
// ============================================
export const registrationSchema = z
  .object({
    steps: z
      .array(
        z.object({
          id: z.string(),
          order: z.number().int(),
          title: z.string().min(1),
          description: z.string().min(1),
        }),
      )
      .min(3)
      .max(6),

    estimateMinutes: z.number().int().min(5).max(15),
  })
  .check((payload) => {
    const orders = payload.value.steps.map((s) => s.order);
    const uniqueOrders = new Set(orders);

    if (uniqueOrders.size !== orders.length) {
      payload.issues.push({
        code: "custom",
        message: "Step orders must be unique",
        path: ["steps"],
        input: payload.value.steps,
      });
    }
  });

// ============================================
// Shared URL Validation
// ============================================
const safeHrefSchema = z
  .string()
  .min(1)
  .max(300)
  .refine(
    (value) =>
      value.startsWith("/") ||
      /^https?:\/\//i.test(value) ||
      /^tel:/i.test(value) ||
      /^mailto:/i.test(value),
    "Tautan harus berupa URL relatif, HTTP(S), telepon, atau email.",
  );

// ============================================
// Hero Settings
// ============================================
export const heroSettingsSchema = z.object({
  cta: z.object({
    primaryLabel: z.string().min(1).max(60),
    primaryHref: safeHrefSchema,
    secondaryLabel: z.string().min(1).max(60),
    secondaryHref: safeHrefSchema,
  }),

  benefits: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1).max(60),
        description: z.string().min(1).max(120),
      }),
    )
    .length(3),
});

// ============================================
// Home Section Settings
// ============================================
const sectionCopySchema = z.object({
  eyebrow: z.string().max(80).optional(),
  title: z.string().min(1).max(150),
  titleHighlight: z.string().max(100).optional(),
  description: z.string().max(500),
  ctaLabel: z.string().max(60).optional(),
  ctaHref: safeHrefSchema.optional(),
});

// ============================================
// Site Settings (identitas, SEO, data bisnis)
// ============================================
export const siteSettingsSchema = z.object({
  brandName: z.string().min(1).max(60).optional(),
  legalName: z.string().min(1).max(120).optional(),
  tagline: z.string().min(1).max(60).optional(),
  navCtaLabel: z.string().min(1).max(40).optional(),
  footerFollowText: z.string().min(1).max(200).optional(),

  waMessage: z.string().min(1).max(300).optional(),
  fleetWaMessage: z.string().min(1).max(300).optional(),

  seoTitle: z.string().min(1).max(70).optional(),
  seoDescription: z.string().min(1).max(300).optional(),
  seoKeywords: z.array(z.string().min(1).max(60)).max(20).optional(),

  priceRange: z.string().min(1).max(60).optional(),
  addressLocality: z.string().min(1).max(80).optional(),
  addressRegion: z.string().min(1).max(80).optional(),
  postalCode: z.string().min(1).max(10).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export const aboutPageSettingsSchema = z.object({
  sidebarPoints: z.array(z.string().min(1).max(120)).max(6).optional(),
  ctaTitle: z.string().min(1).max(120).optional(),
  ctaText: z.string().min(1).max(300).optional(),
});

export const faqPageSettingsSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  titleHighlight: z.string().max(100).optional(),
  description: z.string().min(1).max(300).optional(),
  ctaTitle: z.string().min(1).max(100).optional(),
  ctaText: z.string().min(1).max(300).optional(),
});

export const homeSectionSettingsSchema = z.object({
  services: sectionCopySchema.optional(),
  advantages: sectionCopySchema.optional(),
  fleet: sectionCopySchema.optional(),
  testimonials: sectionCopySchema.optional(),
  registration: sectionCopySchema.optional(),
  contact: sectionCopySchema.optional(),
  mapsUrl: safeHrefSchema.optional(),
  site: siteSettingsSchema.optional(),
  aboutPage: aboutPageSettingsSchema.optional(),
  faqPage: faqPageSettingsSchema.optional(),
});

// ============================================
// Contact
// ============================================
export const contactSchema = z.object({
  whatsappUrl: z.string().min(1),
  phone: z.string().min(1),
  address: z.string().min(1),
  footerDescription: z.string().max(500).optional(),

  socialMedia: z.object({
    instagram: z.string().nullable(),
    facebook: z.string().nullable(),
  }),

  heroDescription: z.string().optional(),
  heroImageUrl: z.string().optional(),
  appMockupUrl: z.string().optional(),

  homeAboutText: z.string().optional(),
  homeAboutPoints: z.array(z.string()).optional(),
  aboutParagraphs: z.array(z.string()).optional(),

  commitments: z
    .array(
      z.object({
        title: z.string(),
        description: z.string(),
      }),
    )
    .optional(),

  heroHeadlines: z.array(z.string().min(1)).min(3).optional(),
  heroSubheadlines: z.array(z.string()).optional(),
  heroImageUrls: z.array(z.string().max(2048)).optional(),
  heroBadges: z.array(z.string().max(100)).optional(),

  // Pengaturan Hero lama tetap opsional.
  heroSettings: heroSettingsSchema.optional(),

  // Pengaturan judul, deskripsi, dan CTA section beranda.
  homeSectionSettings: homeSectionSettingsSchema.optional(),
});

// ============================================
// Fleet
// ============================================
export const fleetSchema = z.object({
  vehicles: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().min(1),
        year: z.number().int().min(2000).max(2030),
        capacity: z.number().int().min(1).max(20),
        transmission: z.enum(["manual", "matic"]),
        imageUrl: z.string().optional(),
        isBestSeller: z.boolean().optional(),
        price: z.number().min(0).optional(),
        joinFee: z.number().min(0).optional(),
        description: z.string().optional(),
        features: z.array(z.string()).optional(),
      }),
    )
    .min(1),
});

// ============================================
// FAQ
// ============================================
export const faqSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string(),
        question: z.string().min(1),
        answer: z.string().min(1),
      }),
    )
    .min(1),
});

// ============================================
// Legal
// ============================================
const legalSchema = z.object({
  updatedAt: z.string().min(1),
  sections: z
    .array(
      z.object({
        id: z.string(),
        title: z.string().min(1),
        body: z.string().min(1),
      }),
    )
    .min(1),
});

export const termsSchema = legalSchema;
export const privacySchema = legalSchema;

// ============================================
// Category validation
// ============================================
const schemas: Record<string, z.ZodType> = {
  statistics: statisticsSchema,
  testimonials: testimonialsSchema,
  services: servicesSchema,
  registration: registrationSchema,
  contact: contactSchema,
  fleet: fleetSchema,
  faq: faqSchema,
  terms: termsSchema,
  privacy: privacySchema,
};

export type ValidationResult<T = unknown> =
  | { success: true; data: T }
  | {
      success: false;
      error: {
        issues: Array<{
          message: string;
          path: (string | number)[];
        }>;
      };
    };

export function validateCategory(
  category: string,
  data: unknown,
): ValidationResult {
  const schema = Object.prototype.hasOwnProperty.call(schemas, category)
    ? schemas[category]
    : undefined;

  if (!schema) {
    return {
      success: false,
      error: {
        issues: [
          {
            message: `Invalid category: ${category}`,
            path: [],
          },
        ],
      },
    };
  }

  const result = schema.safeParse(data);

  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  }

  return {
    success: false,
    error: {
      issues: result.error.issues.map((issue) => ({
        message: issue.message,
        path: issue.path as (string | number)[],
      })),
    },
  };
}
