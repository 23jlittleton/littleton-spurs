type FixtureCardProps = {
  competition: string;
  opponent: string;
  date: string;
  going: number;
  maybe: number;
};

export default function FixtureCard({
  competition,
  opponent,
  date,
  going,
  maybe,
}: FixtureCardProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{competition}</p>

      <h2 className="mt-1 text-2xl font-semibold">
        Tottenham vs {opponent}
      </h2>

      <p className="mt-2 text-slate-500">{date}</p>

      <div className="mt-6 flex gap-2">
        <span className="rounded-full bg-green-600 px-3 py-1 text-sm">
          {going} Going
        </span>

        <span className="rounded-full bg-yellow-600 px-3 py-1 text-sm">
          {maybe} Maybe
        </span>
      </div>
    </div>
  );
}
