import { NextRequest, NextResponse } from 'next/server';
import { calculateCpf } from '@/lib/cpf-calc';
import { AgeBracket, CitizenshipStatus } from '@/lib/cpf-rates';

export const runtime = 'nodejs';

// Pure CPF math, no AI. Exposed as an endpoint so the figures can be requested
// programmatically, though the calculator page computes the same result
// client-side for instant feedback.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const grossSalary = Number(body.grossSalary);
    const ageBracket = body.ageBracket as AgeBracket;
    const citizenshipStatus = body.citizenshipStatus as CitizenshipStatus;
    const otherDeductions = Number(body.otherDeductions) || 0;

    if (!Number.isFinite(grossSalary) || grossSalary < 0) {
      return NextResponse.json(
        { error: 'grossSalary must be a non-negative number.' },
        { status: 400 }
      );
    }

    const validAges: AgeBracket[] = [
      'below_55',
      '55_to_60',
      '60_to_65',
      'above_65',
    ];
    const validStatuses: CitizenshipStatus[] = [
      'citizen',
      'pr_year_1',
      'pr_year_2',
      'foreigner',
    ];
    if (!validAges.includes(ageBracket)) {
      return NextResponse.json(
        { error: 'Invalid ageBracket.' },
        { status: 400 }
      );
    }
    if (!validStatuses.includes(citizenshipStatus)) {
      return NextResponse.json(
        { error: 'Invalid citizenshipStatus.' },
        { status: 400 }
      );
    }

    const result = calculateCpf({
      grossSalary,
      ageBracket,
      citizenshipStatus,
      otherDeductions,
    });
    return NextResponse.json({ result });
  } catch {
    return NextResponse.json(
      { error: 'Could not calculate CPF for the given inputs.' },
      { status: 400 }
    );
  }
}
