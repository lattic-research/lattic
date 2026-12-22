/**
 * The Lattic logo, redrawn as vectors from "Lattic logo.jpeg" (1080 x 1087 px).
 * Coordinates are in that image's pixel space, so the mark and the wordmark keep their original proportions.
 *
 *  - LOGO_DOTS: the 52 dots of the hexagonal lattice, as [x, y, brightness 0..1].
 *  - WORDMARK: the outlined stencil "LATTIC", one closed path per stencil piece.
 */

/** viewBox for the dot mark alone. */
export const MARK_BOX = { x: 316, y: 162, w: 446, h: 482 };
/** viewBox for the wordmark alone. */
export const WORD_BOX = { x: 246, y: 704, w: 588, h: 121 };
/** viewBox for the full stacked logo (mark above wordmark). */
export const FULL_BOX = { x: 236, y: 152, w: 608, h: 680 };

export const DOT_R = 8.2;

export const LOGO_DOTS: [number, number, number][] = [
  [553.0, 174.6, 0.85],
  [601.0, 205.4, 0.87],
  [496.4, 206.1, 0.86],
  [648.7, 236.1, 0.87],
  [544.8, 237.3, 0.92],
  [440.8, 237.8, 0.88],
  [698.4, 267.9, 0.86],
  [593.3, 268.1, 0.93],
  [488.6, 268.7, 0.93],
  [385.1, 269.5, 0.87],
  [642.4, 299.3, 0.93],
  [537.1, 299.7, 0.97],
  [749.2, 300.3, 0.83],
  [432.9, 300.6, 0.93],
  [328.9, 301.6, 0.83],
  [586.5, 330.9, 0.99],
  [481.1, 331.5, 0.96],
  [693.3, 332.2, 0.89],
  [377.0, 332.5, 0.9],
  [529.8, 362.7, 1.0],
  [425.6, 364.0, 0.94],
  [637.5, 364.1, 0.95],
  [749.3, 369.3, 0.85],
  [328.7, 369.4, 0.84],
  [474.3, 394.8, 0.98],
  [581.5, 395.6, 1.0],
  [376.9, 400.6, 0.89],
  [693.4, 401.0, 0.91],
  [525.1, 426.7, 1.0],
  [425.9, 431.9, 0.94],
  [637.8, 432.6, 0.96],
  [329.0, 436.8, 0.84],
  [749.3, 438.1, 0.84],
  [474.4, 463.3, 0.97],
  [582.3, 464.1, 0.97],
  [377.1, 468.1, 0.9],
  [693.8, 469.5, 0.9],
  [525.4, 495.0, 0.96],
  [426.0, 500.1, 0.91],
  [638.4, 501.3, 0.92],
  [329.1, 504.7, 0.82],
  [749.4, 506.2, 0.84],
  [474.7, 531.2, 0.91],
  [582.5, 532.8, 0.91],
  [377.1, 535.8, 0.84],
  [694.2, 538.0, 0.85],
  [525.7, 563.3, 0.89],
  [426.2, 567.6, 0.85],
  [638.3, 569.5, 0.85],
  [474.8, 599.4, 0.84],
  [582.5, 601.2, 0.84],
  [525.7, 631.6, 0.82],
];

/** The centre dot of the lattice. */
export const CENTER = { x: 525.1, y: 426.7 };

/** Stencil wordmark: each letter is one or two closed outline paths (drawn as strokes, like the original). */
export const WORDMARK: { letter: string; paths: string[] }[] = [
  { letter: "L", paths: ["M250 708H272V778H250Z", "M250 799H313V821H250Z"] },
  { letter: "A", paths: ["M344 821L386 708H390L433 821H411L388 757L366 821Z"] },
  { letter: "T", paths: ["M465 708H533V727H465Z", "M488 748H510V821H488Z"] },
  { letter: "T", paths: ["M565 708H633V727H565Z", "M588 748H611V821H588Z"] },
  { letter: "I", paths: ["M678 708H700V802H713V821H665V802H678Z"] },
  { letter: "C", paths: ["M829 708H797A54 56.5 0 0 0 797 821H829V800H797A32 35 0 0 1 797 730H808V752H829Z"] },
];
