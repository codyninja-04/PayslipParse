'use client';

import { useMemo, useState } from 'react';
import RateBanner from '@/components/RateBanner';
import { calculateCpf } from '@/lib/cpf-calc';
import {
  AgeBracket,
  AGE_BRACKET_LABELS,
  CitizenshipStatus,
  CITIZENSHIP_LABELS,
} from '@/lib/cpf-rates';
import { formatSGD, formatDelta } from '@/lib/format';

const AGE_OPTIONS = Object.keys(AGE_BRACKET_LABELS) as AgeBracket[];
const STATUS_OPTIONS = Object.keys(CITIZENSHIP_LABELS) as CitizenshipStatus[];

interface ScenarioInput {
  id: string;
  label: string;
  gross: string;
  ageBracket: AgeBracket;
  status: CitizenshipStatus;
}

function blank(n: number): ScenarioInput {
  return {
    id: Math.random().toString(36).slice(2),
    label: `Offer ${n}`,
    gross: '',
    ageBracket: 'below_55',
    status: 'citizen',
  };
}

export default function ComparePage() {
  const [scenarios, setScenarios] = useState<ScenarioInput[]>([
    { ...blank(1), gross: '4500' },
    { ...blank(2), gross: '5000' },
  ]);
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const computed = useMemo(
    () =>
      scenarios.map((s) => {
        const res = calculateCpf({
          grossSalary: parseFloat(s.gross) || 0,
          ageBracket: s.ageBracket,
          citizenshipStatus: s.status,
        });
        return { input: s, res };
      }),
    [scenarios]
  );

  // The best offer is the one with the highest monthly take-home. Deltas are
  // measured against it.
  const bestTakeHome = Math.max(...computed.map((c) => c.res.takeHome), 0);

  function update(id: string, patch: Partial<ScenarioInput>) {
    setScenarios((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
    setSummary(null);
  }

  function addScenario() {
    if (scenarios.length >= 4) return;
    setScenarios((prev) => [...prev, blank(prev.length + 1)]);
  }

  function removeScenario(id: string) {
    if (scenarios.length <= 2) return;
    setScenarios((prev) => prev.filter((s) => s.id !== id));
    setSummary(null);
  }

  async function getSummary() {
    setSummaryError(null);
    setSummaryLoading(true);
    try {
      const payload = {
        scenarios: computed.map((c) => ({
          label: c.input.label,
          gross: c.res.grossSalary,
          netTakeHome: c.res.takeHome,
          annualNet: c.res.takeHome * 12,
          employerCpf: c.res.employerContribution,
        })),
      };
      const res = await fetch('/api/summarise-offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not summarise.');
      setSummary(data.summary);
    } catch (e) {
      setSummaryError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setSummaryLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Compare offers</h1>
        <p className="mt-1 text-navy-500">
          Enter up to four salary scenarios and see what each is really worth
          after CPF, per month and per year.
        </p>
      </div>

      <RateBanner />

      {/* Inputs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {scenarios.map((s, i) => (
          <div key={s.id} className="card space-y-3">
            <div className="flex items-center justify-between">
              <input
                value={s.label}
                onChange={(e) => update(s.id, { label: e.target.value })}
                className="w-full border-none bg-transparent text-sm font-semibold text-navy outline-none"
              />
              {scenarios.length > 2 && (
                <button
                  onClick={() => removeScenario(s.id)}
                  className="text-navy-300 transition hover:text-sgred"
                  aria-label="Remove scenario"
                >
                  &times;
                </button>
              )}
            </div>
            <div>
              <label className="label text-xs">Monthly gross</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-navy-400">
                  $
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={s.gross}
                  onChange={(e) => update(s.id, { gross: e.target.value })}
                  className="input pl-6 text-sm"
                  placeholder="0"
                />
              </div>
            </div>
            <div>
              <label className="label text-xs">Status</label>
              <select
                value={s.status}
                onChange={(e) =>
                  update(s.id, { status: e.target.value as CitizenshipStatus })
                }
                className="input text-sm"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {CITIZENSHIP_LABELS[o]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label text-xs">Age</label>
              <select
                value={s.ageBracket}
                onChange={(e) =>
                  update(s.id, { ageBracket: e.target.value as AgeBracket })
                }
                className="input text-sm"
                disabled={s.status === 'foreigner'}
              >
                {AGE_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {AGE_BRACKET_LABELS[o]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
        {scenarios.length < 4 && (
          <button
            onClick={addScenario}
            className="card flex min-h-[200px] items-center justify-center border-dashed text-sm font-medium text-navy-400 transition hover:border-navy-400 hover:text-navy"
          >
            + Add another offer
          </button>
        )}
      </div>

      {/* Comparison table */}
      <div className="card overflow-hidden p-0">
        <div className="scroll-thin overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-left text-navy-400">
                <th className="px-5 py-3 font-medium">Metric</th>
                {computed.map((c) => (
                  <th key={c.input.id} className="px-5 py-3 font-semibold text-navy">
                    {c.input.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              <Row
                label="Monthly gross"
                values={computed.map((c) => formatSGD(c.res.grossSalary))}
              />
              <Row
                label="CPF (your deduction)"
                values={computed.map((c) =>
                  formatSGD(c.res.employeeContribution)
                )}
              />
              <Row
                label="CPF (employer adds on)"
                values={computed.map((c) =>
                  formatSGD(c.res.employerContribution)
                )}
                positive
              />
              <Row
                label="Monthly take-home"
                values={computed.map((c) => formatSGD(c.res.takeHome))}
                strong
              />
              <Row
                label="Annual take-home"
                values={computed.map((c) => formatSGD(c.res.takeHome * 12))}
              />
              <Row
                label="Delta vs best take-home"
                values={computed.map((c) =>
                  c.res.takeHome === bestTakeHome && bestTakeHome > 0
                    ? 'Best'
                    : formatDelta(c.res.takeHome - bestTakeHome)
                )}
                delta
              />
            </tbody>
          </table>
        </div>
      </div>

      {/* AI summary */}
      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-navy">Which is actually better</h2>
            <p className="text-sm text-navy-500">
              A plain-English read on the offers, written from the numbers above.
            </p>
          </div>
          <button
            onClick={getSummary}
            disabled={summaryLoading}
            className="btn-accent"
          >
            {summaryLoading ? 'Thinking...' : 'Summarise for me'}
          </button>
        </div>

        {summaryError && (
          <p className="mt-4 rounded-xl border border-sgred/30 bg-sgred/5 px-4 py-3 text-sm text-sgred">
            {summaryError}
          </p>
        )}
        {summary && (
          <p className="mt-4 rounded-xl bg-navy-50 px-4 py-3 text-navy-700">
            {summary}
          </p>
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  values,
  strong = false,
  positive = false,
  delta = false,
}: {
  label: string;
  values: string[];
  strong?: boolean;
  positive?: boolean;
  delta?: boolean;
}) {
  return (
    <tr>
      <td className="px-5 py-3 text-navy-500">{label}</td>
      {values.map((v, i) => {
        let cls = 'text-navy';
        if (strong) cls = 'text-navy font-semibold';
        if (positive) cls = 'text-emerald-600';
        if (delta) {
          cls =
            v === 'Best'
              ? 'text-emerald-600 font-semibold'
              : v.startsWith('-')
                ? 'text-sgred'
                : 'text-navy-500';
        }
        return (
          <td key={i} className={`num px-5 py-3 ${cls}`}>
            {v}
          </td>
        );
      })}
    </tr>
  );
}
