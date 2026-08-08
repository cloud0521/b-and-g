import photo01 from '../assets/gallery/p1.webp';
import photo02 from '../assets/gallery/p2.webp';
import photo03 from '../assets/gallery/p3.webp';
import photo04 from '../assets/gallery/p4.webp';
import photo05 from '../assets/gallery/p5.webp';
import photo06 from '../assets/gallery/p6.webp';
import photo07 from '../assets/gallery/p7.webp';
import photo08 from '../assets/gallery/p8.webp';
import photo09 from '../assets/gallery/p9.webp';
import photo10 from '../assets/gallery/p10.webp';
import photo11 from '../assets/gallery/p11.webp';

const photo = (id: string, img: string, caption: string, alt: string) => ({
  id,
  img,
  webpSrcSet: undefined,
  preloadSrc: img,
  caption,
  alt,
});

export const ellynramilGallery = [
  photo('our-beginning', photo01, 'Where Our Story Begins', 'A cinematic opening from ellyn and ramil\'s prenup film'),
  photo('a-love-in-bloom', photo02, 'A Love in Bloom', 'ellyn and ramil sharing a flower beneath a blue sky'),
  photo('closer-still', photo03, 'Closer Still', 'ellyn and ramil embracing in the garden'),
  photo('all-my-heart', photo04, 'All My Heart', 'ellyn holding ramil\'s face as they smile together'),
  photo('gentle-promise', photo05, 'A Gentle Promise', 'ramil kissing ellyn on the forehead'),
  photo('joy-like-sunlight', photo06, 'Joy Like Sunlight', 'ellyn and ramil laughing among sparkling bubbles'),
  photo('weathering-together', photo07, 'Whatever the Weather', 'ellyn and ramil smiling together beneath a clear umbrella'),
  photo('under-one-sky', photo08, 'Under One Sky', 'ellyn and ramil looking into each other\'s eyes beneath an umbrella'),
  photo('favorite-place', photo09, 'My Favorite Place', 'ellyn hugging ramil from behind'),
  photo('playful-hearts', photo10, 'Playful Hearts', 'ellyn and ramil sharing a playful portrait'),
  photo('swept-away', photo11, 'Swept Away', 'ramil carrying ellyn as they laugh together'),
];
