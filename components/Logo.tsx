import Link from 'next/link';

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2 font-bold">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg ${
          light ? 'bg-white text-navy' : 'bg-navy text-white'
        }`}
        aria-hidden
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M6 3h9l3 3v15H6z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9 9h6M9 13h6M9 17h4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span
        className={`text-lg tracking-tight ${
          light ? 'text-white' : 'text-navy'
        }`}
      >
        PaySlip<span className="text-sgred">Parse</span>
      </span>
    </Link>
  );
}
