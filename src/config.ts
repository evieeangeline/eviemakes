export const social = {
  linkedin: "https://www.linkedin.com/in/evangeline-sturges",
  instagram: "https://www.instagram.com/the_little_evie_workshop/",
};

export type ImageCredit = {
  author: string;
  source: string;      // page the original image came from
  license: string;
  licenseUrl: string;
  changes?: string;    // what was changed from the original, e.g. 'background removed'
};

export type HomeBlock = {
  image: string;
  alt: string;
  href?: string;     // internal path, or full URL for projects on their own subdomain
  answer?: string;   // name to guess on /wip — only for blocks linking there
  width?: number;    // px on a wide screen (default 220); shrinks to fit narrow screens
  credit?: ImageCredit;  // required for images that aren't ours, e.g. Creative Commons photos
};

export const homeBlocks: HomeBlock[] = [
  { image: '/images/home/fih crop.png', alt: 'lace fish',         href: 'https://lacefish.eviemakes.com' },
  { image: '/images/home/boat.png',     alt: 'water bottle boat', href: '/wip', answer: 'WATER BOTTLE BOAT' },
  { image: '/images/home/metroexit.png', alt: 'metroexit', href: 'https://metroexit.eviemakes.com', width: 80 },
];
