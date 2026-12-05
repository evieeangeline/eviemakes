export const social = {
  linkedin: "https://www.linkedin.com/in/evangeline-sturges",
  instagram: "https://www.instagram.com/the_little_evie_workshop/",
};

/** The contents list on the home page. Each category shows its projects as cards. */
export type Category = {
  id: string;        // used in the URL, e.g. /#engineering
  label: string;
  blurb: string;     // one line under the heading in the projects box
};

export const categories: Category[] = [
  { id: 'web',         label: 'web & apps',  blurb: "websites and apps i've built (or vibe coded - sue me!)" },
  { id: 'engineering', label: 'engineering', blurb: 'things i\'ve built in the real world' },
];

export type Project = {
  title: string;
  description: string;
  category: Category['id'];
  href: string;      // internal path, or full URL for projects on their own subdomain
  // What the card shows: a live, scaled-down view of the site, or an image
  preview?: string;  // URL to show live (the site must allow being framed)
  image?: string;    // fills the preview area, cropped to fit
};

export const projects: Project[] = [
  {
    title: 'metro exit strategy',
    description: 'pick the right sydney metro door and step off closest to your exit',
    category: 'web',
    href: 'https://metroexit.eviemakes.com',
    preview: 'https://metroexit.eviemakes.com',
  },
  {
    title: 'hottest 100 tier list',
    description: 'sort the songs of the year into tiers so you know what to vote for in triple j\'s hottest 100 (unofficial, not affiliated with triple j)',
    category: 'web',
    href: 'https://hottest100.eviemakes.com',
    preview: 'https://hottest100.eviemakes.com',
  },
  {
    title: 'water bottle boat',
    description: 'a boat made from plastic water bottles (write-up coming soon)',
    category: 'engineering',
    href: '/wip',
    image: '/images/projects/water-bottle-boat.jpg',
  },
];
