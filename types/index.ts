export type User = {
  id: number;
  name: string;
};

export type Fixture = {
  id: number;
  competition: string;
  opponent: string;
  date: string;
  kickoff: string;
  status: string;
};

export type AvailabilityStatus =
  | "going"
  | "maybe"
  | "cant-go"
  | "undecided";

export type Availability = {
  fixtureId: number;
  userId: number;
  status: AvailabilityStatus;
};