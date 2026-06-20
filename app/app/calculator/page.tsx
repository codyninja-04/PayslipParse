'use client';

import { useMemo, useState } from 'react';
import RateBanner from '@/components/RateBanner';
import Stat from '@/components/Stat';
import AllocationBar from '@/components/AllocationBar';
import { calculateCpf } from '@/lib/cpf-calc';
import { estimateTax } from '@/lib/tax-rates';
import {
  AgeBracket,
  AGE_BRACKET_LABELS,
  CitizenshipStatus,
  CITIZENSHIP_LABELS,
  OW_CEILING,
} from '@/lib/cpf-rates';
import { formatSGD, formatPercent } from '@/lib/format';

const AGE_OPTIONS = Object.keys(AGE_BRACKET_LABELS) as AgeBracket[];
const STATUS_OPTIONS = Object.keys(CITIZENSHIP_LABELS) as CitizenshipStatus[];

export default function CalculatorPage() {
  const [gross, setGross] = useState<string>('5000');
  const [ageBracket, setAgeBracket] = useState<AgeBracket>('below_55');
  const [status, setStatus] = useState<CitizenshipStatus>('citizen');
  const [otherDeductions, setOtherDeductions] = useState<string>('0');

  const grossNum = parseFloat(gross) || 0;
  const deductionsNum = parseFloat(otherDeductions) || 0;
  const isForeigner = status === 'foreigner';

  const cpf = useMemo(
    () =>
      calculateCpf({
        grossSalary: grossNum,
        ageBracket,
        citizenshipStatus: status,
        otherDeductions: deductionsNum,
      }),
    [grossNum, ageBracket, status, deductionsNum]
  );

  // For foreign PMEs the relevant figure is IRAS tax, not CPF.
  const tax = useMemo(
    () => estimateTax(grossNum * 12, 'non_resident'),
    [grossNum]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">CPF calculator</h1>
        <p className="mt-1 text-navy-500">
          Enter a monthly gross salary to see CPF, take-home pay and the account
          allocation. Switch the status to a foreigner for an IRAS tax estimate
          instead.
        </p>
      </div>

      <RateBanner />

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Inputs */}
        <div className="card space-y-4">
          <div>
            <label className="label" htmlFor="gross">
              Monthly gross salary
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-400">
                $
              </span>
              <input
                id="gross"
                type="number"
                inputMode="decimal"
                min={0}
                value={gross}
                onChange={(e) => setGross(e.target.value)}
                className="input pl-7"
              />
            </div>
            {grossNum > OW_CEILING && !isForeigner && (
              <p className="mt-1.5 text-xs text-sgred">
                Above the {formatSGD(OW_CEILING)} Ordinary Wage ceiling, so CPF
                is capped at the ceiling.
              </p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="status">
              Citizenship status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as CitizenshipStatus)}
              className="input"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {CITIZENSHIP_LABELS[s]}
                </option>
              ))}
            </select>
            {(status === 'pr_year_1' || status === 'pr_year_2') && (
              <p className="mt-1.5 text-xs text-navy-400">
                PRs pay graduated CPF rates in their first two years before
                moving to full rates.
              </p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="age">
              Age bracket
            </label>
            <select
              id="age"
              value={ageBracket}
              onChange={(e) => setAgeBracket(e.target.value as AgeBracket)}
              className="input"
              disabled={isForeigner}
            >
              {AGE_OPTIONS.map((a) => (
                <option key={a} value={a}>
                  {AGE_BRACKET_LABELS[a]}
                </option>
              ))}
            </select>
          </div>

          {!isForeigner && (
            <div>
              <label className="label" htmlFor="other">
                Other monthly deductions
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-400">
                  $
                </span>
                <input
                  id="other"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  value={otherDeductions}
                  onChange={(e) => setOtherDeductions(e.target.value)}
                  className="input pl-7"
                />
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="space-y-4">
          {isForeigner ? (
            <ForeignerResult gross={grossNum} tax={tax} />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Stat
                  label="Take-home pay"
                  value={cpf.takeHome}
                  emphasis="accent"
                  hint="What lands in your bank each month"
                />
                <Stat
                  label="Total cost to employer"
                  value={cpf.totalCostToEmployer}
                  hint="Gross plus employer CPF"
                />
                <Stat
                  label={`Your CPF (${formatPercent(cpf.employeeRate)})`}
                  value={cpf.employeeContribution}
                />
                <Stat
                  label={`Employer CPF (${formatPercent(cpf.employerRate)})`}
                  value={cpf.employerContribution}
                  emphasis="positive"
                />
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-navy">
                    CPF account allocation
                  </h2>
                  <span className="text-sm text-navy-400">
                    Total {formatSGD(cpf.totalContribution)}/mo
                  </span>
                </div>
                <p className="mb-4 mt-1 text-sm text-navy-500">
                  Combined employee and employer contribution, split across your
                  three CPF accounts.
                </p>
                <AllocationBar allocation={cpf.allocation} />
              </div>

              <div className="card">
                <h2 className="mb-3 font-semibold text-navy">
                  Annual projection
                </h2>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <MiniStat
                    label="Annual take-home"
                    value={cpf.takeHome * 12}
                  />
                  <MiniStat
                    label="Annual CPF (you)"
                    value={cpf.employeeContribution * 12}
                  />
                  <MiniStat
                    label="Annual CPF (employer)"
                    value={cpf.employerContribution * 12}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ForeignerResult({
  gross,
  tax,
}: {
  gross: number;
  tax: ReturnType<typeof estimateTax>;
}) {
  return (
    <>
      <div className="rounded-xl border border-navy-100 bg-navy-50 px-4 py-3 text-sm text-navy-600">
        Foreigners on an S Pass, EP or Work Permit do not contribute CPF. Here
        is your estimated IRAS income tax instead.
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat
          label="Monthly take-home (before tax set-aside)"
          value={gross}
          emphasis="accent"
        />
        <Stat
          label="Estimated annual tax"
          value={tax.annualTax}
          emphasis="default"
        />
        <Stat label="Monthly tax equivalent" value={tax.monthlyTax} />
        <Stat
          label="Effective tax rate"
          value={formatPercent(tax.effectiveRate)}
          money={false}
        />
      </div>
      <div className="card text-sm text-navy-500">
        Non-resident employment income is taxed at the higher of a flat 15% or
        the resident progressive rates. This is an estimate before any reliefs.
        Check the IRAS tax calculator for your exact position.
      </div>
    </>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-navy-50 px-2 py-3">
      <p className="text-xs text-navy-400">{label}</p>
      <p className="num mt-1 text-base text-navy">{formatSGD(value)}</p>
    </div>
  );
}
