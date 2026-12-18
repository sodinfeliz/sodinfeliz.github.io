export function Monogram() {
  return (
    <svg className="monogram" viewBox="0 0 64 36" fill="currentColor" aria-hidden="true">
      <path d="M10 2H36L29 9H8ZM6.5 14H28L21 21H4.5ZM3 27H28L21 34H1Z" />
      <path fill="var(--mint)" d="M42 2H63L56 9H44L39 14H56L59 18L43 34H26L33 27H41L47 21H30L27 17Z" />
    </svg>
  )
}

// Drawn as one lockup so the chamfers and counters line up at every size.
export function Wordmark() {
  return (
    <h1 aria-label="Elliot Su">
      <svg viewBox="0 0 508 106" fill="currentColor" aria-hidden="true">
        <path d="M1 4H71L61 19H18V45H62L53 59H18V87H71L62 102H1Z" />
        <path d="M80 4H96V102H80ZM109 4H125V102H109ZM138 30H154V102H138Z" />
        <path fill="var(--mint)" d="M138 3H160L152 19H138Z" />
        <path
          fillRule="evenodd"
          d="M202 28a38 38 0 1 0 0 76a38 38 0 1 0 0-76ZM202 42.5a22 23.5 0 1 1 0 47a22 23.5 0 1 1 0-47Z"
        />
        <path d="M253 11L269 3V30H292L283 44H269V78Q269 89 280 89H291V102H277Q253 102 253 79V44H242V30H253Z" />
        <path d="M413 26L398 33C394 22 384 17 372 17C360 17 352 22 352 30C352 37 358 41 370 44L385 47C405 52 415 60 415 76C415 93 399 104 375 104C351 104 335 93 331 75L347 69C350 82 360 89 376 89C389 89 398 84 398 76C398 69 393 65 381 62L364 58C345 54 335 45 335 30C335 13 350 2 373 2C394 2 408 11 413 26Z" />
        <path d="M424 30H440V71Q440 90 457 90C469 90 477 81 477 68V30H493V102H478V92C473 100 464 104 453 104Q424 104 424 73Z" />
      </svg>
    </h1>
  )
}
