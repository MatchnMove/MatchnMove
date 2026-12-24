export function ReviewFacts({ facts }: { facts: Array<{ label: string; value: string }> }) {
  return (
    <dl className="divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white px-6 shadow-lift">
      {facts.map((fact) => (
        <div key={fact.label} className="flex items-baseline justify-between gap-6 py-4">
          <dt className="text-sm font-semibold text-slate-500">{fact.label}</dt>
          <dd className="text-right font-extrabold text-ink">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
