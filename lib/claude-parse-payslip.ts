// Claude is used for exactly two things in this app: extracting fields from a
// raw payslip, and writing the plain-English "which offer is better" summary.
// Everything else stays deterministic.

import Anthropic from '@anthropic-ai/sdk';

export interface ParsedPayslip {
  basic_salary: number | null;
  allowances: number | null;
  gross_salary: number | null;
  cpf_employee_deduction: number | null;
  cpf_employer_contribution: number | null;
  other_deductions: number | null;
  net_salary: number | null;
  pay_period: string | null;
  employer_name: string | null;
}

function getClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is not configured');
  }
  return new Anthropic({ apiKey });
}

// Claude sometimes wraps JSON in markdown fences despite being told not to.
// Strip them defensively before parsing.
function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1) {
    return text.slice(firstBrace, lastBrace + 1);
  }
  return text.trim();
}

export async function parsePayslip(rawText: string): Promise<ParsedPayslip> {
  const client = getClient();

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1000,
    messages: [
      {
        role: 'user',
        content: `Extract the following fields from this Singapore payslip text. Return only valid JSON with no markdown or explanation.

Fields to extract:
- basic_salary (number)
- allowances (number, sum of all allowances)
- gross_salary (number)
- cpf_employee_deduction (number)
- cpf_employer_contribution (number)
- other_deductions (number)
- net_salary (number)
- pay_period (string, e.g. "March 2025")
- employer_name (string)

If a field is not found, set it to null. Do not include bonus or variable components in basic_salary; treat one-off bonuses as allowances only if they are clearly part of this month's gross.

Payslip text:
${rawText}`,
      },
    ],
  });

  const block = response.content[0];
  if (block.type !== 'text') {
    throw new Error('Unexpected response format from Claude');
  }

  return JSON.parse(extractJson(block.text)) as ParsedPayslip;
}

export interface OfferScenario {
  label: string;
  gross: number;
  netTakeHome: number;
  annualNet: number;
  employerCpf: number;
}

// Short, opinionated summary comparing the scenarios. Kept to a few sentences
// so it reads like advice from a friend, not a wall of text.
export async function summariseOffers(
  scenarios: OfferScenario[]
): Promise<string> {
  const client = getClient();

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 400,
    messages: [
      {
        role: 'user',
        content: `You are helping someone in Singapore compare job offers by real take-home pay. Here are the scenarios (all figures in SGD):

${scenarios
  .map(
    (s) =>
      `- ${s.label}: gross $${s.gross}/mo, net take-home $${s.netTakeHome}/mo, annual net $${s.annualNet}, employer CPF $${s.employerCpf}/mo`
  )
  .join('\n')}

In 2 to 4 short sentences, say which offer is actually better in real take-home terms and why. Mention the annual difference in dollars. Be direct and practical. Do not use markdown, headers, or bullet points.`,
      },
    ],
  });

  const block = response.content[0];
  if (block.type !== 'text') {
    throw new Error('Unexpected response format from Claude');
  }
  return block.text.trim();
}
