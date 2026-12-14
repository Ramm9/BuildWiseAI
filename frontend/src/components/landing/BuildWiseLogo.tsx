interface BuildWiseLogoProps {
  className?: string
  hideText?: boolean
}

export function BuildWiseLogo({
  className = '',
  hideText = false,
}: BuildWiseLogoProps) {
  return (
    <a
      href="/"
      className={`inline-flex items-center gap-2.5 rounded-lg text-[#18213B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9] ${className}`}
    >
      <svg
        width="36"
        height="36"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-9 w-9 shrink-0"
      >
        {/* Center tall dark-navy tower */}
        <path
          d="M36 33V19L53 10L68 19V54L59 49V69L49 72V39L36 33Z"
          fill="#0F2347"
        />
        {/* Top-left windows on tall tower */}
        <path d="M41 21L46 18.5V23.5L41 26V21Z" fill="white" />
        <path d="M48 17.5L52 15.5V20.5L48 22.5V17.5Z" fill="white" />
        <path d="M39 29L43 27V32L39 34V29Z" fill="white" />
        {/* Vertical architectural stripes on right face of tall tower */}
        <path d="M57 17.5L60 19.2V45L57 43.5V17.5Z" fill="white" />
        <path d="M63 21L65.5 22.4V48L63 46.7V21Z" fill="white" />
        {/* Stepped floor notches between tall tower and left wing */}
        <rect x="49" y="42" width="3" height="2.6" fill="white" />
        <rect x="49" y="47.5" width="3" height="2.6" fill="white" />
        <rect x="49" y="53" width="3" height="2.6" fill="white" />
        <rect x="49" y="58.5" width="3" height="2.6" fill="white" />
        <rect x="49" y="64" width="3" height="2.6" fill="white" />

        {/* Left blue stepped building wing */}
        <path d="M23 41L39 34L48 39V44.5L39 39.5L23 45V41Z" fill="#1866AE" />
        <path d="M23 48.5L39 42L48 46.5V51.5L39 47L23 52V48.5Z" fill="#1866AE" />
        <path d="M23 55.5L39 49.5L48 53.5V58.5L39 54.5L23 59V55.5Z" fill="#1866AE" />
        <path d="M23 62.5L39 57L48 60.5V65.5L39 62L23 66V62.5Z" fill="#1866AE" />
        <path d="M24 69.5L39 64.5L48 67.5V72.5L39 69.5L24 73V69.5Z" fill="#1866AE" />
        <path d="M27 76L39 72L48 74.5V78.5L39 76.5L27 78.5V76Z" fill="#1866AE" />

        {/* Right blue building wing */}
        <path d="M60 52L76 58V62L60 56V52Z" fill="#1E6FBD" />
        <path d="M60 58L76 63.5V67L60 61.5V58Z" fill="#1E6FBD" />
        <path d="M60 63.5L76 68.5V72L60 67V63.5Z" fill="#1E6FBD" />
        <path d="M60 69L75 73.5V76.5L60 72.5V69Z" fill="#1E6FBD" />
        <path d="M58 51L60 52V73L58 72V51Z" fill="#1E6FBD" />

        {/* Sweeping navy crescent base swoosh */}
        <path
          d="M22 65C13 72 15 84 34 86C56 88.5 81 79 84 65C85.5 58 80 54 74 52.5C79 56 80 61 77 66C71 76 50 82.5 34 80.5C21 79 18 71 22 65Z"
          fill="#0F2347"
        />
      </svg>

      {!hideText && (
        <span className="text-[17px] font-semibold tracking-tight text-[#18213B]">
          BuildWise <span className="text-[#215DE9]">AI</span>
        </span>
      )}
    </a>
  )
}
