// IRAS income tax estimates for the S Pass / EP context mode.
//
// Foreign PMEs do not contribute CPF, so for them the more relevant number is
// income tax. These are the resident progressive brackets and the non-resident
// flat treatment. Review against the IRAS rate table each Year of Assessment.

export const TAX_RATES_LAST_UPDATED = '2025-01-01';

interface TaxBand {
  upTo: number; // upper bound of chargeable income for this band
  rate: number; // marginal rate applied within the band
}

// Resident progressive bands (chargeable income, annual).
export const RESIDENT_BANDS: TaxBand[] = [
  { upTo: 20000, rate: 0 },
  { upTo: 30000, rate: 0.02 },
  { upTo: 40000, rate: 0.035 },
  { upTo: 80000, rate: 0.07 },
  { upTo: 120000, rate: 0.115 },
  { upTo: 160000, rate: 0.15 },
  { upTo: 200000, rate: 0.18 },
  { upTo: 240000, rate: 0.19 },
  { upTo: 280000, rate: 0.195 },
  { upTo: 320000, rate: 0.2 },
  { upTo: 500000, rate: 0.22 },
  { upTo: 1000000, rate: 0.23 },
  { upTo: Infinity, rate: 0.24 },
];

// Non-resident employment income is taxed at a flat 15% or the resident rates,
// whichever yields the higher tax.
export const NON_RESIDENT_FLAT_RATE = 0.15;

export interface TaxResult {
  annualIncome: number;
  annualTax: number;
  monthlyTax: number;
  effectiveRate: number;
  basis: 'resident' | 'non_resident';
}

function residentTax(annualIncome: number): number {
  let tax = 0;
  let lower = 0;
  for (const band of RESIDENT_BANDS) {
    if (annualIncome <= lower) break;
    const taxableInBand = Math.min(annualIncome, band.upTo) - lower;
    if (taxableInBand > 0) tax += taxableInBand * band.rate;
    lower = band.upTo;
  }
  return tax;
}

export function estimateTax(
  annualIncome: number,
  basis: 'resident' | 'non_resident'
): TaxResult {
  const income = Math.max(0, annualIncome || 0);
  let tax: number;

  if (basis === 'non_resident') {
    // Higher of flat 15% or resident-equivalent tax.
    tax = Math.max(income * NON_RESIDENT_FLAT_RATE, residentTax(income));
  } else {
    tax = residentTax(income);
  }

  return {
    annualIncome: income,
    annualTax: Math.round(tax),
    monthlyTax: Math.round(tax / 12),
    effectiveRate: income > 0 ? tax / income : 0,
    basis,
  };
}
