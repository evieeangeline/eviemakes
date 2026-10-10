export const social = {
  linkedin: "https://www.linkedin.com/in/evangeline-sturges",
  instagram: "https://www.instagram.com/the_little_evie_workshop/",
};

export type HomeBlock = {
  image: string;
  alt: string;
  href?: string;     // internal path, or full URL for projects on their own subdomain
  answer?: string;   // name to guess on /wip — only for blocks linking there
};

export const homeBlocks: HomeBlock[] = [
  { image: '/images/home/fih crop.png', alt: 'lace fish',         href: 'https://lacefish.eviemakes.com' },
  { image: '/images/home/boat.png',     alt: 'water bottle boat', href: '/wip', answer: 'WATER BOTTLE BOAT' },
];
