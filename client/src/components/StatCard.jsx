function StatCard({ title, value, description, icon, accentClass }) {
  return (
    <article className="surface-card relative overflow-hidden p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className={`absolute inset-x-0 top-0 h-1.5 ${accentClass}`} />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-600">{icon}</div>
      </div>
    </article>
  );
}

export default StatCard;
