/** Semnul din logo-ul DJ Paradise (undă + palmier), redesenat ca SVG. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 670 390" fill="currentColor" aria-hidden="true">
      <path
        d="M150 275C168 270 170 240 190 240C214 240 222 338 243 338C270 338 276 143 297 143C319 143 330 366 357 366C386 366 382 190 441 78"
        fill="none"
        stroke="currentColor"
        strokeWidth="25"
        strokeLinejoin="round"
      />
      <path d="M18 279L156 262V288ZM394 265L652 279L394 293Z" />
      <path d="M440 78C432 34 404 8 372 6C394 24 404 46 414 66C386 40 348 46 324 78C356 66 386 72 414 86C380 92 356 120 366 162C384 130 408 112 440 98C464 110 480 134 488 176C508 134 498 102 466 86C496 84 524 90 556 112C544 70 506 52 466 64C478 44 498 32 528 26C490 10 450 28 440 78Z" />
    </svg>
  );
}
