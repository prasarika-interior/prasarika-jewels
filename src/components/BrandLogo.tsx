import { IMAGES, SITE_INFO } from '../data/siteData';

interface BrandLogoProps {
  shopName?: string;
  size?: 'header' | 'footer';
}

export function BrandLogo({ shopName = SITE_INFO.shopName, size = 'header' }: BrandLogoProps) {
  const boxClass =
    size === 'header'
      ? 'h-16 w-14 sm:h-[76px] sm:w-[64px] md:h-[88px] md:w-[74px]'
      : 'h-32 w-28 md:h-36 md:w-32';

  return (
    <div className={`flex items-center shrink-0 ${size === 'header' ? 'gap-2.5 sm:gap-3.5' : 'gap-4'}`}>
      <div
        className={`${boxClass} relative flex items-center justify-center overflow-hidden shrink-0`}
      >
        <img
          src={IMAGES.logo}
          alt={shopName}
          referrerPolicy="no-referrer"
          className="h-[140%] w-auto max-w-none object-contain select-none brightness-[1.35] contrast-[1.35] saturate-[2.2] sepia-[0.22] hue-rotate-[-8deg] drop-shadow-[0_0_12px_rgba(255,215,105,0.8)]"
        />
      </div>
      <span
        className={`font-serif font-bold tracking-wide text-[#FFD97D] whitespace-nowrap shrink-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] ${
          size === 'header'
            ? 'text-[22px] sm:text-[28px] md:text-[32px] leading-tight'
            : 'text-3xl md:text-4xl leading-tight'
        }`}
      >
        {shopName}
      </span>
    </div>
  );
}
