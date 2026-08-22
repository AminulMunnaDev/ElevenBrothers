import Link from "next/link";

export default function BackButton({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-navy-dark/60 transition hover:text-brand-blue"
    >
      <span aria-hidden>&larr;</span>
      {label}
    </Link>
  );
}