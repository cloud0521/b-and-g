import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, Clock3, ExternalLink, Gift, MapPin, Music2, Pause, Play, Send } from 'lucide-react';

import logo from './assets/ellyn-ramil/logo.webp';
import curtainLogo from './assets/ellyn-ramil/curtain-logo.webp';
import hero from './assets/ellyn-ramil/m2.webp';
import storyPortrait from './assets/ellyn-ramil/a7.webp';
import storyDetail from './assets/ellyn-ramil/a9.webp';
import promisePortrait from './assets/ellyn-ramil/a11.webp';
import floralCorner from './assets/ellyn-ramil/florals/s7.webp';
import floralCenter from './assets/ellyn-ramil/florals/s2.webp';
import floralWedding from './assets/ellyn-ramil/florals/s5.webp';
import floralCardBottom from './assets/ellyn-ramil/florals/s9.webp';
import churchVenue from './assets/church-venue.webp';
import receptionVenue from './assets/reception-venue.webp';
import attireBackground from './assets/attire-bg.webp';
import leftCurtain from './assets/leftCurtain.webp';
import rightCurtain from './assets/rightCurtain.webp';
import biblePrelude from './assets/bible.webp';
import colorPalette from './assets/r-to-g.webp';
import { EllynRamilGallery } from './data/gallery';
import { useWeddingExperience } from './contexts/WeddingExperienceContext';
import { isSupabaseConfigured, supabase, weddingSlug } from './lib/supabase';

const ease = [0.16, 1, 0.3, 1];
const chapters = ['Cover', 'Our Story', 'Wedding Day', 'Album', 'RSVP'];
const PRENUP_FILM_URL = 'https://www.facebook.com/reel/2128534698083934';
const imageLoadCache = new Map();

function preloadImage(src) {
  if (imageLoadCache.has(src)) return imageLoadCache.get(src);
  const request = new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = async () => {
      try { await image.decode?.(); } catch { /* The file loaded even if explicit decoding is unavailable. */ }
      resolve(src);
    };
    image.onerror = () => reject(new Error(`Unable to load image: ${src}`));
    image.src = src;
  });
  imageLoadCache.set(src, request);
  return request;
}

function Reveal({ children, className = '', delay = 0, amount = 0.25, style }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduced ? 0 : 22, scale: reduced ? 1 : 0.985, filter: reduced ? 'none' : 'blur(9px)' }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, amount, margin: '-5% 0px -5% 0px' }}
      transition={{ duration: reduced ? 0.15 : 0.82, delay, ease }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

function FloralAccent({ src, className, delay = 0, flip = false, rotation = 0 }) {
  const reduced = useReducedMotion();
  return (
    <motion.img
      src={src}
      alt=""
      aria-hidden="true"
      className={`floral-accent ${className}`}
      initial={{ 
        opacity: 0, 
        scale: reduced ? 1 : .84, 
        rotate: reduced ? rotation : (flip ? 4 + rotation : -4 + rotation), 
        x: reduced ? 0 : flip ? 18 : -18 
      }}
      whileInView={{ opacity: 1, scale: 1, rotate: rotation, x: 0 }}
      viewport={{ once: true, amount: .25 }}
      transition={{ duration: reduced ? .15 : 1.15, delay, ease }}
    />
  );
}

function OpeningSequence({ verse, citation, names, onOpen, onComplete }) {
  const [stage, setStage] = useState('verse');
  const reduced = useReducedMotion();

  useEffect(() => {
    [biblePrelude, leftCurtain, rightCurtain, logo, floralCorner, floralCardBottom].forEach((src) => preloadImage(src).catch(() => undefined));
  }, []);

  useEffect(() => {
    if (stage !== 'verse') return undefined;
    const timer = window.setTimeout(() => setStage('seal'), reduced ? 1200 : 4200);
    return () => window.clearTimeout(timer);
  }, [stage, reduced]);

  const openSeal = () => {
    onOpen?.();
    setStage('opening');
    window.setTimeout(onComplete, reduced ? 720 : 6200);
  };

  return (
    <AnimatePresence mode="wait">
      {stage === 'verse' && (
        <motion.section key="verse" className="opening opening--verse" exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease }} className="opening-verse">
            <span className="opening-cross">✦</span>
            <blockquote>“{verse}”</blockquote>
            <cite>{citation}</cite>
          </motion.div>
        </motion.section>
      )}

      {stage === 'seal' && (
        <motion.section key="seal" className="opening opening--curtain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} transition={{ duration: reduced ? .1 : .65 }}>
          <button type="button" className="curtain-entrance" onClick={openSeal} aria-label={`Open ${names}'s private invitation`}>
            <img className="curtain-panel" src={leftCurtain} alt="" aria-hidden="true" />
            <img className="curtain-panel" src={rightCurtain} alt="" aria-hidden="true" />
            <span className="curtain-logo-button" aria-hidden="true">
              <img src={curtainLogo} alt="" />
            </span>
          </button>
        </motion.section>
      )}

      {stage === 'opening' && (
        <motion.section key="opening" className="opening opening--paper" initial={{ opacity: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : .992, filter: reduced ? 'none' : 'blur(10px)' }} transition={{ duration: reduced ? .15 : 1.5, ease }}>
          <div className="paper-grain" />
          <motion.div className="invitation-card" initial={{ scale: reduced ? 1 : .98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: reduced ? .15 : 1.3, delay: reduced ? 0 : .08, ease: [0.22, 1, 0.36, 1] }}>
            <motion.img src={floralCorner} alt="" aria-hidden="true" className="card-floral card-floral--top" initial={{ opacity: 0, x: -24, y: -18, scale: .82 }} animate={{ opacity: 1, x: 0, y: 0, scale: 1 }} transition={{ duration: 1.15, delay: .45, ease }} />
            <motion.img src={floralCardBottom} alt="" aria-hidden="true" className="card-floral card-floral--bottom" rotate={90} initial={{ opacity: 0, x: 24, y: 18, scale: .82 }} animate={{ opacity: 1, x: 0, y: 0, scale: 1 }} transition={{ duration: 1.15, delay: .8, ease }} />
            <motion.div className="monogram-aura" initial={{ opacity: 0, scale: .72 }} animate={{ opacity: [0, .22, .12, 0], scale: [.72, 1.04, 1.12, 1.2] }} transition={{ duration: 2.5, delay: 1.15, times: [0, .32, .7, 1], ease: 'easeOut' }} />
            <motion.div className="foil-sweep" initial={{ x: '-150%', opacity: 0 }} animate={{ x: '190%', opacity: [0, 1, 1, 0] }} transition={{ duration: 1.5, delay: 1.15, times: [0, .16, .78, 1], ease: 'easeInOut' }} />
            <motion.img src={logo} alt={`${names} monogram`} initial={{ opacity: .1, filter: 'drop-shadow(0 0 0 rgba(247,232,180,0))' }} animate={{ opacity: [0.1, 1, 1, 1], filter: ['drop-shadow(0 0 0 rgba(247,232,180,0))', 'drop-shadow(0 0 20px rgba(247,232,180,.72))', 'drop-shadow(0 0 10px rgba(200,169,106,.38))', 'drop-shadow(0 3px 9px rgba(200,169,106,.28))'] }} transition={{ duration: 2.8, delay: .95, times: [0, .35, .72, 1], ease: 'easeInOut' }} />
            <motion.p initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: 3.05, ease }}>Together with their families</motion.p>
            <motion.h2 initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: .9, delay: 3.45, ease }}>{names}</motion.h2>
            <motion.span className="reveal-hold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .6, delay: 4.25 }}>Our story awaits</motion.span>
          </motion.div>
          <div className="curtain-opening" aria-hidden="true">
            <motion.img className="curtain-door curtain-door--left" src={leftCurtain} alt="" initial={{ rotateY: 0, opacity: 1, filter: 'brightness(1)' }} animate={{ rotateY: reduced ? 90 : [0, 58, 82, 88], opacity: reduced ? 0 : [1, .38, 0, 0], filter: reduced ? 'brightness(.82)' : ['brightness(1)', 'brightness(.86)', 'brightness(.76)', 'brightness(.76)'] }} transition={{ duration: reduced ? .2 : 1.6, times: reduced ? undefined : [0, .46, .78, 1], ease: [0.22, 1, 0.36, 1] }} />
            <motion.img className="curtain-door curtain-door--right" src={rightCurtain} alt="" initial={{ rotateY: 0, opacity: 1, filter: 'brightness(1)' }} animate={{ rotateY: reduced ? -90 : [0, -58, -82, -88], opacity: reduced ? 0 : [1, .38, 0, 0], filter: reduced ? 'brightness(.82)' : ['brightness(1)', 'brightness(.86)', 'brightness(.76)', 'brightness(.76)'] }} transition={{ duration: reduced ? .2 : 1.6, times: reduced ? undefined : [0, .46, .78, 1], ease: [0.22, 1, 0.36, 1] }} />
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

function ChapterHeading({ number, eyebrow, children, light = false }) {
  return (
    <div className={`chapter-heading ${light ? 'chapter-heading--light' : ''}`}>
      <span>{String(number).padStart(2, '0')}</span>
      <div><p>{eyebrow}</p><h2>{children}</h2></div>
    </div>
  );
}

function Album({ active, onChange, coupleNames }) {
  const reduced = useReducedMotion();
  const albumRef = useRef(null);
  const stripRef = useRef(null);
  const thumbnailRefs = useRef([]);
  const [displayedActive, setDisplayedActive] = useState(active);
  const [isVisible, setIsVisible] = useState(false);
  const [loadError, setLoadError] = useState('');
  const photo = EllynRamilGallery[displayedActive];
  const move = (direction) => onChange((active + direction + EllynRamilGallery.length) % EllynRamilGallery.length);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: .12 });
    if (albumRef.current) observer.observe(albumRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadError('');
    preloadImage(EllynRamilGallery[active].preloadSrc)
      .then(() => {
        if (cancelled) return;
        setDisplayedActive(active);
        const previous = (active - 1 + EllynRamilGallery.length) % EllynRamilGallery.length;
        const next = (active + 1) % EllynRamilGallery.length;
        [previous, next].forEach((index) => preloadImage(EllynRamilGallery[index].preloadSrc).catch(() => undefined));
      })
      .catch(() => { if (!cancelled) setLoadError('This photograph could not be loaded. Please choose another frame.'); });
    return () => { cancelled = true; };
  }, [active]);

  useEffect(() => {
    if (!isVisible) return undefined;
    const timer = window.setTimeout(() => onChange((active + 1) % EllynRamilGallery.length), 4000);
    return () => window.clearTimeout(timer);
  }, [active, isVisible, onChange]);

  useEffect(() => {
    const strip = stripRef.current;
    const thumbnail = thumbnailRefs.current[displayedActive];
    if (!strip || !thumbnail) return;

    const centeredLeft = thumbnail.offsetLeft - ((strip.clientWidth - thumbnail.offsetWidth) / 2);
    const maxLeft = strip.scrollWidth - strip.clientWidth;
    strip.scrollTo({
      left: Math.max(0, Math.min(centeredLeft, maxLeft)),
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, [displayedActive, reduced]);

  return (
    <div ref={albumRef} className="album" role="region" aria-roledescription="carousel" aria-label={`${coupleNames}'s wedding album`} tabIndex={0} onKeyDown={(event) => { if (event.key === 'ArrowLeft') move(-1); if (event.key === 'ArrowRight') move(1); }}>
      <div className="album-stage">
        <AnimatePresence initial={false} mode="wait">
          <motion.img key={`floral-top-${photo.id}`} src={floralWedding} alt="" aria-hidden="true" className="floral-accent album-floral album-floral--top" initial={{ opacity: 0, scale: reduced ? 1 : .97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : .97 }} transition={{ duration: reduced ? .1 : .32, ease }} />
        </AnimatePresence>
        <AnimatePresence initial={false} mode="wait">
          <motion.img key={`floral-bottom-${photo.id}`} src={floralWedding} alt="" aria-hidden="true" className="floral-accent album-floral album-floral--bottom" initial={{ opacity: 0, scale: reduced ? 1 : .97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : .97 }} transition={{ duration: reduced ? .1 : .32, ease }} />
        </AnimatePresence>
        <AnimatePresence initial={false} mode="wait">
          <motion.figure key={photo.id} initial={{ opacity: 0, scale: reduced ? 1 : 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : 0.985 }} transition={{ duration: reduced ? 0.1 : 0.32, ease }}>
            <img src={photo.preloadSrc} alt={photo.alt} loading="eager" fetchPriority="high" />
            <figcaption><span>{String(displayedActive + 1).padStart(2, '0')}</span><p>{photo.caption}</p></figcaption>
          </motion.figure>
        </AnimatePresence>
        {loadError && <div className="album-load-error" role="status">{loadError}</div>}
        <button type="button" onClick={() => move(-1)} className="album-arrow album-arrow--left" aria-label="Previous photograph"><ArrowLeft /></button>
        <button type="button" onClick={() => move(1)} className="album-arrow album-arrow--right" aria-label="Next photograph"><ArrowRight /></button>
      </div>
      <div ref={stripRef} className="album-strip" aria-label="Choose a photograph">
        {EllynRamilGallery.map((item, index) => <button key={item.id} ref={(element) => { thumbnailRefs.current[index] = element; }} type="button" className={index === displayedActive ? 'is-active' : ''} onClick={() => onChange(index)} aria-label={`View ${item.caption}`} aria-current={index === displayedActive ? 'true' : undefined}><img src={item.preloadSrc} alt="" loading="lazy" /></button>)}
      </div>
    </div>
  );
}

export default function App() {
  const experience = useWeddingExperience();
  const { identity, opening, schedule, gifts, faqs, branding } = experience;
  const [partnerOne, partnerTwo] = identity.coupleNames.split(/\s*&\s*/);
  const [initialOne, initialTwo] = identity.shortNames.split(/\s*&\s*/);
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const [music, setMusic] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [activePhoto, setActivePhoto] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState('');
  const [form, setForm] = useState({ name: '', attendance: 'yes', guests: '1', message: '' });
  const [remaining, setRemaining] = useState(() => Math.max(0, new Date(identity.weddingDate).getTime() - Date.now()));
  const audioRef = useRef(null);
  const mainRef = useRef(null);

  useEffect(() => {
    const audio = new Audio(opening.musicSrc || '/bg-music.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.35;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [opening.musicSrc]);

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(Math.max(0, new Date(identity.weddingDate).getTime() - Date.now())), 1000);
    return () => window.clearInterval(timer);
  }, [identity.weddingDate]);

  useEffect(() => {
    if (!entered) return undefined;
    const sections = [...document.querySelectorAll('[data-chapter]')];
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActiveChapter(Number(entry.target.dataset.chapter)); }),
      { root: mainRef.current, rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [entered]);

  const countdown = useMemo(() => {
    const seconds = Math.floor(remaining / 1000);
    return [
      ['Days', Math.floor(seconds / 86400)],
      ['Hours', Math.floor((seconds % 86400) / 3600)],
      ['Minutes', Math.floor((seconds % 3600) / 60)],
      ['Seconds', seconds % 60],
    ];
  }, [remaining]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (music) audioRef.current.pause();
    else audioRef.current.play().catch(() => {});
    setMusic(!music);
  };

  const startOpeningMusic = () => {
    if (!audioRef.current || !audioRef.current.paused) return;
    audioRef.current.play().then(() => setMusic(true)).catch(() => setMusic(false));
  };

  const submitRsvp = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    setRsvpError('');
    setSubmitting(true);
    try {
      if (!supabase) throw new Error('Supabase is not configured');
      const { error } = await supabase.rpc('submit_wedding_rsvp', {
        p_wedding_slug: weddingSlug || identity.slug,
        p_full_name: form.name.trim(),
        p_attendance: form.attendance,
        p_guest_count: Number(form.guests),
        p_message: form.message.trim() || null,
      });
      if (error) throw error;
      setSubmitted(true);
    } catch (error) {
      console.error(error);
      setRsvpError(isSupabaseConfigured ? 'We could not save your response. Please try again.' : 'RSVP is not configured for this preview yet.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!entered) return <OpeningSequence verse={opening.verse} citation={opening.citation} names={identity.coupleNames} onOpen={startOpeningMusic} onComplete={() => setEntered(true)} />;

  return (
    <div className="experience-shell">
      <header className="experience-nav">
        <button type="button" className="nav-mark" onClick={() => mainRef.current?.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}>{initialOne}<span>&amp;</span>{initialTwo}</button>
        <nav aria-label="Invitation chapters">{chapters.map((label, index) => <button key={label} type="button" className={index === activeChapter ? 'is-active' : ''} onClick={() => document.querySelector(`[data-chapter="${index}"]`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })}><i /> <span>{label}</span></button>)}</nav>
        <button type="button" className="music-button" onClick={toggleMusic} aria-label={music ? 'Pause music' : 'Play music'}>{music ? <Pause /> : <Music2 />}</button>
      </header>

      <main ref={mainRef} className="experience-main">
        <section data-chapter="0" className="cover-chapter">
          <motion.img src={hero} alt={`${identity.coupleNames} smiling together`} className="cover-image" initial={{ scale: reduced ? 1 : 1.08, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ scale: { duration: reduced ? .1 : 7, ease: 'easeOut' }, opacity: { duration: reduced ? .1 : 1.6, ease } }} />
          <div className="cover-veil" />
          <motion.div className="cover-copy" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.3, ease }}>
            <p>Together, always</p>
            <img src={logo} alt={identity.monogramAlt} />
            <h1><span>{partnerOne}</span><i>&amp;</i><span>{partnerTwo}</span></h1>
            <div className="cover-date">{new Intl.DateTimeFormat('en-PH', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila' }).format(new Date(identity.weddingDate))}</div>
          </motion.div>
          <div className="countdown">{countdown.map(([label, value]) => <div key={label}><strong>{String(value).padStart(2, '0')}</strong><span>{label}</span></div>)}</div>
          <button type="button" className="scroll-cue" onClick={() => document.querySelector('[data-chapter="1"]')?.scrollIntoView({ behavior: 'smooth' })}><span>Begin our story</span><ArrowDown /></button>
        </section>

        <section data-chapter="1" className="story-chapter page-section">
          <Reveal><ChapterHeading number={1} eyebrow="The beautiful ordinary">Our Love Story</ChapterHeading></Reveal>
          <div className="story-editorial">
            <Reveal className="story-lead"><p className="story-kicker">Some love stories arrive quietly.</p><h3>Ours grew in laughter, purpose, and the simple joy of choosing each other.</h3><p>Between meaningful work, bright afternoons, and unguarded laughter, Ellyn and Ramil discovered that the best kind of love feels both extraordinary and wonderfully familiar.</p></Reveal>
            <Reveal className="story-photo story-photo--large" delay={0.08}><img src={storyPortrait} alt="Ellyn and Ramil laughing in the garden" /><span>Where joy found us</span></Reveal>
            <Reveal className="story-quote" delay={0.18}><blockquote>“Home became less of a place, and more of a person.”</blockquote><div className="flourish">{identity.shortNames}</div></Reveal>
          </div>
        </section>

        <section className="promise-chapter">
          <motion.img src={promisePortrait} alt={`${identity.coupleNames} embracing beside the lake`} initial={{ scale: reduced ? 1 : 1.055, opacity: .72 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, amount: .35 }} transition={{ duration: reduced ? .15 : 1.35, ease }} />
          <div className="promise-overlay" />
          <Reveal className="promise-copy"><p>The next chapter</p><h2>The promise<br />of forever.</h2><span>With full hearts, we invite you to witness ours.</span></Reveal>
        </section>

        <section data-chapter="2" className="details-chapter page-section">
          <div className="save-date-card">
            <FloralAccent src={floralWedding} className="floral-details floral-details--top" flip />
            <FloralAccent src={floralWedding} className="floral-details floral-details--bottom" delay={0.15} />
            <Reveal><ChapterHeading number={2} eyebrow="Save the date">Wedding Day</ChapterHeading></Reveal>
            <Reveal className="date-statement" amount={0.45}><span>{new Intl.DateTimeFormat('en-PH', { weekday: 'long', timeZone: 'Asia/Manila' }).format(new Date(identity.weddingDate))}</span><strong>{new Intl.DateTimeFormat('en-PH', { day: '2-digit', timeZone: 'Asia/Manila' }).format(new Date(identity.weddingDate))}</strong><div>{new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric', timeZone: 'Asia/Manila' }).format(new Date(identity.weddingDate))}</div></Reveal>
          </div>
          <div className="venue-stories">
            {[schedule.ceremony, schedule.reception].map((event, index) => <Reveal key={event.title} className={`venue-story venue-story--${index ? 'reception' : 'ceremony'}`} delay={index * 0.1}>
              <div className="venue-photo"><img src={index ? receptionVenue : churchVenue} alt={`${event.venue} — ${event.title.toLowerCase()} venue`} /><span>0{index + 1}</span></div>
              <div className="venue-copy"><p>{event.title}</p><h3>{event.venue}</h3><div className="venue-rule" /><div className="event-meta"><span><Clock3 />{event.timeLabel}</span><span><MapPin />{event.address}</span></div><a href={event.mapUrl} target="_blank" rel="noreferrer">View location <ArrowRight /></a></div>
            </Reveal>)}
          </div>
          <Reveal className="attire-card" style={{ backgroundImage: `linear-gradient(rgba(43, 5, 19, .12), rgba(43, 5, 19, .12)), url(${attireBackground})` }}>
            <div className="attire-heading"><p>What to wear</p><h3>{schedule.dressCode.name}</h3><span>A note for our cherished guests</span></div>
            <div className="attire-guidance"><p>{schedule.dressCode.description}</p><div className="swatches" aria-label="Suggested attire colors"><img src={colorPalette} alt="" /></div><small>Kindly reserve white for the bride.</small></div>
          </Reveal>
        
        </section>

        <section data-chapter="3" className="album-chapter page-section">
          <Reveal><ChapterHeading number={3} eyebrow="Captured in between">The Gallery</ChapterHeading></Reveal>
          <Reveal className="album-intro">
            <div><p>Twelve frames. One unfolding story.</p><span>Use the arrows or swipe through the moments that brought us here.</span></div>
            <a href={PRENUP_FILM_URL} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${identity.coupleNames}'s prenup film on Facebook`}><Play /> Watch our prenup film <ExternalLink /></a>
          </Reveal>
          <Reveal amount={0.18}><Album active={activePhoto} onChange={setActivePhoto} coupleNames={identity.coupleNames} /></Reveal>
        </section>

        <section data-chapter="4" className="rsvp-chapter page-section">
          <div className="rsvp-backdrop"><img src={storyDetail} alt="" /></div>
          <Reveal className="rsvp-card">
            <FloralAccent src={floralCenter} className="floral-rsvp floral-rsvp--right" delay={0.15} />
            <FloralAccent src={floralCenter} className="floral-rsvp floral-rsvp--left" delay={0.22} flip />
            <ChapterHeading number={4} eyebrow="The honor of your presence">RSVP</ChapterHeading>
            <p className="rsvp-intro">This celebration would not be complete without the people who helped shape our story.</p>
            <div className="guest-policy"><strong>A note about your invitation</strong><span>We have reserved one seat especially for you. Plus-ones and additional guests cannot be accommodated.</span></div>
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form key="form" onSubmit={submitRsvp} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <label><span>Your full name</span><input required autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="How should we welcome you?" /></label>
                  <div className="form-row">
                    <label><span>Will you join us?</span><select value={form.attendance} onChange={(event) => setForm({ ...form, attendance: event.target.value })}><option value="yes">Joyfully accept</option><option value="no">Regretfully decline</option></select></label>
                    <label><span>Reserved seats</span><select value={form.guests} onChange={(event) => setForm({ ...form, guests: event.target.value })}><option value="1">One seat — named guest only</option></select></label>
                  </div>
                  <label><span>A note for {identity.coupleNames}</span><textarea rows="3" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Share a wish, memory, or message…" /></label>
                  {rsvpError && <p className="rsvp-error" role="alert">{rsvpError}</p>}
                  <button type="submit" disabled={submitting}>{submitting ? 'Sending your response…' : <>Send my response <Send /></>}</button>
                </motion.form>
              ) : (
                <motion.div key="thanks" className="rsvp-thanks" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}><div><Check /></div><p>Thank you, {form.name}.</p><span>{form.attendance === 'yes' ? 'Your place in our celebration is saved. We cannot wait to see you.' : 'Thank you for letting us know. You will be held close in our thoughts.'}</span></motion.div>
              )}
            </AnimatePresence>
          </Reveal>
        </section>

        <section className="afterword page-section">
          <Reveal className="gift-note"><Gift /><p>{gifts[0]?.title}</p><span>{gifts[0]?.description}</span><small>{gifts[0]?.details}</small></Reveal>
          <Reveal className="faq-list">
            <header className="faq-heading"><p>Guest guide</p><h2>A few thoughtful notes</h2><span>Everything you may wish to know before we celebrate together.</span></header>
            <div className="faq-items">{faqs.map((faq, index) => <article key={faq.id} className={openFaq === faq.id ? 'is-open' : ''}><button type="button" onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)} aria-expanded={openFaq === faq.id}><em>{String(index + 1).padStart(2, '0')}</em><span>{faq.question}</span><motion.i animate={{ rotate: openFaq === faq.id ? 180 : 0 }}><ChevronDown /></motion.i></button><AnimatePresence>{openFaq === faq.id && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>{faq.answer}</motion.p>}</AnimatePresence></article>)}</div>
          </Reveal>
          <Reveal className="closing"><img src={logo} alt="" /><p>Until forever begins.</p><h2>{identity.coupleNames}</h2><span>{branding.signature}</span></Reveal>
        </section>
      </main>
    </div>
  );
}
