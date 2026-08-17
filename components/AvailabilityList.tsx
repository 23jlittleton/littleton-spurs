"use client";

import { useState } from "react";
import { createClient } from "../utils/supabase/client";

type Person = {
  id: number;
  name: string;
  status: string;
  seatType: string;
  guestName: string;
};

type AvailabilityListProps = {
  fixtureId: number;
  people: Person[];
};

function getSeatType(userId: number) {
  return userId === 1 ? "single" : "block";
}

function getSeatLabel(seatType: string) {
  return seatType === "single"
    ? "Single seat"
    : "3-seat block";
}

export default function AvailabilityList({
  fixtureId,
  people,
}: AvailabilityListProps) {
  const [responses, setResponses] = useState(people);
  const [saving, setSaving] = useState<number | null>(null);

  async function updateAvailability(
    userId: number,
    status: string
  ) {
    setSaving(userId);

    const supabase = createClient();

    const seatType = getSeatType(userId);

    const { error } = await supabase
      .from("availability")
      .upsert(
        {
          fixture_id: fixtureId,
          user_id: userId,
          status: status,
          seat_type: seatType,
          guest_name: null,
        },
        {
          onConflict: "fixture_id,user_id",
        }
      );

    if (error) {
      console.error("Error saving availability:", error);
      setSaving(null);
      return;
    }

    setResponses((current) =>
      current.map((person) =>
        person.id === userId
          ? {
              ...person,
              status: status,
              guestName: "",
            }
          : person
      )
    );

    setSaving(null);
  }

  async function saveGuest(
    userId: number,
    guestName: string
  ) {
    if (!guestName.trim()) {
      return;
    }

    setSaving(userId);

    const supabase = createClient();

    const { error } = await supabase
      .from("availability")
      .update({
        guest_name: guestName.trim(),
      })
      .eq("fixture_id", fixtureId)
      .eq("user_id", userId);

    if (error) {
      console.error("Error saving guest:", error);
      setSaving(null);
      return;
    }

    setResponses((current) =>
      current.map((person) =>
        person.id === userId
          ? {
              ...person,
              guestName: guestName.trim(),
            }
          : person
      )
    );

    setSaving(null);
  }

  return (
    <div className="space-y-3">
      {responses.map((person) => {
        const seatType =
          person.seatType || getSeatType(person.id);

        return (
          <div
            key={person.id}
            className="rounded-2xl bg-slate-800 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-lg font-medium">
                  {person.name}
                </span>

                <p className="mt-1 text-sm text-slate-400">
                  {getSeatLabel(seatType)}
                </p>
              </div>

              <span className="text-sm text-slate-400">
                {saving === person.id
                  ? "Saving..."
                  : person.status === "going"
                    ? "✅ Going"
                    : person.status === "maybe"
                      ? "❓ Maybe"
                      : person.status === "can't_go"
                        ? "❌ Can't Go"
                        : "Awaiting response"}
              </span>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() =>
                  updateAvailability(person.id, "going")
                }
                disabled={saving === person.id}
                className="rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white"
              >
                Going
              </button>

              <button
                onClick={() =>
                  updateAvailability(person.id, "maybe")
                }
                disabled={saving === person.id}
                className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-medium text-black"
              >
                Maybe
              </button>

              <button
                onClick={() =>
                  updateAvailability(
                    person.id,
                    "can't_go"
                  )
                }
                disabled={saving === person.id}
                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white"
              >
                Can't Go
              </button>
            </div>

            {person.status === "can't_go" && (
              <div className="mt-4 rounded-xl bg-slate-700 p-4">
                <p className="text-sm font-medium text-white">
                  This seat is available for a guest
                </p>

                <label className="mt-3 block text-sm text-slate-300">
                  Guest name
                </label>

                <input
                  type="text"
                  value={person.guestName}
                  onChange={(event) => {
                    const value = event.target.value;

                    setResponses((current) =>
                      current.map((item) =>
                        item.id === person.id
                          ? {
                              ...item,
                              guestName: value,
                            }
                          : item
                      )
                    );
                  }}
                  placeholder="Enter guest name"
                  className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-3 text-white outline-none"
                />

                <button
                  onClick={() =>
                    saveGuest(
                      person.id,
                      person.guestName
                    )
                  }
                  disabled={
                    saving === person.id ||
                    !person.guestName.trim()
                  }
                  className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  Save Guest
                </button>

                {person.guestName && (
                  <p className="mt-3 text-sm text-slate-300">
                    Guest: {person.guestName}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}