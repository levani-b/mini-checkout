import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

export function AllItemsIcon() {
  return (
    <Icon>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </Icon>
  );
}

export function SnowboardIcon() {
  return (
    <Icon>
      <g transform="rotate(40 12 12)">
        <path d="M12 0.8c2.4 0 3.8 1.7 3.8 3.9 0 2.4-1 4.7-1 7.3s1 4.9 1 7.3c0 2.2-1.4 3.9-3.8 3.9s-3.8-1.7-3.8-3.9c0-2.4 1-4.7 1-7.3s-1-4.9-1-7.3c0-2.2 1.4-3.9 3.8-3.9Z" />
        <path d="M10.2 7.5h3.6M10.2 16.5h3.6" />
      </g>
    </Icon>
  );
}

export function BindingsIcon() {
  return (
    <Icon>
      <path d="M8 11.8V5.5C8 3.6 9.6 2.5 12 2.5s4 1.1 4 3v6.3" />
      <path d="M4.5 11c4 2.4 11 2.4 15 0v3.4c-4 2.4-11 2.4-15 0Z" />
      <path d="M4.5 14.4v5.1a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5.1M8 18.6h8" />
    </Icon>
  );
}

export function BootsIcon() {
  return (
    <Icon>
      <path d="M7 2.5h8v8.3c0 1.2.7 2.1 1.9 2.5l1.6.5c1.5.5 2.5 1.7 2.5 3.2v1H5.5v-2.8c0-3.6 1.5-5.4 1.5-9Z" />
      <path d="M5.5 18v3.5H21V18M11.5 6H15M11.5 9H15" />
    </Icon>
  );
}

export function HelmetIcon() {
  return (
    <Icon>
      <path d="M3 14.2C3 7.8 6.8 3.5 12 3.5s9 4.3 9 10.7c0 .8-.7 1.3-1.5 1-4.8-1.8-10.2-1.8-15 0-.8.3-1.5-.2-1.5-1Z" />
      <path d="M12 6.5v3.2M8.3 7.6l.8 2.9M15.7 7.6l-.8 2.9" />
      <path d="M5 15.2v1.6c0 2.2 2.8 4.2 7 4.2s7-2 7-4.2v-1.6" />
    </Icon>
  );
}

export function GogglesIcon() {
  return (
    <Icon>
      <path d="M6.2 7h11.6a3.2 3.2 0 0 1 3.2 3.2v2.6c0 2.6-1.9 4.7-4.4 4.7-1.6 0-2.5-.9-3.1-1.9-.7-1.2-2.3-1.2-3 0-.6 1-1.5 1.9-3.1 1.9-2.5 0-4.4-2.1-4.4-4.7v-2.6A3.2 3.2 0 0 1 6.2 7Z" />
      <path d="M3 10.5H1M21 10.5h2M6.5 12l2.3-2.2" />
    </Icon>
  );
}

export function GlovesIcon() {
  return (
    <Icon>
      <path d="M8 21.5v-4.7l-3.9-4.3a1.6 1.6 0 0 1 2.4-2.1L8 12V5.6a1.4 1.4 0 0 1 2.8 0V10 3.9a1.4 1.4 0 0 1 2.8 0V10 4.9a1.4 1.4 0 0 1 2.8 0v5.6-3a1.4 1.4 0 0 1 2.8 0v7c0 1-.3 1.6-.7 2.3v4.7Z" />
      <path d="M8 17.8h10.5" />
    </Icon>
  );
}

export function HeartIcon() {
  return (
    <Icon>
      <path d="M12 20.5s-8.5-5-8.5-11.2A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.2-8.5 11.2-8.5 11.2Z" />
    </Icon>
  );
}

export function CartIcon() {
  return (
    <Icon>
      <path d="M2.5 3.5h2.4l2.5 11.3a1.5 1.5 0 0 0 1.5 1.2h8.7a1.5 1.5 0 0 0 1.5-1.2L20.8 7H5.7" />
      <circle cx="9.5" cy="19.8" r="1.2" />
      <circle cx="17" cy="19.8" r="1.2" />
    </Icon>
  );
}

export function SearchIcon() {
  return (
    <Icon>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </Icon>
  );
}

export function FilterIcon() {
  return (
    <Icon>
      <path d="M3.5 7.5h9M17.5 7.5h3M3.5 16.5h3M11.5 16.5h9" />
      <circle cx="15" cy="7.5" r="2.5" />
      <circle cx="9" cy="16.5" r="2.5" />
    </Icon>
  );
}

export function CloseIcon() {
  return (
    <Icon>
      <path d="m6 6 12 12M18 6 6 18" />
    </Icon>
  );
}
