
-- Tahap 1 CMS Hero
-- Tambahkan pengaturan CTA dan benefit Hero pada tabel Contact.
-- Kolom dibuat nullable agar data Contact lama tetap aman.

ALTER TABLE "Contact"
ADD COLUMN IF NOT EXISTS "heroSettings" JSONB;

-- Tidak menghapus atau mengubah data Contact yang sudah ada.
