import type { IconSvgElement } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Calendar01Icon,
  Calendar02Icon,
  Calendar03Icon,
  Car01Icon,
  CheckmarkCircle02Icon,
  CustomerSupportIcon,
  Wallet02Icon,
} from "@hugeicons/core-free-icons";

/**
 * Ikon untuk konten dinamis (layanan, keunggulan, komitmen).
 * Disimpan di kode, bukan di JSON: ikon adalah bagian dari tampilan,
 * bukan data yang diedit admin. Urutan mengikuti urutan item di data.
 */
export const SERVICE_ICONS: readonly IconSvgElement[] = [
  Calendar01Icon,
  Calendar03Icon,
  Calendar02Icon,
];

export const ADVANTAGE_ICONS: readonly IconSvgElement[] = [
  Wallet02Icon,
  ArrowUpRight01Icon,
  CheckmarkCircle02Icon,
  Car01Icon,
];

export const COMMITMENT_ICONS: readonly IconSvgElement[] = [
  Car01Icon,
  CustomerSupportIcon,
  Wallet02Icon,
];

/** Ambil ikon berdasarkan posisi item; putar jika item lebih banyak dari ikon. */
export function iconAt(
  icons: readonly IconSvgElement[],
  index: number,
): IconSvgElement {
  return icons[index % icons.length];
}
