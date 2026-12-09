import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  getAdminUser,
  getSession,
  isAuthenticated,
  updateAdminPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  // Check auth
  const authenticated = await isAuthenticated();

  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const session = await getSession();

    if (!session.username) {
      return NextResponse.json(
        { error: "Username admin tidak ditemukan." },
        { status: 400 },
      );
    }

    const username = session.username;
    const body = await request.json();
    const { currentPassword, newPassword } = body as {
      currentPassword?: string;
      newPassword?: string;
    };

    // Validate input
    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Password lama dan password baru wajib diisi." },
        { status: 400 },
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "Password baru minimal 6 karakter." },
        { status: 400 },
      );
    }

    // Read current admin user from the database
    const adminUser = await getAdminUser(username);

    if (!adminUser) {
      return NextResponse.json(
        { error: "Pengguna admin tidak ditemukan." },
        { status: 400 },
      );
    }

    // Verify current password
    const isValid = await bcrypt.compare(
      currentPassword,
      adminUser.passwordHash,
    );

    if (!isValid) {
      return NextResponse.json(
        { error: "Password lama tidak sesuai." },
        { status: 400 },
      );
    }

    // Hash new password and save it in the database
    const newHash = await bcrypt.hash(newPassword, 10);
    await updateAdminPassword(username, newHash);

    return NextResponse.json(
      { message: "Password berhasil diubah." },
      { status: 200 },
    );
  } catch (error) {
    console.error("Change password error:", error);

    return NextResponse.json(
      { error: "Gagal mengubah password." },
      { status: 500 },
    );
  }
}
