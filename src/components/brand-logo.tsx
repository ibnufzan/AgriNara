type AgriNaraLogoProps = {
  size?: number;
  className?: string;
};

export function AgriNaraLogo({ size = 34, className }: AgriNaraLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M18.6 4.2L7.2 8.3C6.5 8.6 6 9.3 6 10.1V19.2C6 27.6 11.5 33.6 18.6 36.4V20.8C13.8 19.8 11.1 16.4 11.2 12.2C14.8 12.1 17.8 14.3 18.6 18.2V4.2Z"
        fill="#168a3d"
      />
      <path
        d="M21.4 4.2L32.8 8.3C33.5 8.6 34 9.3 34 10.1V19.2C34 27.6 28.5 33.6 21.4 36.4V24.6C26.2 23.6 28.9 20.2 28.8 16C25.2 15.9 22.2 18.1 21.4 22V4.2Z"
        fill="#7ed957"
      />
    </svg>
  );
}
