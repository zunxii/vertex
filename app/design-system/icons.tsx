import type { ReactNode } from "react";

const outlines = {
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4M12 2V1" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></>,
  play: <><circle cx="12" cy="12" r="9" /><path d="m10 8 6 4-6 4Z" fill="currentColor" stroke="none" /></>,
  document: <><path d="M5 3h9l5 5v13H5zM14 3v6h5M8 12h8m-8 4h8" /></>,
  bookmark: <path d="M5 4h14v16l-7-4-7 4z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 6v6l4 2" /></>,
  user: <><circle cx="12" cy="7.5" r="3.5" /><path d="M5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2z" /></>,
  arrow: <path d="M3 12h17m-7-7 7 7-7 7" />,
  star: <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9-5-4.9 6.9-1Z" />,
  right: <path d="m9 5 7 7-7 7" />,
  left: <path d="m15 5-7 7 7 7" />,
  down: <path d="m5 9 7 7 7-7" />,
  external: <path d="M13 4h7v7m0-7-9 9m6 0v7H4V7h7" />,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 4v3" /></>,
  loading: <circle cx="12" cy="12" r="9" strokeDasharray="13 3" />,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  bars: <path d="M5 19v-5m5 5v-8m5 8V8m5 11V4" />,
  eye: <><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="3.5" /></>,
  grid: <><rect x="2" y="2" width="8" height="8" rx="1" /><rect x="14" y="2" width="8" height="8" rx="1" /><rect x="2" y="14" width="8" height="8" rx="1" /><rect x="14" y="14" width="8" height="8" rx="1" /></>,
  target: <><path d="M20 9a9 9 0 1 1-5-5M17 10a5.5 5.5 0 1 1-3-3m-2 5 9-9m-1 4 3-1m-3-2 1-3" /><circle cx="12" cy="12" r="1.5" /></>,
  accessibility: <><circle cx="12" cy="4" r="2" /><path d="m4 8 8 1 8-1v2l-6 2v3l2 6h-2l-2-5-2 5H8l2-6v-3l-6-2z" /></>,
} satisfies Record<string, ReactNode>;

const filled: Partial<Record<keyof typeof outlines, ReactNode>> = {
  bell: <path fill="currentColor" stroke="none" d="M11 2h2v2a6 6 0 0 1 5 6v3l3 4v1H3v-1l3-4v-3a6 6 0 0 1 5-6Zm-2 18h6a3 3 0 0 1-6 0Z" />,
  play: <path fill="currentColor" stroke="none" fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-2 5.5v9l7-4.5Z" />,
  document: <path fill="currentColor" stroke="none" fillRule="evenodd" d="M5 2h9l5 5v15H5Zm9 2v4h4ZM8 11v1.5h8V11Zm0 4v1.5h8V15Z" />,
  bars: <path fill="currentColor" stroke="none" d="M3 15h4v6H3zm7-5h4v11h-4zm7-7h4v18h-4z" />,
  clock: <path fill="currentColor" stroke="none" fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 4h-2v7l5 3 1-1.6-4-2.4Z" />,
  user: <><circle cx="12" cy="7" r="4" fill="currentColor" stroke="none" /><path d="M4 20v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2Z" fill="currentColor" stroke="none" /></>,
};

export type IconName = keyof typeof outlines;

export function Icon({ name, solid = false }: { name: IconName; solid?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {solid ? filled[name] ?? outlines[name] : outlines[name]}
    </svg>
  );
}

export function VertexMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 33">
      <path fill="#3978CC" d="M1 2h17l-3 6H11l7 13 7-13h-7l3-6h14L18 32Z" />
      <path fill="#6798DB" d="M1 2h17l-3 6H6l12 24Z" />
      <path fill="#2866B9" d="M25 8h4L18 32l-3-5Z" />
    </svg>
  );
}
