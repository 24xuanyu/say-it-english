interface LogoMarkProps {
  size?: number;
  className?: string;
}

export function LogoMark({ size = 42, className }: LogoMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="19" fill="var(--orange, #F06B43)" />
      <path
        d="M15 19.5C15 15.91 17.91 13 21.5 13h21C46.09 13 49 15.91 49 19.5v15c0 3.59-2.91 6.5-6.5 6.5H32l-9.5 8v-8h-1c-3.59 0-6.5-2.91-6.5-6.5v-15Z"
        fill="var(--cream, #FFF8EC)"
      />
      <path
        d="M25 23v8M31.5 20v14M38 24.5v5"
        stroke="var(--ink, #1E3B33)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
