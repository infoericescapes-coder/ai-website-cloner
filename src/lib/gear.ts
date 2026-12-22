import data from "../../content/gear.json";

export type GearItem = {
  id: string;
  name: string;
  short: string;
  role: string;
  photo: string;
  text: string;
  facts: string[];
  review: string;
  still: string;
  buy: string;
  samples: string[];
};
export type GearRest = { heading: string; items: { name: string; note: string; buy: string }[] };

export const GEAR: GearItem[] = data.main;
export const GEAR_REST: GearRest[] = data.rest;
export const GEAR_INTRO: string = data.intro;
export const gearForPost = (slug: string) => GEAR.find((g) => g.review === slug);
