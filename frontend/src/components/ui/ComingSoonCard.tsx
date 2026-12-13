import Link from "next/link";
import { Button, OwlMascot } from "@/components/ui";

export interface ComingSoonCardProps {
  title: string;
  description: string;
  icon: string;
}

export function ComingSoonCard({
  title,
  description,
  icon,
}: ComingSoonCardProps) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border-2 border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--bg-secondary)] text-3xl">
        {icon}
      </div>
      <OwlMascot mood="happy" size={72} />
      <span className="mt-4 rounded-full bg-[var(--duo-blue-soft)] px-3 py-1 text-xs font-black uppercase tracking-wider text-[var(--duo-blue-shadow)]">
        Coming Soon
      </span>
      <h1 className="mt-3 text-2xl font-black text-[var(--text-primary)]">
        {title}
      </h1>
      <p className="mt-2 text-sm font-semibold text-[var(--text-secondary)]">
        {description}
      </p>
      <Link href="/learn" className="mt-6">
        <Button variant="primary" size="md">
          Back to Learning
        </Button>
      </Link>
    </div>
  );
}
