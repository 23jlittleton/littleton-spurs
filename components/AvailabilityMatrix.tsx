"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "../utils/supabase/client";
import { teamCrests } from "../data/teamCrests";

type Person = {
  id: number;
  name: string;
  status: string;
};

type Fixture = {
  id: number;
  competition: string;
  opponent: string;
  date: string;
  kickoff: string;
  people: Person[];
};

type AvailabilityMatrixProps = {
  fixtures: Fixture[];
};

function getStatusSymbol(status: string) {
  switch (status) {
    case "going":
      return "🟢";
    case "maybe":
      return "🟠";
    case "can't_go":
      return "🔴";
    default:
      return "⚪";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "going":
      return "Going";
    case "maybe":
      return "Maybe";
    case "can't_go":
      return "Can't Go";
    default:
      return "Awaiting";
  }
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(
    "en-GB",
    {
      day: "numeric",
      month: "short",
    }
  );
}

function isUpcoming(fixture: Fixture) {
  const fixtureDateTime = new Date(
    `${fixture.date}T${fixture.kickoff}`
  );

  return fixtureDateTime >= new Date();
}

export default function AvailabilityMatrix({
  fixtures,
}: AvailabilityMatrixProps) {
  const [matrixFixtures, setMatrixFixtures] = useState(
    fixtures.filter(isUpcoming)
  );

  const [openCell, setOpenCell] = useState<string | null>(
    null
  );

  const [savingCell, setSavingCell] = useState<string | null>(
    null
  );

  async function updateAvailability(
    fixtureId: number,
    userId: number,
    status: string
  ) {
    const cellKey = `${fixtureId}-${userId}`;

    setSavingCell(cellKey);

    const supabase = createClient();

    const seatType =
      userId === 1 ? "single" : "block";

    const { error } = await supabase
      .from("availability")
      .upsert(
        {
          fixture_id: fixtureId,
          user_id: userId,
          status,
          seat_type: seatType,
          guest_name: null,
        },
        {
          onConflict: "fixture_id,user_id",
        }
      );

    if (error) {
      console.error(
        "Error saving availability:",
        error
      );

      setSavingCell(null);
      return;
    }

    setMatrixFixtures((currentFixtures) =>
      currentFixtures.map((fixture) => {
        if (fixture.id !== fixtureId) {
          return fixture;
        }

        return {
          ...fixture,
          people: fixture.people.map((person) =>
            person.id === userId
              ? {
                  ...person,
                  status,
                }
              : person
          ),
        };
      })
    );

    setOpenCell(null);
    setSavingCell(null);
  }

  const people = matrixFixtures[0]?.people ?? [];

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 font-sans">
      <div className="overflow-x-auto">
        <table className="border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 z-20 min-w-[150px] border-b border-r border-slate-800 bg-slate-900 px-5 py-5 text-left align-middle text-base font-semibold tracking-tight text-white">
                Player
              </th>

              {matrixFixtures.map((fixture) => {
                const crest = teamCrests[fixture.opponent];

                return (
                  <th
                    key={fixture.id}
                    className="min-w-[150px] border-b border-slate-800 px-4 py-5 text-center align-middle"
                  >
                    <Link
                      href={`/fixture/${fixture.id}`}
                      className="block rounded-lg px-2 py-2 transition hover:bg-slate-800"
                    >
                      {crest ? (
                        <img
                          src={crest}
                          alt={`${fixture.opponent} crest`}
                          className="mx-auto h-10 w-10 object-contain"
                        />
                      ) : (
                        <div className="mx-auto flex h-10 w-10 items-center justify-center text-xl">
                          ⚽
                        </div>
                      )}

                      <div className="mt-3 text-base font-semibold leading-tight tracking-tight text-white">
                        {fixture.opponent}
                      </div>

                      <div className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                        {fixture.competition}
                      </div>

                      <div className="mt-2 text-sm font-medium text-slate-300">
                        {formatDate(fixture.date)}
                      </div>

                      <div className="mt-0.5 text-sm font-medium text-slate-500">
                        {fixture.kickoff.slice(0, 5)}
                      </div>
                    </Link>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {people.map((person, personIndex) => {
              const openUpwards =
                personIndex >= people.length - 2;

              return (
                <tr key={person.id}>
                  <td className="sticky left-0 z-10 border-r border-t border-slate-800 bg-slate-900 px-5 py-5 align-middle">
                    <span className="whitespace-nowrap text-base font-semibold tracking-tight text-white">
                      {person.name}
                    </span>
                  </td>

                  {matrixFixtures.map((fixture) => {
                    const fixturePerson =
                      fixture.people.find(
                        (item) => item.id === person.id
                      );

                    const status =
                      fixturePerson?.status ?? "undecided";

                    const cellKey = `${fixture.id}-${person.id}`;

                    const isOpen =
                      openCell === cellKey;

                    const isSaving =
                      savingCell === cellKey;

                    return (
                      <td
                        key={cellKey}
                        className="relative border-t border-slate-800 px-4 py-5 text-center align-middle"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenCell(
                              isOpen ? null : cellKey
                            )
                          }
                          disabled={isSaving}
                          className="w-full rounded-lg px-2 py-2 transition hover:bg-slate-800 disabled:opacity-50"
                          title={getStatusLabel(status)}
                        >
                          <div className="text-xl leading-none">
                            {isSaving
                              ? "⏳"
                              : getStatusSymbol(status)}
                          </div>

                          <div className="mt-2 text-xs font-medium tracking-tight text-slate-500">
                            {isSaving
                              ? "Saving..."
                              : getStatusLabel(status)}
                          </div>
                        </button>

                        {isOpen && !isSaving && (
                          <div
                            className={`absolute left-1/2 z-[100] w-36 -translate-x-1/2 rounded-xl border border-slate-700 bg-slate-800 p-2 font-sans shadow-2xl ${
                              openUpwards
                                ? "bottom-full mb-2"
                                : "top-full mt-2"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                updateAvailability(
                                  fixture.id,
                                  person.id,
                                  "going"
                                )
                              }
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-white hover:bg-slate-700"
                            >
                              🟢 Going
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updateAvailability(
                                  fixture.id,
                                  person.id,
                                  "maybe"
                                )
                              }
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-white hover:bg-slate-700"
                            >
                              🟠 Maybe
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updateAvailability(
                                  fixture.id,
                                  person.id,
                                  "can't_go"
                                )
                              }
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-white hover:bg-slate-700"
                            >
                              🔴 Can't Go
                            </button>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>

          <tfoot>
            <tr>
              <td className="sticky left-0 z-10 border-r border-t border-slate-700 bg-slate-800 px-5 py-5 align-middle">
                <span className="text-base font-semibold tracking-tight text-white">
                  Summary
                </span>
              </td>

              {matrixFixtures.map((fixture) => {
                const going = fixture.people.filter(
                  (person) =>
                    person.status === "going"
                ).length;

                const maybe = fixture.people.filter(
                  (person) =>
                    person.status === "maybe"
                ).length;

                const cantGo = fixture.people.filter(
                  (person) =>
                    person.status === "can't_go"
                ).length;

                const awaiting = fixture.people.filter(
                  (person) =>
                    !person.status ||
                    person.status === "undecided"
                ).length;

                return (
                  <td
                    key={fixture.id}
                    className="border-t border-slate-700 bg-slate-800 px-4 py-5 text-center align-middle"
                  >
                    <div className="flex flex-col gap-1.5 text-xs font-medium">
                      <span className="text-green-400">
                        🟢 {going}
                      </span>

                      <span className="text-amber-400">
                        🟠 {maybe}
                      </span>

                      <span className="text-red-400">
                        🔴 {cantGo}
                      </span>

                      <span className="text-slate-400">
                        ⚪ {awaiting}
                      </span>
                    </div>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}