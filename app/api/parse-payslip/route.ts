import { NextRequest, NextResponse } from 'next/server';
import { parsePayslip } from '@/lib/claude-parse-payslip';
import { calculateCpf, flagEmployerContribution } from '@/lib/cpf-calc';

export const runtime = 'nodejs';
export const maxDuration = 30;

// Accepts either JSON { rawText } or a multipart form with a PDF file.
// Extracts text (pdf-parse for PDFs), sends it to Claude, then runs a quick
// sanity check on the employer CPF figure before returning.
export async function POST(req: NextRequest) {
  try {
    let rawText = '';
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      const file = form.get('file');
      if (!file || typeof file === 'string') {
        return NextResponse.json(
          { error: 'No PDF file received.' },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await (file as File).arrayBuffer());
      // Lazy import so pdf-parse is only loaded when a file is actually sent.
      const pdfParse = (await import('pdf-parse')).default;
      const parsed = await pdfParse(buffer);
      rawText = parsed.text || '';
      if (rawText.trim().length < 20) {
        return NextResponse.json(
          {
            error:
              'Could not read text from this PDF. It may be a scanned image. Try pasting the text instead.',
          },
          { status: 422 }
        );
      }
    } else {
      const body = await req.json().catch(() => ({}));
      rawText = typeof body.rawText === 'string' ? body.rawText : '';
      if (rawText.trim().length < 20) {
        return NextResponse.json(
          { error: 'Please provide the payslip text to parse.' },
          { status: 400 }
        );
      }
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        {
          error:
            'Parsing is not configured on this deployment. Add an ANTHROPIC_API_KEY to enable it.',
        },
        { status: 503 }
      );
    }

    const parsed = await parsePayslip(rawText);

    // Soft validation: if we have gross and reported employer CPF, check it
    // against the CPF table for a citizen under 55 as a rough guide.
    let warning: string | null = null;
    if (parsed.gross_salary && parsed.cpf_employer_contribution) {
      const expected = calculateCpf({
        grossSalary: parsed.gross_salary,
        ageBracket: 'below_55',
        citizenshipStatus: 'citizen',
      });
      warning = flagEmployerContribution(
        parsed.cpf_employer_contribution,
        expected
      );
    }

    return NextResponse.json({ parsed, warning });
  } catch (err) {
    // Never surface raw API errors to the client.
    console.error('parse-payslip failed:', err);
    return NextResponse.json(
      {
        error:
          'We could not parse this payslip automatically. Try pasting cleaner text or use the manual calculator.',
      },
      { status: 500 }
    );
  }
}
