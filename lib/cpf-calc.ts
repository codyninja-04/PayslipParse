// Deterministic CPF math. No AI involved here on purpose - these numbers need to
// be reproducible and auditable against the MOM / CPF Board tables.

import {
  AgeBracket,
  CitizenshipStatus,
  CPF_ALLOCATION,
  getContributionRate,
  OW_CEILING,
} from './cpf-rates';

export interface CpfInput {
  grossSalary: number; // monthly ordinary wage
  ageBracket: AgeBracket;
  citizenshipStatus: CitizenshipStatus;
  otherDeductions?: number; // non-CPF deductions, e.g. salary advance recovery
}

export interface CpfResult {
  grossSalary: number;
  cpfableWage: number; // gross capped at the OW ceiling
  employeeRate: number;
  employerRate: number;
  employeeContribution: number;
  employerContribution: number;
  totalContribution: number;
  otherDeductions: number;
  takeHome: number; // what actually lands in the bank
  totalCostToEmployer: number; // gross + employer CPF
  allocation: { OA: number; SA: number; MA: number };
}

// CPF contributions are rounded to the nearest dollar, with the employee share
// rounding the cents off the total (CPF Board convention).
function roundDollar(n: number): number {
  return Math.round(n);
}

export function calculateCpf(input: CpfInput): CpfResult {
  const gross = Math.max(0, input.grossSalary || 0);
  const otherDeductions = Math.max(0, input.otherDeductions || 0);
  const cpfableWage = Math.min(gross, OW_CEILING);

  const rate = getContributionRate(input.citizenshipStatus, input.ageBracket);

  const employeeContribution = roundDollar(cpfableWage * rate.employee);
  const employerContribution = roundDollar(cpfableWage * rate.employer);
  const totalContribution = employeeContribution + employerContribution;

  const takeHome = gross - employeeContribution - otherDeductions;
  const totalCostToEmployer = gross + employerContribution;

  // Split the combined contribution across the three CPF accounts.
  const split =
    input.citizenshipStatus === 'foreigner'
      ? { OA: 0, SA: 0, MA: 0 }
      : CPF_ALLOCATION[input.ageBracket];

  const oa = roundDollar(totalContribution * split.OA);
  const ma = roundDollar(totalContribution * split.MA);
  // SA absorbs the rounding remainder so the three accounts always sum to total.
  const sa = totalContribution - oa - ma;

  return {
    grossSalary: gross,
    cpfableWage,
    employeeRate: rate.employee,
    employerRate: rate.employer,
    employeeContribution,
    employerContribution,
    totalContribution,
    otherDeductions,
    takeHome,
    totalCostToEmployer,
    allocation: { OA: oa, SA: sa, MA: ma },
  };
}

// Sanity check used by the parser flow: does the employer contribution on a
// payslip roughly match what the CPF table says it should be? Returns null when
// everything looks fine, otherwise a human readable warning.
export function flagEmployerContribution(
  reportedEmployer: number,
  expected: CpfResult
): string | null {
  if (!reportedEmployer || expected.employerContribution === 0) return null;
  const diff = Math.abs(reportedEmployer - expected.employerContribution);
  const tolerance = Math.max(2, expected.employerContribution * 0.02);
  if (diff > tolerance) {
    return `Employer CPF on the payslip ($${reportedEmployer.toLocaleString()}) differs from the expected $${expected.employerContribution.toLocaleString()} for this age and gross. Worth double checking against the MOM CPF table.`;
  }
  return null;
}

export function annualProjection(monthly: number): number {
  return monthly * 12;
}
