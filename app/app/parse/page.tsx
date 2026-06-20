'use client';

import { useState } from 'react';
import RateBanner from '@/components/RateBanner';
import Stat from '@/components/Stat';
import type { ParsedPayslip } from '@/lib/claude-parse-payslip';
import { formatSGD } from '@/lib/format';

type Mode = 'paste' | 'upload';

interface ParseResponse {
  parsed: ParsedPayslip;
  warning: string | null;
}

export default function ParsePage() {
  const [mode, setMode] = useState<Mode>('paste');
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ParseResponse | null>(null);

  async function handleParse() {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      let res: Response;
      if (mode === 'upload') {
        if (!file) throw new Error('Choose a PDF payslip first.');
        const form = new FormData();
        form.append('file', file);
        res = await fetch('/api/parse-payslip', {
          method: 'POST',
          body: form,
        });
      } else {
        if (rawText.trim().length < 20)
          throw new Error('Paste a bit more of your payslip text to parse it.');
        res = await fetch('/api/parse-payslip', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rawText }),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not parse the payslip.');
      setResult(data as ParseResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Parse a payslip</h1>
        <p className="mt-1 text-navy-500">
          Upload a PDF or paste the text. We extract the figures into a clean
          card. Your payslip text is only sent to the parser, never stored
          unless you save it.
        </p>
      </div>

      <RateBanner />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-4">
          <div className="inline-flex rounded-xl border border-navy-200 p-1">
            <button
              onClick={() => setMode('paste')}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                mode === 'paste'
                  ? 'bg-navy text-white'
                  : 'text-navy-500 hover:text-navy'
              }`}
            >
              Paste text
            </button>
            <button
              onClick={() => setMode('upload')}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                mode === 'upload'
                  ? 'bg-navy text-white'
                  : 'text-navy-500 hover:text-navy'
              }`}
            >
              Upload PDF
            </button>
          </div>

          {mode === 'paste' ? (
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={12}
              placeholder="Paste your payslip text here. Include basic pay, allowances, CPF and net pay lines."
              className="input resize-y font-mono text-sm"
            />
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-navy-200 px-4 py-12 text-center transition hover:border-navy-400">
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setFile(f);
                  setFileName(f?.name ?? null);
                }}
              />
              <span className="text-sm font-medium text-navy">
                {fileName ?? 'Click to choose a PDF payslip'}
              </span>
              <span className="mt-1 text-xs text-navy-400">
                Scanned image PDFs without selectable text may not parse. Use
                paste mode if so.
              </span>
            </label>
          )}

          <button
            onClick={handleParse}
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Parsing...' : 'Parse payslip'}
          </button>

          {error && (
            <div className="rounded-xl border border-sgred/30 bg-sgred/5 px-4 py-3 text-sm text-sgred">
              {error}
              {error.toLowerCase().includes('parse') && (
                <span className="mt-1 block text-navy-500">
                  Try switching to manual entry in the CPF calculator instead.
                </span>
              )}
            </div>
          )}
        </div>

        {/* Result */}
        <div>
          {result ? (
            <ParsedResult result={result} />
          ) : (
            <div className="card flex h-full min-h-[280px] flex-col items-center justify-center text-center text-navy-400">
              <p className="text-sm">
                Your parsed breakdown will appear here once you parse a payslip.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ParsedResult({ result }: { result: ParseResponse }) {
  const p = result.parsed;
  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-navy-500">
            {p.pay_period ?? 'Pay period not detected'}
          </p>
          <p className="text-lg font-semibold text-navy">
            {p.employer_name ?? 'Employer not detected'}
          </p>
        </div>
        <span className="pill bg-emerald-50 text-emerald-600">Parsed</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Gross salary" value={p.gross_salary ?? 0} />
        <Stat label="Net pay" value={p.net_salary ?? 0} emphasis="accent" />
        <Stat label="Basic salary" value={p.basic_salary ?? 0} />
        <Stat label="Allowances" value={p.allowances ?? 0} />
        <Stat
          label="CPF (employee)"
          value={p.cpf_employee_deduction ?? 0}
        />
        <Stat
          label="CPF (employer)"
          value={p.cpf_employer_contribution ?? 0}
          emphasis="positive"
        />
      </div>

      {(p.other_deductions ?? 0) > 0 && (
        <p className="text-sm text-navy-500">
          Other deductions: {formatSGD(p.other_deductions ?? 0)}
        </p>
      )}

      {result.warning && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {result.warning}
        </div>
      )}
    </div>
  );
}
