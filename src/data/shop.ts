/** The shop. Prices and claims are the ones on each product's own page. */
export type Look = { name: string; before: string; after: string };
export type Product = {
  id: string;
  name: string;
  cover: string;
  price: string;
  text: string;
  button: string;
  href: string;
  looks: Look[];
  facts: string[];
};

const look = (name: string, dir: string, key: string): Look => ({
  name,
  before: `/images/${dir}/${key}-before.jpg`,
  after: `/images/${dir}/${key}-after.jpg`,
});

export const PRODUCTS: Product[] = [
  {
    id: "chaos-to-calm",
    name: "Chaos to Calm",
    cover: "/images/store/chaos-to-calm-cover.jpg",
    price: "A$5+",
    text: "Two looks pulled off the streets of Japan. Neon & Grey for the nights, Warm Afternoon for the slow days.",
    button: "Get the pack",
    href: "/chaostocalm",
    looks: [look("Neon & Grey", "chaostocalm", "neon-grey"), look("Warm Afternoon", "chaostocalm", "warm-afternoon")],
    facts: [],
  },
  {
    id: "visual-diary-collection",
    name: "Visual Diary Collection",
    cover: "/images/store/visual-diary-cover.jpg",
    price: "Free",
    text: "Three film-inspired looks for street and travel: First Light, Quiet Street, After Dark.",
    button: "Get it free",
    href: "/visualdiary",
    looks: [
      look("First Light", "visualdiary", "firstlight"),
      look("Quiet Street", "visualdiary", "quietstreets"),
      look("After Dark", "visualdiary", "afterdark"),
    ],
    facts: [],
  },
  {
    id: "simple-social",
    name: "Simple Social",
    cover: "/images/store/simple-social-cover.jpg",
    price: "Free iOS app",
    text: "Zine-style carousels and stories, built by a street photographer. Your photos never leave your phone.",
    button: "See the app",
    href: "https://ericescapes.com.au/simplesocial/",
    looks: [],
    facts: ["4:5 posts and 9:16 stories", "Up to 10 slides per carousel", "No subscription, no watermark", "No account, no ads"],
  },
];
