import photo01 from '../assets/ellyn-ramil/a1.webp';
import photo02 from '../assets/ellyn-ramil/a2.webp';
import photo03 from '../assets/ellyn-ramil/a3.webp';
import photo04 from '../assets/ellyn-ramil/a4.webp';
import photo05 from '../assets/ellyn-ramil/a5.webp';
import photo06 from '../assets/ellyn-ramil/a6.webp';
import photo07 from '../assets/ellyn-ramil/a7.webp';
import photo08 from '../assets/ellyn-ramil/a8.webp';
import photo09 from '../assets/ellyn-ramil/a9.webp';
import photo10 from '../assets/ellyn-ramil/a10.webp';
import photo11 from '../assets/ellyn-ramil/a11.webp';

const photo = (id: string, img: string, caption: string, alt: string) => ({
  id,
  img,
  webpSrcSet: undefined,
  preloadSrc: img,
  caption,
  alt,
});

export const EllynRamilGallery = [
  photo('the-film', photo01, 'The Story in Motion', "Ellyn and Ramil's pre-wedding film portrait"),
  photo('lakeside-dance', photo02, 'A Dance by the Water', 'Ellyn and Ramil sharing a playful lakeside moment'),
  photo('sunlit-arrival', photo03, 'Where Joy Finds Us', 'Ellyn and Ramil smiling together beneath the trees'),
  photo('walking-forward', photo04, 'Hand in Hand', 'Ellyn and Ramil walking hand in hand by the lake'),
  photo('everyday-heroes', photo05, 'In Every Season', 'Ellyn and Ramil sharing a quiet moment beside the water'),
  photo('close-to-you', photo06, 'Close to You', 'Ellyn resting gently against Ramil beneath the trees'),
  photo('wild-hearted', photo07, 'Love, Unscripted', 'Ellyn and Ramil laughing together in the garden'),
  photo('looking-ahead', photo08, 'Our Favorite View', 'Ellyn and Ramil looking toward the horizon together'),
  photo('laughter', photo09, 'The Sound of Us', 'Ellyn and Ramil laughing together on a lakeside deck'),
  photo('bright-days', photo10, 'You Make Life Brighter', 'Ellyn and Ramil smiling together in their work-inspired portraits'),
  photo('the-promise', photo11, 'The Promise', 'Ellyn and Ramil embracing in wedding attire beside the lake'),
];
