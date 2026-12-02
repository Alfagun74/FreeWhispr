import { cn } from "./lib/utils";

/**
 * The FreeWhispr mark: an amber sound wave inside a terracotta rounded square.
 *
 * Inline so a rendered icon never depends on an asset file, and fixed colours
 * rather than `currentColor`: the mark is the brand, so it must not inherit a
 * button's or a link's text colour. Geometry matches src/assets/logo.svg and
 * scripts/generate-brand-icons.js (256 viewBox) — change all three together.
 */
const VIEWBOX = "0 0 256 256";
const TILE = "#C4562A";
const WAVE = "#E9A23B";
const BARS = [
  { x: 45, y: 96, height: 64 },
  { x: 81, y: 72, height: 112 },
  { x: 117, y: 52, height: 152 },
  { x: 153, y: 72, height: 112 },
  { x: 189, y: 96, height: 64 },
];

interface BrandMarkProps {
  /** Rendered edge in px, square. Defaults to 24. */
  size?: number;
  className?: string;
  /** Accessible name. Without it the mark is decorative (aria-hidden). */
  title?: string;
}

export function BrandMark({ size = 24, className, title }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={VIEWBOX}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <rect width="256" height="256" rx="56" fill={TILE} />
      <g fill={WAVE}>
        {BARS.map((bar) => (
          <rect key={bar.x} x={bar.x} y={bar.y} width="22" height={bar.height} rx="11" />
        ))}
      </g>
    </svg>
  );
}

interface BrandWordmarkProps extends BrandMarkProps {
  /** Extra classes for the "FreeWhispr" text, e.g. a size override. */
  textClassName?: string;
}

/** The mark followed by the "FreeWhispr" wordmark, set in Inter. */
export function BrandWordmark({
  size = 24,
  className,
  textClassName,
  title,
}: BrandWordmarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BrandMark size={size} title={title} />
      <span
        className={cn("font-semibold leading-none tracking-tight text-foreground", textClassName)}
      >
        FreeWhispr
      </span>
    </span>
  );
}
