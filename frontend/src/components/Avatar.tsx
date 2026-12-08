export default function Avatar({ initials, size = "md", className = "" }: { initials: string; color?: string; size?: "sm" | "md" | "lg"; className?: string }) {
  return <span className={`avatar avatar-${size} ${className}`} aria-hidden="true">{initials}</span>;
}
