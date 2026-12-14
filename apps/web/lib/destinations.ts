// ponytail: coords/altitudes are approximate and the photos are Unsplash stand-ins.
// Swap in the real/generated images at the same paths in public/img.
export type Dest = {
  id: string;
  name: string;
  region: string;
  coords: string;
  alt: string;
  img: string;
  focus: number; // vertical crop of the photo inside the wide print band (0 top, 1 bottom)
  cuts?: number[]; // depth where each parallax layer starts, when the defaults split the scene badly
};

export const DESTS: Dest[] = [
  { id: 'kasol', name: 'Kasol', region: 'Himachal', coords: '32.01° N, 77.31° E', alt: '1,580 m', img: '/img/kasol.jpg', focus: 0.55, cuts: [0.02, 0.09, 1.1] },
  { id: 'tosh', name: 'Tosh', region: 'Himachal', coords: '32.02° N, 77.45° E', alt: '2,400 m', img: '/img/tosh.jpg', focus: 0.45 },
  { id: 'jibhi', name: 'Jibhi', region: 'Himachal', coords: '31.59° N, 77.36° E', alt: '1,900 m', img: '/img/jibhi.jpg', focus: 0.55 },
  { id: 'manali', name: 'Manali', region: 'Himachal', coords: '32.24° N, 77.19° E', alt: '2,050 m', img: '/img/manali.jpg', focus: 0.5 },
  { id: 'bir', name: 'Bir', region: 'Himachal', coords: '32.04° N, 76.72° E', alt: '1,525 m', img: '/img/bir.jpg', focus: 0.6 },
  { id: 'palolem', name: 'Palolem', region: 'South Goa', coords: '15.01° N, 74.02° E', alt: 'sea level', img: '/img/palolem.jpg', focus: 0.4 },
];
