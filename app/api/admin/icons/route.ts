import { NextResponse } from "next/server";
import { readdir } from "fs/promises";
import path from "path";
import { isAuthenticated } from "@/lib/auth";

export async function GET() {
  const authenticated = await isAuthenticated();

  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const iconsDir = path.join(process.cwd(), "public/images/services");
    const files = await readdir(iconsDir);

    const icons = files
      .filter(
        (f) => f.endsWith(".svg") || f.endsWith(".png") || f.endsWith(".webp"),
      )
      .map((f) => ({
        name: f.replace(/\.[^.]+$/, ""),
        url: `/images/services/${f}`,
      }));

    return NextResponse.json({ icons }, { status: 200 });
  } catch {
    return NextResponse.json({ icons: [] }, { status: 200 });
  }
}
