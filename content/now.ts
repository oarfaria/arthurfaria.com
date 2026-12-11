// "Now" stories on the profile avatar: what I'm up to at the moment.
// Newest last (they play in order). Empty = no ring, avatar is just a photo.
//
// {
//   id: "2027-01-reading",          // unique and stable: marks it as seen
//   date: "2027-01-05",
//   text: "Reading Designing Data-Intensive Applications, 2nd ed.",
//   image: "/now/book.jpg",          // optional, under public/ or a full URL
//   link: { label: "My notes", href: "/saved/web-a4" }, // optional
// },


export interface NowStory {
  id: string;
  date: string;
  text: string;
  image?: string;
  link?: { label: string; href: string };
}

export const nowStories: NowStory[] = [
  {
    id: "2026-12-rickroll",
    date: "2026-12-11",
    text: "What I'm working on right now",
    link: { label: "Take a look", href: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  },
];
