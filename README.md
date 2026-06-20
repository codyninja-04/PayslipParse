# PaySlipParse

Upload or paste a Singapore payslip and get a clean, human readable breakdown of
your CPF contributions, take-home pay and tax exposure. Compare salary offers
side by side so you can see what a $4,500 versus $5,000 offer actually means
after deductions. No more Googling CPF formulas or fighting with decade-old
government calculators.

## Features

- **Parse payslip** - upload a PDF or paste text, and Claude extracts basic pay,
  allowances, CPF and net pay into a structured card. Works for HDB and private
  sector formats.
- **CPF calculator** - enter gross salary, age bracket and residency status to
  see employee and employer CPF, take-home pay and the OA / SA / MediSave split.
- **Compare offers** - stack up to four scenarios in real take-home terms, per
  month and per year, with a plain-English summary of which is actually better.
- **S Pass / EP tax mode** - foreign PMEs skip CPF and get an IRAS progressive
  tax estimate instead.
- **History** - signed-in users can save parsed payslips and comparisons and
  track pay month over month.

## Tech stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Supabase (Postgres, Auth) with Row Level Security
- Claude API for PDF parsing and the offer summary
- pdf-parse for PDF text extraction
- Deployed on Vercel

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your keys
npm run dev
```

Then open http://localhost:3000.

### Environment variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
```

The calculator and compare tools run fully without any keys. Parsing needs
`ANTHROPIC_API_KEY`, and saving history needs the Supabase keys.

### Database

Run `supabase/schema.sql` in your Supabase SQL editor to create the `payslips`,
`salary_scenarios` and `profiles` tables with RLS enabled.

## How the numbers work

All CPF and tax math is deterministic and lives in `lib/`:

- `lib/cpf-rates.ts` - statutory CPF rate tables, the Ordinary Wage ceiling and
  account allocation ratios. Update these every January when the CPF Board
  revises rates, and bump `RATES_LAST_UPDATED` so the in-app banner reflects it.
- `lib/cpf-calc.ts` - the CPF computation and the employer-contribution sanity
  check used on parsed payslips.
- `lib/tax-rates.ts` - IRAS resident and non-resident tax estimation.

Claude is used for exactly two things: extracting fields from a payslip and
writing the offer comparison summary. Everything else is plain code.

## Notes and scope

Figures are estimates for guidance only. Always confirm against the CPF Board
and IRAS for official numbers. There is no tax filing integration, bank
statement parsing or investment advice by design.
