import AvailabilityMatrix from "../components/AvailabilityMatrix";
import { getFixtures } from "../lib/fixtures";
import { getFixture } from "../lib/fixtures";

export default async function Home() {
  const fixtures = await getFixtures();

  const fixturesWithPeople = await Promise.all(
    fixtures.map(async (fixture) => {
      const fullFixture = await getFixture(fixture.id);

      return {
        ...fixture,
        people: fullFixture?.people ?? [],
      };
    })
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-full p-5">
        <h1 className="text-3xl font-bold">
          ⚽ Littleton Spurs
        </h1>

        <p className="mt-2 text-slate-400">
          Tottenham Ticket Manager
        </p>

        <AvailabilityMatrix fixtures={fixturesWithPeople} />
      </div>
    </main>
  );
}