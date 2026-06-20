// CPF rate tables for Singapore.
//
// IMPORTANT: these are statutory values published by the CPF Board. Review and
// update them every January when the rates are revised, and bump
// RATES_LAST_UPDATED so the UI banner reflects it.

export const RATES_LAST_UPDATED = '2025-01-01';

export type AgeBracket = 'below_55' | '55_to_60' | '60_to_65' | 'above_65';

export type CitizenshipStatus =
  | 'citizen' // Singapore Citizen or PR 3rd year onwards (full rates)
  | 'pr_year_1'
  | 'pr_year_2'
  | 'foreigner'; // S Pass / EP / Work Permit - no CPF

export interface ContributionRate {
  employee: number;
  employer: number;
}

// Full rates: Singapore Citizens and PRs from their 3rd year onward.
export const CPF_RATES: Record<AgeBracket, ContributionRate> = {
  below_55: { employee: 0.2, employer: 0.17 },
  '55_to_60': { employee: 0.15, employer: 0.15 },
  '60_to_65': { employee: 0.095, employer: 0.115 },
  above_65: { employee: 0.05, employer: 0.075 },
};

// Graduated rates for PRs in their first two years (Graduated/Graduated).
// PRs in year 3 and beyond fall back to the full CPF_RATES table above.
export const PR_GRADUATED_RATES: Record<
  'pr_year_1' | 'pr_year_2',
  Record<AgeBracket, ContributionRate>
> = {
  pr_year_1: {
    below_55: { employee: 0.05, employer: 0.04 },
    '55_to_60': { employee: 0.05, employer: 0.04 },
    '60_to_65': { employee: 0.05, employer: 0.035 },
    above_65: { employee: 0.05, employer: 0.035 },
  },
  pr_year_2: {
    below_55: { employee: 0.15, employer: 0.09 },
    '55_to_60': { employee: 0.125, employer: 0.06 },
    '60_to_65': { employee: 0.075, employer: 0.06 },
    above_65: { employee: 0.05, employer: 0.035 },
  },
};

// Ordinary Wage ceiling: the monthly salary cap that attracts CPF.
// Raised in stages by the CPF Board, currently $6,800/month (2024 onward staging
// continues, confirm against the latest figure each January).
export const OW_CEILING = 6800;

// Additional Wage ceiling on an annual basis.
export const AW_CEILING = 102000;

// How the total CPF contribution is split across the three accounts.
// Allocation shifts with age as more is directed to MediSave and RetireSave.
export const CPF_ALLOCATION: Record<
  AgeBracket,
  { OA: number; SA: number; MA: number }
> = {
  below_55: { OA: 0.6217, SA: 0.1621, MA: 0.2162 },
  '55_to_60': { OA: 0.3694, SA: 0.3076, MA: 0.323 },
  '60_to_65': { OA: 0.149, SA: 0.4045, MA: 0.4465 },
  above_65: { OA: 0.08, SA: 0.08, MA: 0.84 },
};

export const AGE_BRACKET_LABELS: Record<AgeBracket, string> = {
  below_55: '55 and below',
  '55_to_60': 'Above 55 to 60',
  '60_to_65': 'Above 60 to 65',
  above_65: 'Above 65',
};

export const CITIZENSHIP_LABELS: Record<CitizenshipStatus, string> = {
  citizen: 'Citizen / PR (3rd year onward)',
  pr_year_1: 'PR - 1st year',
  pr_year_2: 'PR - 2nd year',
  foreigner: 'Foreigner (S Pass / EP / WP)',
};

export function getContributionRate(
  status: CitizenshipStatus,
  bracket: AgeBracket
): ContributionRate {
  if (status === 'foreigner') return { employee: 0, employer: 0 };
  if (status === 'pr_year_1') return PR_GRADUATED_RATES.pr_year_1[bracket];
  if (status === 'pr_year_2') return PR_GRADUATED_RATES.pr_year_2[bracket];
  return CPF_RATES[bracket];
}
