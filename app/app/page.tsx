import Link from 'next/link';
import RateBanner from '@/components/RateBanner';

const CARDS = [
  {
    href: '/app/parse',
    title: 'Parse a payslip',
    body: 'Upload a PDF or paste text to extract every figure automatically.',
    cta: 'Upload or paste',
  },
  {
    href: '/app/calculator',
    title: 'CPF calculator',
    body: 'Work out CPF, take-home and the account split from a gross salary.',
    cta: 'Run the numbers',
  },
  {
    href: '/app/compare',
    title: 'Compare offers',
    body: 'Put up to four salary scenarios side by side in real take-home terms.',
    cta: 'Stack offers',
  },
  {
    href: '/app/history',
    title: 'Saved history',
    body: 'Revisit parsed payslips and saved comparisons, track pay over time.',
    cta: 'View history',
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Welcome back</h1>
        <p className="mt-1 text-navy-500">
          Pick a tool to get started. Nothing here needs an account, but signing
          in lets you save and track your payslips.
        </p>
      </div>

      <RateBanner />

      <div className="grid gap-4 sm:grid-cols-2">
        {CARDS.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="card group flex flex-col justify-between transition hover:shadow-card-hover"
          >
            <div>
              <h2 className="text-lg font-semibold text-navy">{c.title}</h2>
              <p className="mt-1.5 text-sm text-navy-500">{c.body}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sgred">
              {c.cta}
              <span className="transition group-hover:translate-x-1">
                &rarr;
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
