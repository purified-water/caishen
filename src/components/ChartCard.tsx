export function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="app-surface p-4 sm:p-6">
      <h2 className="mb-4 text-xl font-medium text-slate-900">{title}</h2>
      {children}
    </section>
  );
}
