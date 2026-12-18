// Sixteen rows, with separate shapes for the ascenders and the dot on the i.
const letters = [
  'M0 0H12V3H3V6.5H10.5V9.5H3V13H12V16H0Z',
  'M14 0H19V12H20V13H22V16H18V15H17V14H16V3H14Z',
  'M23 0H28V12H29V13H31V16H27V15H26V14H25V3H23Z',
  'M35 0H38V3H35ZM33 5H38V13H41V16H32V13H35V8H33Z',
  'M45 5H53V6H54V7H55V14H54V15H53V16H45V15H44V14H43V7H44V6H45ZM47 8V9H46V12H47V13H51V12H52V9H51V8Z',
  'M59 1H62V5H67V8H62V12H63V13H67V16H61V15H60V14H59V8H57V5H59Z',
  'M77 0H87V1H88V3H79V4H78V6H79V6.5H86V7.5H87V8.5H88V14H87V15H86V16H76V15H75V13H84V12H85V10.5H84V9.5H77V8.5H76V7.5H75V2H76V1H77Z',
  'M90 5H93V12H94V13H98V12H99V5H102V16H99V15H98V16H92V15H91V14H90Z',
].join(' ')
export function Wordmark() {
  return (
    <h1 className="name">
      <svg viewBox="0 0 102 16.7" aria-label="Elliot Su" role="img">
        <defs>
          <linearGradient id="phosphor" x2=".1" y2="1">
            <stop stopColor="#e3fff4" />
            <stop offset=".57" stopColor="#83ffc2" />
            <stop offset="1" stopColor="#57efa5" />
          </linearGradient>
          <pattern id="scan" width=".5" height=".5" patternUnits="userSpaceOnUse">
            <path d="M0 0H.5M0 0V.5" stroke="#062122" strokeWidth=".105" opacity=".38" />
          </pattern>
          <path id="glyphs" fillRule="evenodd" d={letters} />
        </defs>
        <use href="#glyphs" y=".48" fill="#257761" />
        <use href="#glyphs" fill="url(#phosphor)" />
        <use href="#glyphs" fill="url(#scan)" />
      </svg>
    </h1>
  )
}
