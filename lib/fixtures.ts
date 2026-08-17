import { createClient } from "../utils/supabase/server";

export async function getFixtures() {
  const supabase = await createClient();

  const { data: fixtures, error } = await supabase
    .from("fixtures")
    .select("*")
    .order("date", { ascending: true })
    .order("kickoff", { ascending: true });

  if (error) {
    console.error("Error loading fixtures:", error);
    return [];
  }

  const { data: availability, error: availabilityError } =
    await supabase
      .from("availability")
      .select("*");

  if (availabilityError) {
    console.error(
      "Error loading availability:",
      availabilityError
    );
  }

  return (fixtures ?? []).map((fixture) => {
    const fixtureAvailability = (availability ?? []).filter(
      (item) => item.fixture_id === fixture.id
    );

    const going = fixtureAvailability.filter(
      (item) => item.status === "going"
    ).length;

    const maybe = fixtureAvailability.filter(
      (item) => item.status === "maybe"
    ).length;

    return {
      ...fixture,
      going,
      maybe,
    };
  });
}

export async function getFixture(id: number) {
  const supabase = await createClient();

  const { data: fixture, error } = await supabase
    .from("fixtures")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !fixture) {
    console.error("Error loading fixture:", error);
    return null;
  }

  const { data: users, error: usersError } =
    await supabase
      .from("users")
      .select("*")
      .eq("is_active", true)
      .order("id");

  if (usersError) {
    console.error("Error loading users:", usersError);
    return null;
  }

  const { data: availability, error: availabilityError } =
    await supabase
      .from("availability")
      .select("*")
      .eq("fixture_id", id);

  if (availabilityError) {
    console.error(
      "Error loading availability:",
      availabilityError
    );
  }

  const people = (users ?? []).map((user) => {
    const existingAvailability = (availability ?? []).find(
      (item) => item.user_id === user.id
    );

    return {
      id: user.id,
      name: user.name,
      status: existingAvailability?.status ?? "undecided",
      seatType: existingAvailability?.seat_type ?? (
        user.id === 1 ? "single" : "block"
      ),
      guestName: existingAvailability?.guest_name ?? "",
    };
  });

  return {
    ...fixture,
    people,
  };
}