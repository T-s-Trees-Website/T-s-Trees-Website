const directory = "/trees";
const galleryPhotos = Array.from(
  { length: 25 },
  (_, index) =>
    `${directory}/project-${String(index + 1).padStart(2, "0")}.webp`,
);

export const siteAssets = {
  logo: `${directory}/logo.png`,
  footerLogo: `${directory}/footer-logo.png`,
  hero: `${directory}/hero.webp`,
  about: `${directory}/about.webp`,
  banner: `${directory}/banner.webp`,
  facebook: `${directory}/facebook.png`,
  tiktok: `${directory}/tiktok.png`,
  services: {
    removal: `${directory}/removal.webp`,
    hedge: `${directory}/hedge.webp`,
    clearing: `${directory}/clearing.webp`,
    stump: `${directory}/stump.webp`,
    rescue: `${directory}/rescue.webp`,
    hauling: `${directory}/hauling.webp`,
    pruning: `${directory}/pruning.webp`,
  },
  gallery: galleryPhotos.slice(0, 15),
} as const;

export const pageImages = {
  about: "/trees/about-feature.webp",
  contact: "/trees/contact-feature.webp",
  galleryHero: "/trees/gallery-feature.webp",
  servicesHero: "/trees/services-feature.webp",
  serviceBanner: "/trees/service-banner.webp",
  gallery: galleryPhotos,
  services: {
    "aerial-cat-rescue": ["/trees/rescue.webp"],
    hauling: [
      "/trees/project-05.webp",
      "/trees/hauling-2.webp",
      "/trees/hauling-3.webp",
      "/trees/hauling-4.webp",
      "/trees/project-06.webp",
    ],
    "hedge-trimming": [
      "/trees/hedge.webp",
      "/trees/hedge-trimming-2.webp",
      "/trees/hedge-trimming-3.webp",
    ],
    "stump-grinding": [
      "/trees/stump.webp",
      "/trees/stump-grinding-2.webp",
      "/trees/stump-grinding-3.webp",
      "/trees/stump-grinding-4.webp",
    ],
    "tree-pruning": [
      "/trees/tree-pruning-1.webp",
      "/trees/tree-pruning-2.webp",
      "/trees/tree-pruning-3.webp",
      "/trees/tree-pruning-4.webp",
    ],
    treeremoval: [
      "/trees/removal.webp",
      "/trees/treeremoval-2.webp",
      "/trees/treeremoval-3.webp",
      "/trees/tree-pruning-4.webp",
    ],
  },
} as const;
