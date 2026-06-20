import { OW_CEILING, RATES_LAST_UPDATED } from '@/lib/cpf-rates';
import { formatSGD, formatDate } from '@/lib/format';

// Trust signal: tells the user exactly which rates and ceiling the numbers are
// based on, and when they were last refreshed.
export default function RateBanner() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-navy-100 bg-navy-50 px-4 py-2.5 text-xs text-navy-600">
      <span className="pill bg-white text-navy-600">
        <span className="h-1.5 w-1.5 rounded-full bg-sgred" />
        CPF rates updated {formatDate(RATES_LAST_UPDATED)}
      </span>
      <span>
        Ordinary Wage ceiling{' '}
        <strong className="text-navy">{formatSGD(OW_CEILING)}/mo</strong>
      </span>
      <span className="text-navy-400">
        Always confirm against the CPF Board for official figures.
      </span>
    </div>
  );
}
