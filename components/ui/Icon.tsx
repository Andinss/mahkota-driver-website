import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

interface IconProps {
  icon: IconSvgElement;
  className?: string;
}

/**
 * Pembungkus ikon Hugeicons untuk halaman publik.
 * Ikon dipilih oleh pemanggil (tinggal kirim `IconSvgElement`),
 * jadi komponen ini tidak perlu mengenali daftar nama ikon.
 * Ukuran mengikuti font-size induk (SVG = 1em).
 */
export default function Icon({ icon, className = "" }: IconProps) {
  return (
    <span className={`ms ${className}`.trim()} aria-hidden="true">
      <HugeiconsIcon icon={icon} size="1em" />
    </span>
  );
}
