import { formatSGD } from '@/lib/format';

interface StatProps {
  label: string;
  value: number | string;
  hint?: string;
  emphasis?: 'default' | 'positive' | 'accent';
  money?: boolean;
}

// A single labelled figure. Used across the calculator, parse result and
// compare summary so numbers always look the same.
export default function Stat({
  label,
  value,
  hint,
  emphasis = 'default',
  money = true,
}: StatProps) {
  const color =
    emphasis === 'positive'
      ? 'text-emerald-600'
      : emphasis === 'accent'
        ? 'text-sgred'
        : 'text-navy';

  const display =
    typeof value === 'number' && money ? formatSGD(value) : value;

  return (
    <div className="rounded-xl border border-navy-100 bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-navy-400">
        {label}
      </p>
      <p className={`num mt-1 text-2xl ${color}`}>{display}</p>
      {hint && <p className="mt-0.5 text-xs text-navy-400">{hint}</p>}
    </div>
  );
}
