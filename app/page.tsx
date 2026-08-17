import FixtureCard from "../components/FixtureCard";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-md p-6">
        <h1 className="text-4xl font-bold">⚽ Littleton Spurs</h1>
        <p className="mt-2 text-slate-400">
          Tottenham Ticket Manager
        </p>

        <div className="mt-8 space-y-4">
          <FixtureCard
            competition="Premier League"
            opponent="Chelsea"
            date="Saturday 16 August • 15:00"
            going={3}
            maybe={1}
          />

          <FixtureCard
            competition="Champions League"
            opponent="Inter Milan"
            date="Wednesday 17 September • 20:00"
            going={2}
            maybe={2}
          />
        </div>
      </div>
    </main>
  );
}