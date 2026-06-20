import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatSGD, formatDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

interface PayslipRow {
  id: string;
  created_at: string;
  label: string | null;
  parsed_data: {
    gross_salary?: number | null;
    net_salary?: number | null;
  } | null;
}

export default async function HistoryPage() {
  const supabase = createClient();

  // Supabase not configured on this deployment.
  if (!supabase) {
    return (
      <EmptyState
        title="History needs Supabase"
        body="Connect a Supabase project and sign in to save parsed payslips and comparisons, then track your pay month over month."
      />
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <EmptyState
        title="Sign in to see your history"
        body="Saved payslips and comparison scenarios live in your account. The calculator and compare tools work without signing in."
        cta
      />
    );
  }

  const { data: payslips } = await supabase
    .from('payslips')
    .select('id, created_at, label, parsed_data')
    .order('created_at', { ascending: false })
    .returns<PayslipRow[]>();

  if (!payslips || payslips.length === 0) {
    return (
      <EmptyState
        title="Nothing saved yet"
        body="Parse a payslip and save it to start tracking your salary progression here."
        cta
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">History</h1>
        <p className="mt-1 text-navy-500">
          Your saved payslips, newest first.
        </p>
      </div>

      <div className="grid gap-3">
        {payslips.map((p) => (
          <div
            key={p.id}
            className="card flex items-center justify-between py-4"
          >
            <div>
              <p className="font-semibold text-navy">
                {p.label ?? 'Untitled payslip'}
              </p>
              <p className="text-xs text-navy-400">
                Saved {formatDate(p.created_at)}
              </p>
            </div>
            <div className="flex gap-6 text-right">
              <div>
                <p className="text-xs text-navy-400">Gross</p>
                <p className="num text-navy">
                  {formatSGD(p.parsed_data?.gross_salary ?? 0)}
                </p>
              </div>
              <div>
                <p className="text-xs text-navy-400">Net</p>
                <p className="num text-sgred">
                  {formatSGD(p.parsed_data?.net_salary ?? 0)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({
  title,
  body,
  cta = false,
}: {
  title: string;
  body: string;
  cta?: boolean;
}) {
  return (
    <div className="card mx-auto max-w-lg text-center">
      <h1 className="text-xl font-bold text-navy">{title}</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm text-navy-500">{body}</p>
      {cta && (
        <Link href="/login" className="btn-primary mt-5">
          Sign in
        </Link>
      )}
    </div>
  );
}
