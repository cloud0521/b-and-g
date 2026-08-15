import type { StoryChapter } from './content';
import type { RSVPConfig } from './rsvp';

export interface EventDetails {
  title: string;
  dateTime: string;
  timeLabel: string;
  venue: string;
  address: string;
  mapUrl: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  focalPoint?: string;
}

export interface GiftOption {
  id: string;
  title: string;
  description: string;
  details?: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface EntourageMember {
  id: string;
  name: string;
  role: string;
}

export interface WeddingExperience {
  identity: {
    slug: string;
    coupleNames: string;
    shortNames: string;
    monogramAlt: string;
    weddingDate: string;
  };
  branding: {
    companyName: string;
    signature: string;
  };
  opening: {
    verse: string;
    citation: string;
    musicSrc?: string;
    familyLine: string;
    revealLine: string;
  };
  templateId: string;
  assets: {
    hero: string;
    storyPortrait?: string;
    storyDetail?: string;
    promisePortrait?: string;
    ceremonyVenue?: string;
    receptionVenue?: string;
    attireBackground?: string;
    attirePalette?: string;
    biblePrelude: string;
    leftCurtain: string;
    rightCurtain: string;
    florals: {
      corner: string;
      center: string;
      wedding: string;
      cardBottom: string;
    };
  };
  copy: {
    coverKicker: string;
    scrollCue: string;
    story?: {
      eyebrow: string;
      title: string;
      kicker: string;
      heading: string;
      text: string;
      photoCaption?: string;
      photoAlt?: string;
      quote?: string;
    };
    promise?: {
      eyebrow: string;
      title: string;
      text: string;
      photoAlt?: string;
    };
    gallery: {
      eyebrow: string;
      title: string;
      intro: string;
      instructions: string;
      filmLabel?: string;
      filmUrl?: string;
    };
    attireNote: string;
    guestGuide: {
      eyebrow: string;
      title: string;
      intro: string;
    };
    closingLine: string;
  };
  schedule: {
    ceremony: EventDetails;
    reception: EventDetails;
    dressCode: {
      name: string;
      description: string;
      colors: string[];
    };
  };
  chapters?: StoryChapter[];
  gallery: GalleryItem[];
  entourage?: EntourageMember[];
  gifts?: GiftOption[];
  rsvp: RSVPConfig;
  faqs?: FAQItem[];
}
