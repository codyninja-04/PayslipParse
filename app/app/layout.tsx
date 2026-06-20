import DashboardNav from '@/components/DashboardNav';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-navy-50/40">
      <DashboardNav />
      <main className="mx-auto max-w-6xl px-4 py-6 md:py-10">{children}</main>
      <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-navy-400">
        PaySlipParse gives estimates for guidance only. For official figures see
        the CPF Board and IRAS.
      </footer>
    </div>
  );
}
