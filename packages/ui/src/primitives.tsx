import type { ButtonHTMLAttributes, HTMLAttributes, PropsWithChildren } from "react";

export type StatusTone = "neutral" | "active" | "verified" | "waiting" | "danger";
export type IconName = "mark" | "universe" | "build" | "realities" | "canvas" | "memory" | "settings" | "search" | "bell" | "branch" | "code" | "database" | "globe" | "test" | "play" | "pause" | "fit" | "plus" | "minus" | "list" | "graph" | "chevron" | "check" | "warning" | "fork" | "reject" | "merge";

const paths: Record<IconName, string> = {
  mark: "M12 3 4.5 7.2v9.6L12 21l7.5-4.2V7.2L12 3Zm0 4 4 2.2-4 2.3-4-2.3L12 7Zm-4 5.5 2.5 1.4v3.4L8 15.9v-3.4Zm5.5 4.8v-3.4l2.5-1.4v3.4l-2.5 1.4Z",
  universe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.2 2.5 3.2 5.5 3.2 9S14.2 18.5 12 21M3 12h18M5 7.5h14M5 16.5h14",
  build: "M14.5 5.5 18.5 9.5 9 19H5v-4l9.5-9.5ZM12 8l4 4M5 5h5M7.5 2.5v5",
  realities: "M7 4h10v5H7V4Zm-3 11h7v5H4v-5Zm9 0h7v5h-7v-5ZM12 9v3m-4.5 0h9M7.5 12v3m9-3v3",
  canvas: "M4 5h16v14H4V5Zm3 10 3-3 2.5 2.5 2-2L18 16",
  memory: "M7 3h10v18H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm0 0v18m3-14h4m-4 4h4",
  settings: "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0-5v2m0 13v2m8.5-8.5h-2m-13 0h-2m14.5-6-1.5 1.5m-9 9L6 18m12 0-1.5-1.5m-9-9L6 6",
  search: "m20 20-4.5-4.5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  bell: "M6 16h12l-1.5-2v-3.5a4.5 4.5 0 0 0-9 0V14L6 16Zm4 3h4",
  branch: "M7 4v12a3 3 0 0 0 3 3h3M7 8h5a4 4 0 0 0 4-4m0 0-2 2m2-2 2 2",
  code: "m9 7-5 5 5 5m6-10 5 5-5 5m-4 3 2-16",
  database: "M5 6c0-2 14-2 14 0s-14 2-14 0Zm0 0v6c0 2 14 2 14 0V6m-14 6v6c0 2 14 2 14 0v-6",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2 2.5 3 5.5 3 9s-1 6.5-3 9m-9-9h18",
  test: "M9 3h6M10 3v5l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3m-6 11h8",
  play: "m9 6 9 6-9 6V6Z", pause: "M8 6h3v12H8V6Zm5 0h3v12h-3V6Z", fit: "M5 9V5h4m6 0h4v4M5 15v4h4m10-4v4h-4", plus: "M12 5v14M5 12h14", minus: "M5 12h14", list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01", graph: "M6 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM8 8l8 8m2-8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z", chevron: "m9 6 6 6-6 6", check: "m5 12 4 4L19 6", warning: "M12 3 2.5 20h19L12 3Zm0 6v5m0 3h.01", fork: "M7 4v4a4 4 0 0 0 4 4h6m0 0-3-3m3 3-3 3M7 20v-4a4 4 0 0 1 4-4", reject: "m6 6 12 12M18 6 6 18", merge: "M7 4v12a4 4 0 0 0 4 4h6M17 4v5a3 3 0 0 1-3 3H7m7-3 3 3-3 3"
};

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={name === "mark" || name === "play" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

export function Button({ className = "", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`ui-button ${className}`} {...props}>{children}</button>;
}
export function IconButton({ label, icon, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; icon: IconName }) {
  return <button className={`ui-icon-button ${className}`} aria-label={label} title={label} {...props}><Icon name={icon} /></button>;
}
export function Badge({ tone = "neutral", children, className = "" }: PropsWithChildren<{ tone?: StatusTone; className?: string }>) {
  return <span className={`ui-badge ui-badge--${tone} ${className}`}><span className="ui-badge__shape" />{children}</span>;
}
export function MaterialPanel({ as: Tag = "section", className = "", ...props }: HTMLAttributes<HTMLElement> & { as?: "section" | "aside" | "div" | "nav" }) {
  return <Tag className={`ui-material ${className}`} {...props} />;
}
export function VisuallyHidden({ children }: PropsWithChildren) { return <span className="ui-sr-only">{children}</span>; }
