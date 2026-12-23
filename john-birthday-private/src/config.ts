export const config = {
  name: "john",
  sender: "ysa",
  age: 23,
  intro: "a little something for you",
  hint: "first clap",
  noteEnabled: false,
};
export type Letter = {
  paragraphs: string[];
  images?: { src: string; caption?: string; after: number; alt: string }[];
  note?: string;
  date?: string;
  annotation?: string;
};
