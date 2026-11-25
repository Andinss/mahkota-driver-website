// scripts/seed-admin.mjs
// Membaca config/admin.json lalu menyimpan kredensial admin di tabel User (PostgreSQL).
//
// Pemakaian: npm run seed:admin

import { readFile } from "node:fs/promises";
import path from "node:path";
import { db } from "../src/prisma/db.ts";

const root = process.cwd();

async function main() {
  const configPath = path.join(root, "config", "admin.json");
  let adminConfig;
  try {
    adminConfig = JSON.parse(await readFile(configPath, "utf-8"));
  } catch {
    console.error("config/admin.json tidak ditemukan. Jalankan npm run setup:admin dulu.");
    process.exit(1);
  }

  const users = await db.orm.public.User.all();
  const existing = users?.find((u) => u.username === adminConfig.username);
  if (existing) {
    await db.orm.public.User.update({ id: existing.id, passwordHash: adminConfig.passwordHash });
  } else {
    await db.orm.public.User.create({
      username: adminConfig.username,
      passwordHash: adminConfig.passwordHash,
    });
  }
  console.log(`Admin disimpan di database: ${adminConfig.username}`);
}

main().catch((error) => {
  console.error("Gagal menyimpan admin ke database:", error.message);
  process.exitCode = 1;
});
