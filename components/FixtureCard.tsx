type FixtureCardProps = {
  competition: string;
  opponent: string;
  date: string;
  going: number;
  maybe: number;
  children?: React.ReactNode;
};

export default function FixtureCard({
  competition,
  opponent,
  date,
  going,
  maybe,
  children,
}: FixtureCardProps) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900">
      <div className="p-6">
        <p className="text-sm font-medium uppercase tracking-wide text-slate-400">
          {competition}
        </p>

        <h2 className="mt-3 text-3xl font-bold text-white">
          Tottenham vs {opponent}
        </h2>

        <p className="mt-4 text-lg text-slate-400">
          {date}
        </p>

        <div className="mt-8 flex gap-3">
          <span className="rounded-full bg-green-600 px-5 py-3 text-lg font-medium text-white">
            {going} Going
          </span>

          <span className="rounded-full bg-amber-500 px-5 py-3 text-lg font-medium text-black">
            {maybe} Maybe
          </span>
        </div>
      </div>

      {children && (
        <div className="border-t border-slate-800">
          {children}
        </div>
      )}
    </div>
  );
}