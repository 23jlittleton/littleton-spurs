import AvailabilityList from "../../../components/AvailabilityList";
import { getFixture } from "../../../lib/fixtures";

type FixturePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function FixturePage({
  params,
}: FixturePageProps) {
  const { id } = await params;

  const fixture = await getFixture(Number(id));

  if (!fixture) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <h1 className="text-2xl font-bold">
          Fixture not found
        </h1>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-md p-5">
        <p className="text-sm uppercase tracking-wide text-slate-400">
          {fixture.competition}
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          Tottenham vs {fixture.opponent}
        </h1>

        <p className="mt-2 text-slate-400">
          {fixture.date} • {fixture.kickoff.slice(0, 5)}
        </p>

        <div className="mt-8">
          <AvailabilityList
            fixtureId={fixture.id}
            people={fixture.people}
          />
        </div>
      </div>
    </main>
  );
}