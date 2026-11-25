// tests/content.test.ts
// Unit tests for content read/write functions (PostgreSQL via Prisma)

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readCategory, writeCategory, readAllContent, writeVehicles } from '@/lib/content';
import { db } from '@/src/prisma/db';

vi.mock('@/src/prisma/db', () => ({
  db: { orm: { public: {} } },
}));

type MockTable = {
  all: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  deleteAll: ReturnType<typeof vi.fn>;
};
const publicAny = db.orm.public as unknown as Record<string, MockTable>;

function mockTable(name: string, implementation: Partial<MockTable> = {}) {
  publicAny[name] = {
    all: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    deleteAll: vi.fn(),
    ...implementation,
  } as MockTable;
}

const validStatistics = {
  items: [
    { id: 'stat-1', label: 'Driver', value: 500, suffix: '+' },
    { id: 'stat-2', label: 'Armada', value: 350, suffix: '+' },
    { id: 'stat-3', label: 'Kepuasan', value: 4.8, suffix: '/5', decimals: 1 },
  ],
};

const validContact = {
  whatsappUrl: 'https://wa.me/6281234567890',
  phone: '+62 812-3456-7890',
  address: 'Jl. Raya Mahkota No. 123',
  socialMedia: { instagram: null, facebook: null },
};

beforeEach(() => {
  for (const key of Object.keys(publicAny)) delete publicAny[key];
});

describe('readCategory', () => {
  it('should read statistics from the Statistics table', async () => {
    mockTable('Statistics', { all: vi.fn().mockResolvedValue([{ id: 1, items: validStatistics }]) });

    const result = await readCategory('statistics');
    expect(result).toEqual(validStatistics);
    expect(publicAny.Statistics.all).toHaveBeenCalled();
  });

  it('should read contact data from the Contact table', async () => {
    mockTable('Contact', {
      all: vi.fn().mockResolvedValue([
        { id: 1, ...validContact, instagram: 'https://instagram.com/x', facebook: null },
      ]),
    });

    const result = await readCategory('contact');
    expect(result.whatsappUrl).toBe(validContact.whatsappUrl);
    expect(result.socialMedia.instagram).toBe('https://instagram.com/x');
    expect(result.socialMedia.facebook).toBe('');
  });

  it('should throw error for invalid category', async () => {
    await expect(readCategory('invalid' as never)).rejects.toThrow('Invalid category');
  });

  it('should throw error when data not found', async () => {
    mockTable('Statistics', { all: vi.fn().mockResolvedValue([]) });
    await expect(readCategory('statistics')).rejects.toThrow('Data not found');
  });
});

describe('writeCategory', () => {
  it('should create valid data via create on empty table', async () => {
    mockTable('Contact', { all: vi.fn().mockResolvedValue([]) });
    const createSpy = vi.spyOn(publicAny.Contact, 'create');

    const result = await writeCategory('contact', validContact);
    expect(result.success).toBe(true);
    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        whatsappUrl: validContact.whatsappUrl,
        phone: validContact.phone,
        address: validContact.address,
        instagram: null,
        facebook: null,
      })
    );
  });

  it('should update when a row exists', async () => {
    mockTable('Statistics', { all: vi.fn().mockResolvedValue([{ id: 7, items: validStatistics }]) });
    const updateSpy = vi.spyOn(publicAny.Statistics, 'update');

    const result = await writeCategory('statistics', validStatistics);
    expect(result.success).toBe(true);
    expect(updateSpy).toHaveBeenCalledWith(expect.objectContaining({ id: 7 }));
  });

  it('should reject invalid data with validation error', async () => {
    mockTable('Contact');
    const createSpy = vi.spyOn(publicAny.Contact, 'create');

    await expect(
      writeCategory('contact', { ...validContact, phone: '' })
    ).rejects.toThrow('Validation failed');
    expect(createSpy).not.toHaveBeenCalled();
  });

  it('should reject invalid category', async () => {
    await expect(writeCategory('invalid' as never, {})).rejects.toThrow('Invalid category');
  });

  it('should add a vehicle to the Fleet table via writeVehicles', async () => {
    const store: Record<string, unknown>[] = [];
    mockTable('Vehicle', {
      all: vi.fn().mockResolvedValue(store),
      create: vi.fn().mockImplementation((v: Record<string, unknown>) => {
        store.push(v);
      }),
      deleteAll: vi.fn().mockImplementation(() => {
        store.length = 0;
      }),
    });
    const vehicles: Record<string, unknown>[] = [{ id: 'fleet-1', name: 'Toyota Avanza', year: 2027, capacity: 7, transmission: 'manual' }];
    await writeVehicles(vehicles);

    expect(store).toHaveLength(1);
    expect(store[0]).toMatchObject({ id: 'fleet-1', name: 'Toyota Avanza' });

    await writeVehicles([{ ...vehicles[0], name: 'Toyota Hilux', transmission: 'matic' }]);
    const updated = await readCategory('fleet');
    expect(updated.vehicles[0]?.name).toBe('Toyota Hilux');
  });
});

describe('readAllContent', () => {
  it('should return all 9 categories', async () => {
    mockTable('Statistics', { all: vi.fn().mockResolvedValue([{ id: 1, items: validStatistics }]) });
    mockTable('Testimonials', { all: vi.fn().mockResolvedValue([{ id: 2, items: { items: [] } }]) });
    mockTable('Services', { all: vi.fn().mockResolvedValue([{ id: 3, services: [], advantages: [] }]) });
    mockTable('Registration', { all: vi.fn().mockResolvedValue([{ id: 4, steps: [], estimateMinutes: 10 }]) });
    mockTable('Contact', { all: vi.fn().mockResolvedValue([{ id: 5, ...validContact }]) });
    mockTable('Vehicle', { all: vi.fn().mockResolvedValue([{ id: 6, name: 'Toyota Avanza' }]) });
    mockTable('Faq', { all: vi.fn().mockResolvedValue([{ id: 7, items: { items: [] } }]) });
    mockTable('Legal', {
      all: vi.fn().mockResolvedValue([
        { category: 'terms', updatedAt: '2024-01-01', sections: [] },
        { category: 'privacy', updatedAt: '2024-01-01', sections: [] },
      ]),
    });

    const result = await readAllContent();

    expect(Object.keys(result).sort()).toEqual(
      ['statistics', 'testimonials', 'services', 'registration', 'contact', 'fleet', 'faq', 'terms', 'privacy'].sort()
    );
    expect(result.statistics.items).toHaveLength(3);
    expect(result.fleet.vehicles[0].name).toBe('Toyota Avanza');
  });
});
