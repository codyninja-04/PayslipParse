import { NextRequest, NextResponse } from 'next/server';
import { summariseOffers, OfferScenario } from '@/lib/claude-parse-payslip';

export const runtime = 'nodejs';
export const maxDuration = 30;

// Claude writes the short "which offer is actually better" summary. The numbers
// themselves are computed deterministically on the client and passed in here.
export async function POST(req: NextRequest) {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        {
          error:
            'The summary feature needs an ANTHROPIC_API_KEY. The comparison table still works without it.',
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const scenarios = body.scenarios as OfferScenario[];
    if (!Array.isArray(scenarios) || scenarios.length < 2) {
      return NextResponse.json(
        { error: 'Provide at least two scenarios to compare.' },
        { status: 400 }
      );
    }

    const summary = await summariseOffers(scenarios.slice(0, 4));
    return NextResponse.json({ summary });
  } catch (err) {
    console.error('summarise-offers failed:', err);
    return NextResponse.json(
      { error: 'Could not generate a summary right now.' },
      { status: 500 }
    );
  }
}
