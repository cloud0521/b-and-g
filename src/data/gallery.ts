import photo01 from '../assets/john-kaye/a1.webp';
import photo02 from '../assets/john-kaye/a2.webp';
import photo03 from '../assets/john-kaye/a3.webp';
import photo04 from '../assets/john-kaye/a4.webp';
import photo05 from '../assets/john-kaye/a5.webp';
import photo06 from '../assets/john-kaye/a6.webp';
import photo07 from '../assets/john-kaye/a7.webp';
import photo08 from '../assets/john-kaye/a8.webp';
import photo09 from '../assets/john-kaye/a9.webp';
import photo10 from '../assets/john-kaye/a10.webp';
import photo11 from '../assets/john-kaye/a11.webp';
import photo12 from '../assets/john-kaye/a12.webp';

const photo = (id: string, img: string, caption: string, alt: string) => ({
  id,
  img,
  webpSrcSet: undefined,
  preloadSrc: img,
  caption,
  alt,
});

export const johnKayeGallery = [
  photo('the-film', photo01, 'The Story in Motion', "John and Kaye's pre-wedding film portrait"),
  photo('lakeside-dance', photo02, 'A Dance by the Water', 'John and Kaye sharing a playful lakeside moment'),
  photo('sunlit-arrival', photo03, 'Where Joy Finds Us', 'John and Kaye smiling together beneath the trees'),
  photo('walking-forward', photo04, 'Hand in Hand', 'John and Kaye walking hand in hand by the lake'),
  photo('everyday-heroes', photo05, 'In Every Season', 'John and Kaye sharing a quiet moment beside the water'),
  photo('close-to-you', photo06, 'Close to You', 'Kaye resting gently against John beneath the trees'),
  photo('wild-hearted', photo07, 'Love, Unscripted', 'John and Kaye laughing together in the garden'),
  photo('looking-ahead', photo08, 'Our Favorite View', 'John and Kaye looking toward the horizon together'),
  photo('laughter', photo09, 'The Sound of Us', 'John and Kaye laughing together on a lakeside deck'),
  photo('bright-days', photo10, 'You Make Life Brighter', 'John and Kaye smiling together in their work-inspired portraits'),
  photo('the-promise', photo11, 'The Promise', 'John and Kaye embracing in wedding attire beside the lake'),
  photo('always-you', photo12, 'Always You', 'John and Kaye sharing a joyful conversation beneath the trees'),
];
