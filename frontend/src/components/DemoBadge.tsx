import { AlertCircle } from 'lucide-react';

export function DemoBadge({ label = 'Sample Record · Pending Verification' }: { label?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded border border-champagne/50 bg-ivory-alt px-2.5 py-0.5 text-[11px] font-medium text-champagne-dark"
      title="Demonstration content from initial specification pending client verification"
    >
      <AlertCircle className="h-3 w-3 text-champagne-dark" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
