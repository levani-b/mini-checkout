export function Logo() {
  return (
    <span className="logo">
      <svg className="logo-symbol" viewBox="2 3 28 25" aria-hidden="true">
        <path
          fill="currentColor"
          stroke="currentColor"
          strokeLinejoin="round"
          d="M15 4 2.5 27.5H9c0-7.5 8-8 7-14zM15 4 27.5 27.5h-12c0-5 6.5-7 4.5-13C19 11 16 9 15 4z"
        />
        <circle className="logo-accent" cx="26.5" cy="7.5" r="3.5" />
      </svg>
      Whiteout
    </span>
  );
}
