import { formatSGD } from '@/lib/format';

// Visualises how the total CPF contribution splits into Ordinary, Special and
// MediSave accounts as a single stacked bar.
export default function AllocationBar({
  allocation,
}: {
  allocation: { OA: number; SA: number; MA: number };
}) {
  const total = allocation.OA + allocation.SA + allocation.MA;
  if (total <= 0) {
    return (
      <p className="text-sm text-navy-400">
        No CPF allocation for this status.
      </p>
    );
  }

  const segments = [
    { key: 'OA', label: 'Ordinary', value: allocation.OA, color: 'bg-navy' },
    { key: 'SA', label: 'Special', value: allocation.SA, color: 'bg-navy-400' },
    {
      key: 'MA',
      label: 'MediSave',
      value: allocation.MA,
      color: 'bg-sgred',
    },
  ];

  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full">
        {segments.map((s) => (
          <div
            key={s.key}
            className={s.color}
            style={{ width: `${(s.value / total) * 100}%` }}
            title={`${s.label}: ${formatSGD(s.value)}`}
          />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {segments.map((s) => (
          <div key={s.key}>
            <div className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-sm ${s.color}`} />
              <span className="text-xs font-medium text-navy-600">
                {s.label}
              </span>
            </div>
            <p className="num mt-0.5 text-sm text-navy">{formatSGD(s.value)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
