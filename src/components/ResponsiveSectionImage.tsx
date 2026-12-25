/* eslint-disable prettier/prettier */

type ResponsiveSectionImageProps = {
  alt: string;
  desktopSrc: string;
  mobileSrc?: string;
  fallbackSrc?: string;
  width: number;
  height: number;
  mobileWidth?: number;
  mobileHeight?: number;
  className?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
};

export function ResponsiveSectionImage({
  alt,
  desktopSrc,
  mobileSrc,
  fallbackSrc,
  width,
  height,
  mobileWidth,
  mobileHeight,
  className,
  loading = "lazy",
  fetchPriority,
}: ResponsiveSectionImageProps) {
  return (
    <picture>
      {mobileSrc ? <source media="(max-width: 639px)" srcSet={mobileSrc} /> : null}
      <source media="(min-width: 640px)" srcSet={desktopSrc} sizes="(min-width: 1024px) 35vw, 100vw" />
      <img
        src={fallbackSrc ?? desktopSrc}
        alt={alt}
        width={mobileWidth ?? width}
        height={mobileHeight ?? height}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
