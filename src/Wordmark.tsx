// Hand-set on a nine-unit grid, like the title screen of a text-mode program.
const shapes = [
  'M0 0h7v2H2v1.5h4v2H2V7h5v2H0z',
  'M8 0h3v7h1v2H9V2H8z',
  'M13 0h3v7h1v2h-3V2h-1z',
  'M19 0h2v2h-2zM18 3h3v4h1v2h-4V7h1V5h-1z',
  'M24 3h5v1h1v4h-1v1h-5V8h-1V4h1zM25 5v2h3V5z',
  'M32 1h2v2h2v2h-2v2h2v2h-3V8h-1V5h-1V3h1z',
  'M41 0h6v1h1v1h-6v1.5h5v1h1V8h-1v1h-6V8h-1V7h6V5.5h-5v-1h-1V1h1z',
  'M49 3h2v4h3V3h2v6h-6V8h-1z',
].join(' ')
export function Wordmark() {
  return (
    <h1 className="name">
      <svg viewBox="0 0 565 98" aria-label="Elliot Su" role="img">
        <defs>
          <linearGradient id="phosphor" x2="0" y2="1">
            <stop stopColor="#b2ffd2" />
            <stop offset=".52" stopColor="#69f7aa" />
            <stop offset="1" stopColor="#42e99b" />
          </linearGradient>
          <pattern id="scan" width=".36" height=".36" patternUnits="userSpaceOnUse">
            <rect width=".36" height=".09" fill="#071911" opacity=".13" />
          </pattern>
          <path id="glyphs" transform="scale(10)" fillRule="evenodd" d={shapes} />
        </defs>
        <use href="#glyphs" x="4" y="6" fill="#14654d" />
        <use href="#glyphs" fill="url(#phosphor)" />
        <use href="#glyphs" fill="url(#scan)" />
      </svg>
    </h1>
  )
}
