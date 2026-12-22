interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'w-8 h-8' }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#1D4ED8" />
      <path d="M32 14L8 25l24 11 24-11L32 14z" fill="#FFFFFF" />
      <path
        d="M18 30.5v10.2c0 3.2 6.3 7.3 14 7.3s14-4.1 14-7.3V30.5l-14 6.4-14-6.4z"
        fill="#DBEAFE"
      />
      <path
        d="M52 27v13"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle
        cx="49"
        cy="46"
        r="10"
        fill="#059669"
        stroke="#1D4ED8"
        strokeWidth="2.5"
      />
      <path
        d="M44.6 46l3 3 5.8-6"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
