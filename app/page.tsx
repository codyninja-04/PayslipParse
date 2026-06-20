import Link from 'next/link';
import Logo from '@/components/Logo';
import { formatSGD } from '@/lib/format';
import { OW_CEILING } from '@/lib/cpf-rates';

const FEATURES = [
  {
    title: 'Parse any payslip',
    body: 'Upload a PDF or paste the text. We pull out basic pay, allowances, CPF and net pay into a clean card you can actually read.',
    href: '/app/parse',
  },
  {
    title: 'CPF breakdown calculator',
    body: 'Enter gross, age and residency status. See your employee and employer CPF, take-home pay and the OA / SA / MediSave split.',
    href: '/app/calculator',
  },
  {
    title: 'Compare offers side by side',
    body: 'Stack up to four salary scenarios and see what $4,500 vs $5,000 actually means after deductions, per month and per year.',
    href: '/app/compare',
  },
  {
    title: 'S Pass / EP tax mode',
    body: 'Foreign PME? Skip CPF and get an IRAS progressive tax estimate instead, with your approximate annual and monthly liability.',
    href: '/app/calculator',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <Logo />
        <div className="flex items-center gap-2">
          <Link href="/login" className="btn-ghost px-4 py-2 text-sm">
            Sign in
          </Link>
          <Link href="/app/parse" className="btn-primary px-4 py-2 text-sm">
            Try it free
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-10 md:pt-20">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <span className="pill bg-navy-50 text-navy-600">
              Built for Singapore payslips
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-navy md:text-5xl">
              Understand your payslip in{' '}
              <span className="text-sgred">seconds</span>, not spreadsheets.
            </h1>
            <p className="mt-4 max-w-lg text-lg text-navy-500">
              Upload or paste your payslip and get a clear breakdown of your
              CPF, take-home pay and tax. Compare salary offers by what actually
              lands in your bank, no decade-old government calculator required.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/app/parse" className="btn-primary">
                Parse a payslip
              </Link>
              <Link href="/app/compare" className="btn-ghost">
                Compare two offers
              </Link>
            </div>
            <p className="mt-4 text-sm text-navy-400">
              No sign-up needed to try the calculator and comparison tools.
            </p>
          </div>

          {/* Hero preview card */}
          <div className="relative">
            <div className="card">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-navy-500">
                  March 2025 - TechCorp
                </p>
                <span className="pill bg-emerald-50 text-emerald-600">
                  Parsed
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Preview label="Gross" value={5000} />
                <Preview label="Take-home" value={4000} accent />
                <Preview label="CPF (you)" value={1000} />
                <Preview label="CPF (employer)" value={850} />
              </div>
              <div className="mt-4 rounded-xl bg-navy-50 px-4 py-3 text-sm text-navy-600">
                Ordinary Wage ceiling applied at {formatSGD(OW_CEILING)}/mo.
                Employer CPF looks correct for age under 55.
              </div>
            </div>
            <div className="absolute -right-3 -top-3 hidden h-16 w-16 rounded-2xl bg-sgred/10 md:block" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold text-navy">
          Everything you need to read your pay
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {FEATURES.map((f) => (
            <Link
              key={f.title}
              href={f.href}
              className="card group transition hover:shadow-card-hover"
            >
              <h3 className="flex items-center justify-between text-lg font-semibold text-navy">
                {f.title}
                <span className="text-sgred transition group-hover:translate-x-1">
                  &rarr;
                </span>
              </h3>
              <p className="mt-2 text-sm text-navy-500">{f.body}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="rounded-3xl bg-navy px-8 py-12 text-center">
          <h2 className="text-2xl font-bold text-white md:text-3xl">
            Stop guessing what your offer is worth
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-navy-200">
            See the real take-home difference between two jobs before you sign
            anything.
          </p>
          <Link
            href="/app/compare"
            className="btn-accent mt-6"
          >
            Compare offers now
          </Link>
        </div>
      </section>

      <footer className="border-t border-navy-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm text-navy-400 md:flex-row">
          <Logo />
          <p>
            Estimates for guidance only. Confirm official figures with CPF Board
            and IRAS.
          </p>
        </div>
      </footer>
    </div>
  );
}

function Preview({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-navy-100 p-3">
      <p className="text-xs text-navy-400">{label}</p>
      <p className={`num text-xl ${accent ? 'text-sgred' : 'text-navy'}`}>
        {formatSGD(value)}
      </p>
    </div>
  );
}
