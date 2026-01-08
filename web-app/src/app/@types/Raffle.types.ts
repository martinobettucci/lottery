export type Participant = string;

export interface Prize {
  id: string;
  name: string;
  premium: number;
}

export interface Contest {
  name: string;
  participants: Participant[];
  prizes: Prize[];
  randomSeed: number;
}
