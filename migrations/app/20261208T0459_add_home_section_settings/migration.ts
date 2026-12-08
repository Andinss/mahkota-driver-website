#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3ac9a17e5bb1907d2a0c98c53e8fcfc95f973b0b0ecf25a0ba844ea45ad192aa/contract';
import endContract from '../../snapshots/3ac9a17e5bb1907d2a0c98c53e8fcfc95f973b0b0ecf25a0ba844ea45ad192aa/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/8b643c8403db220b5cfda55b40de2be9ff2987b82025c050ff23a9735b483195/contract';
import startContract from '../../snapshots/8b643c8403db220b5cfda55b40de2be9ff2987b82025c050ff23a9735b483195/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Contact',
        column: col('heroSettings', 'json', { codecRef: { codecId: 'pg/json@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Contact',
        column: col('homeSectionSettings', 'json', { codecRef: { codecId: 'pg/json@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
