import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import bcrypt from "bcryptjs";

/**
 * Membuat /config/admin.json berisi username dan hash password admin.
 * File sengaja di-gitignore: tiap environment harus menjalankan script ini.
 *
 * Pemakaian:
 *   ADMIN_USERNAME=admin ADMIN_PASSWORD=rahasia npm run setup:admin
 * atau jalankan tanpa env var untuk diminta input interaktif.
 */

const root = process.cwd();
const configDir = path.join(root, "config");
const configPath = path.join(configDir, "admin.json");

async function main() {
  const rl = createInterface({ input, output });

  try {
    const username =
      process.env.ADMIN_USERNAME?.trim() ||
      (await rl.question("Username admin [admin]: ")).trim() ||
      "admin";

    const password =
      process.env.ADMIN_PASSWORD || (await rl.question("Password admin: "));

    if (!password) {
      throw new Error("Password tidak boleh kosong.");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await mkdir(configDir, { recursive: true });
    await writeFile(
      configPath,
      `${JSON.stringify({ username, passwordHash }, null, 2)}\n`,
      "utf8",
    );

    console.log(
      `\nBerhasil membuat ${path.relative(root, configPath)} untuk "${username}".`,
    );
    console.log(
      "Ganti password setelah login pertama lewat menu 'Ubah password'.",
    );

    // Juga simpan kredensial ke tabel User di PostgreSQL (jalankan npm run seed:admin
    // kalau ingin menyimpan langsung ke database).
    try {
      const { db } = await import("../src/prisma/db.ts");
      const users = await db.orm.public.User.all();
      const existing = users?.find((u) => u.username === username);
      if (existing) {
        await db.orm.public.User.update({ id: existing.id, passwordHash: passwordHash });
      } else {
        await db.orm.public.User.create({ username, passwordHash });
      }
      console.log(`Admin juga disimpan di database: ${username}`);
    } catch {
      console.log(
        "CATATAN: belum menyimpan ke database — jalankan `npm run seed:admin`.",
      );
    }
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  console.error("Gagal setup admin:", error.message);
  process.exitCode = 1;
});
