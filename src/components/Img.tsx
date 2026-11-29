import type { CSSProperties } from "react";

type Props = {
  /** Base path without the @1x/@2x suffix, e.g. "/assets/screen-01/envelope" */
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
};

/** Supplied artwork, served as 1x/2x WebP. */
export function Img({ src, alt, className, style, priority }: Props) {
  return (
    <img
      src={`${src}@2x.webp`}
      srcSet={`${src}@1x.webp 1x, ${src}@2x.webp 2x`}
      alt={alt}
      className={className}
      style={style}
      draggable={false}
      decoding="async"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}
