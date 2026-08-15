import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import monogramLogo from './logo.webp';
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, Clock3, ExternalLink, Gift, MapPin, Music2, Pause, Play, Send } from 'lucide-react';

import { useWeddingExperience } from './contexts/WeddingExperienceContext';
import { isSupabaseConfigured, supabase, weddingSlug } from './lib/supabase';

const ease = [0.16, 1, 0.3, 1];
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
      viewport={{ once: false, amount: .25, margin: '-4% 0px -4% 0px' }}
      transition={{ duration: reduced ? .15 : 1.15, delay, ease }}
    />
  );
}

function Monogram({ initials, className = '' }) {
  const [first = 'B', second = 'G'] = initials.split(/\s*&\s*/);
  return <span className={`sample-monogram ${className}`} role="img" aria-label={`${first} and ${second} wedding logo`}><img src={monogramLogo} alt="" aria-hidden="true" /></span>;
}

function OpeningSequence({ verse, citation, names, initials, familyLine, revealLine, assets, onOpen, onComplete }) {
  const [stage, setStage] = useState('verse');
  const [openingFirstName, openingSecondName] = names.split(/\s*♡\s*/);
  const reduced = useReducedMotion();

  useEffect(() => {
    [assets.biblePrelude, assets.leftCurtain, assets.rightCurtain, assets.florals.corner, assets.florals.cardBottom].forEach((src) => preloadImage(src).catch(() => undefined));
  }, [assets]);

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
            <img className="curtain-panel" src={assets.leftCurtain} alt="" aria-hidden="true" />
            <img className="curtain-panel" src={assets.rightCurtain} alt="" aria-hidden="true" />
            <span className="curtain-copy" aria-hidden="true">
              <span className="curtain-kicker">A private invitation</span>
              <span className="curtain-names"><span>{openingFirstName}</span><i aria-hidden="true">♡</i><span>{openingSecondName}</span></span>
              <span className="curtain-logo-button"><Monogram initials={initials} className="sample-monogram--curtain" /></span>
              <span className="curtain-hint">Tap seal to open</span>
            </span>
          </button>
        </motion.section>
      )}

      {stage === 'opening' && (
        <motion.section key="opening" className="opening opening--paper" initial={{ opacity: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : .992, filter: reduced ? 'none' : 'blur(10px)' }} transition={{ duration: reduced ? .15 : 1.5, ease }}>
          <div className="paper-grain" />
          <motion.div className="invitation-card" initial={{ scale: reduced ? 1 : .98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: reduced ? .15 : 1.3, delay: reduced ? 0 : .08, ease: [0.22, 1, 0.36, 1] }}>
            <motion.img src={assets.florals.corner} alt="" aria-hidden="true" className="card-floral card-floral--top" initial={{ opacity: 0, x: -24, y: -18, scale: .82 }} animate={{ opacity: 1, x: 0, y: 0, scale: 1 }} transition={{ duration: 1.15, delay: .45, ease }} />
            <motion.img src={assets.florals.cardBottom} alt="" aria-hidden="true" className="card-floral card-floral--bottom" rotate={90} initial={{ opacity: 0, x: 24, y: 18, scale: .82 }} animate={{ opacity: 1, x: 0, y: 0, scale: 1 }} transition={{ duration: 1.15, delay: .8, ease }} />
            <motion.div className="monogram-aura" initial={{ opacity: 0, scale: .72 }} animate={{ opacity: [0, .22, .12, 0], scale: [.72, 1.04, 1.12, 1.2] }} transition={{ duration: 2.5, delay: 1.15, times: [0, .32, .7, 1], ease: 'easeOut' }} />
            <motion.div className="foil-sweep" initial={{ x: '-150%', opacity: 0 }} animate={{ x: '190%', opacity: [0, 1, 1, 0] }} transition={{ duration: 1.5, delay: 1.15, times: [0, .16, .78, 1], ease: 'easeInOut' }} />
            <motion.div initial={{ opacity: .1, filter: 'drop-shadow(0 0 0 rgba(247,232,180,0))' }} animate={{ opacity: [0.1, 1, 1, 1], filter: ['drop-shadow(0 0 0 rgba(247,232,180,0))', 'drop-shadow(0 0 20px rgba(247,232,180,.72))', 'drop-shadow(0 0 10px rgba(200,169,106,.38))', 'drop-shadow(0 3px 9px rgba(200,169,106,.28))'] }} transition={{ duration: 2.8, delay: .95, times: [0, .35, .72, 1], ease: 'easeInOut' }}><Monogram initials={initials} className="sample-monogram--opening" /></motion.div>
            <motion.p initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: 3.05, ease }}>{familyLine}</motion.p>
            <motion.h2 initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: .9, delay: 3.45, ease }}>{names}</motion.h2>
            <motion.span className="reveal-hold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .6, delay: 4.25 }}>{revealLine}</motion.span>
          </motion.div>
          <div className="curtain-opening" aria-hidden="true">
            <motion.img className="curtain-door curtain-door--left" src={assets.leftCurtain} alt="" initial={{ rotateY: 0, opacity: 1, filter: 'brightness(1)' }} animate={{ rotateY: reduced ? 90 : [0, 58, 82, 88], opacity: reduced ? 0 : [1, .38, 0, 0], filter: reduced ? 'brightness(.82)' : ['brightness(1)', 'brightness(.86)', 'brightness(.76)', 'brightness(.76)'] }} transition={{ duration: reduced ? .2 : 1.6, times: reduced ? undefined : [0, .46, .78, 1], ease: [0.22, 1, 0.36, 1] }} />
            <motion.img className="curtain-door curtain-door--right" src={assets.rightCurtain} alt="" initial={{ rotateY: 0, opacity: 1, filter: 'brightness(1)' }} animate={{ rotateY: reduced ? -90 : [0, -58, -82, -88], opacity: reduced ? 0 : [1, .38, 0, 0], filter: reduced ? 'brightness(.82)' : ['brightness(1)', 'brightness(.86)', 'brightness(.76)', 'brightness(.76)'] }} transition={{ duration: reduced ? .2 : 1.6, times: reduced ? undefined : [0, .46, .78, 1], ease: [0.22, 1, 0.36, 1] }} />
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

function Album({ active, onChange, coupleNames, gallery, floral }) {
  const reduced = useReducedMotion();
  const albumRef = useRef(null);
  const stripRef = useRef(null);
  const thumbnailRefs = useRef([]);
  const [displayedActive, setDisplayedActive] = useState(active);
  const [isVisible, setIsVisible] = useState(false);
  const [loadError, setLoadError] = useState('');
  const photo = gallery[displayedActive];
  const move = (direction) => onChange((active + direction + gallery.length) % gallery.length);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: .12 });
    if (albumRef.current) observer.observe(albumRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadError('');
    preloadImage(gallery[active].src)
      .then(() => {
        if (cancelled) return;
        setDisplayedActive(active);
        const previous = (active - 1 + gallery.length) % gallery.length;
        const next = (active + 1) % gallery.length;
        [previous, next].forEach((index) => preloadImage(gallery[index].src).catch(() => undefined));
      })
      .catch(() => { if (!cancelled) setLoadError('This photograph could not be loaded. Please choose another frame.'); });
    return () => { cancelled = true; };
  }, [active, gallery]);

  useEffect(() => {
    if (!isVisible) return undefined;
    const timer = window.setTimeout(() => onChange((active + 1) % gallery.length), 4000);
    return () => window.clearTimeout(timer);
  }, [active, gallery.length, isVisible, onChange]);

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
          <motion.img key={`floral-top-${photo.id}`} src={floral} alt="" aria-hidden="true" className="floral-accent album-floral album-floral--top" initial={{ opacity: 0, scale: reduced ? 1 : .97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : .97 }} transition={{ duration: reduced ? .1 : .32, ease }} />
        </AnimatePresence>
        <AnimatePresence initial={false} mode="wait">
          <motion.img key={`floral-bottom-${photo.id}`} src={floral} alt="" aria-hidden="true" className="floral-accent album-floral album-floral--bottom" initial={{ opacity: 0, scale: reduced ? 1 : .97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : .97 }} transition={{ duration: reduced ? .1 : .32, ease }} />
        </AnimatePresence>
        <AnimatePresence initial={false} mode="wait">
          <motion.figure key={photo.id} initial={{ opacity: 0, scale: reduced ? 1 : 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : 0.985 }} transition={{ duration: reduced ? 0.1 : 0.32, ease }}>
            <img src={photo.src} alt={photo.alt} loading="eager" fetchPriority="high" />
            <figcaption><span>{String(displayedActive + 1).padStart(2, '0')}</span><p>{photo.caption}</p></figcaption>
          </motion.figure>
        </AnimatePresence>
        {loadError && <div className="album-load-error" role="status">{loadError}</div>}
        <button type="button" onClick={() => move(-1)} className="album-arrow album-arrow--left" aria-label="Previous photograph"><ArrowLeft /></button>
        <button type="button" onClick={() => move(1)} className="album-arrow album-arrow--right" aria-label="Next photograph"><ArrowRight /></button>
      </div>
      <div ref={stripRef} className="album-strip" aria-label="Choose a photograph">
        {gallery.map((item, index) => <button key={item.id} ref={(element) => { thumbnailRefs.current[index] = element; }} type="button" className={index === displayedActive ? 'is-active' : ''} onClick={() => onChange(index)} aria-label={`View ${item.caption || `photograph ${index + 1}`}`} aria-current={index === displayedActive ? 'true' : undefined}><img src={item.src} alt="" loading="lazy" /></button>)}
      </div>
    </div>
  );
}

export default function App() {
  const experience = useWeddingExperience();
  const { identity, opening, assets, copy, schedule, gallery, gifts = [], faqs = [], branding, rsvp } = experience;
  const [partnerOne, partnerTwo] = identity.coupleNames.split(/\s*&\s*/);
  const displayNames = `${partnerOne} ♡ ${partnerTwo}`;
  const [initialOne, initialTwo] = identity.shortNames.split(/\s*&\s*/);
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const [music, setMusic] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [activePhoto, setActivePhoto] = useState(0);
  const [logoCelebrating, setLogoCelebrating] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState('');
  const attendanceOptions = rsvp.questions.find((question) => question.id === 'attendance')?.options || [];
  const seatOptions = rsvp.questions.find((question) => question.id === 'guest-count')?.options || [];
  const [form, setForm] = useState({ name: '', attendance: attendanceOptions[0]?.value || 'yes', guests: seatOptions[0]?.value || String(rsvp.defaultReservedSeats), message: '' });
  const [remaining, setRemaining] = useState(() => Math.max(0, new Date(identity.weddingDate).getTime() - Date.now()));
  const navigationChapters = useMemo(() => [
    { label: 'Cover', target: 0 },
    copy.story && assets.storyPortrait ? { label: copy.story.title, target: 1 } : null,
    { label: 'Wedding Day', target: 2 },
    gallery.length > 0 ? { label: 'Album', target: 3 } : null,
    { label: 'RSVP', target: 4 },
  ].filter(Boolean), [assets.storyPortrait, copy.story, gallery.length]);
  const audioRef = useRef(null);
  const mainRef = useRef(null);

  useEffect(() => {
    const audio = new Audio(opening.musicSrc || '/bg-music.mp3?v=20260815');
    audio.loop = true;
    audio.preload = 'metadata';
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

  if (!entered) return <OpeningSequence verse={opening.verse} citation={opening.citation} names={displayNames} initials={identity.shortNames} familyLine={opening.familyLine} revealLine={opening.revealLine} assets={assets} onOpen={startOpeningMusic} onComplete={() => setEntered(true)} />;

  return (
    <div className="experience-shell">
      <header className="experience-nav">
        <button type="button" className="nav-mark" onClick={() => mainRef.current?.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}>{initialOne}<span>&amp;</span>{initialTwo}</button>
        <nav aria-label="Invitation chapters">{navigationChapters.map(({ label, target }) => <button key={target} type="button" className={target === activeChapter ? 'is-active' : ''} onClick={() => document.querySelector(`[data-chapter="${target}"]`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })}><i /> <span>{label}</span></button>)}</nav>
        <button type="button" className="music-button" onClick={toggleMusic} aria-label={music ? 'Pause music' : 'Play music'}>{music ? <Pause /> : <Music2 />}</button>
      </header>

      <main ref={mainRef} className="experience-main">
        <section data-chapter="0" className={`cover-chapter${logoCelebrating ? ' logo-is-focused' : ''}`}>
          <motion.img src={assets.hero} alt={`${displayNames} together`} className="cover-image" initial={{ scale: reduced ? 1 : 1.08, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ scale: { duration: reduced ? .1 : 7, ease: 'easeOut' }, opacity: { duration: reduced ? .1 : 1.6, ease } }} />
          <div className="cover-veil" />
          <motion.div className="cover-copy" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.3, ease }}>
            <p>{copy.coverKicker}</p>
            <motion.button
              type="button"
              className="cover-logo-button"
              aria-label={`Animate ${displayNames} wedding logo`}
              onClick={() => { if (!logoCelebrating) setLogoCelebrating(true); }}
              animate={logoCelebrating && !reduced ? { scale: [1, 1.9, 1.9, 1], y: [0, 18, 18, 0] } : { scale: 1, y: 0 }}
              transition={{ duration: reduced ? 0.15 : 2, times: [0, .25, .72, 1], ease }}
              onAnimationComplete={() => setLogoCelebrating(false)}
            >
              <Monogram initials={identity.shortNames} className="sample-monogram--cover" />
            </motion.button>
            <h1 aria-label={displayNames}><span className="cover-name--first">{partnerOne}</span><motion.i className="cover-name-heart" aria-hidden="true" animate={reduced ? undefined : { scale: [1, 1.2, 1], opacity: [.78, 1, .78] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>♡</motion.i><span className="cover-name--second">{partnerTwo}</span></h1>
            <div className="cover-date">{new Intl.DateTimeFormat('en-PH', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila' }).format(new Date(identity.weddingDate))}</div>
          </motion.div>
          <div className="countdown">{countdown.map(([label, value]) => <div key={label}><strong>{String(value).padStart(2, '0')}</strong><span>{label}</span></div>)}</div>
          <button type="button" className="scroll-cue" onClick={() => document.querySelector('[data-chapter="1"]')?.scrollIntoView({ behavior: 'smooth' })}><span>{copy.scrollCue}</span><ArrowDown /></button>
        </section>

        {copy.story && assets.storyPortrait && <section data-chapter="1" className="story-chapter page-section">
          <Reveal><ChapterHeading number={1} eyebrow={copy.story.eyebrow}>{copy.story.title}</ChapterHeading></Reveal>
          <div className="story-editorial">
            <Reveal className="story-lead"><p className="story-kicker">{copy.story.kicker}</p><h3>{copy.story.heading}</h3><p>{copy.story.text}</p></Reveal>
            <Reveal className="story-photo story-photo--large" delay={0.08}><img src={assets.storyPortrait} alt={copy.story.photoAlt || `${displayNames} together`} />{copy.story.photoCaption && <span>{copy.story.photoCaption}</span>}</Reveal>
            {copy.story.quote && <Reveal className="story-quote" delay={0.18}><blockquote>“{copy.story.quote}”</blockquote><div className="flourish">{identity.shortNames}</div></Reveal>}
          </div>
        </section>}

        {copy.promise && assets.promisePortrait && <section className="promise-chapter">
          <motion.img src={assets.promisePortrait} alt={copy.promise.photoAlt || `${displayNames} together`} initial={{ scale: reduced ? 1 : 1.055, opacity: .72 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, amount: .35 }} transition={{ duration: reduced ? .15 : 1.35, ease }} />
          <div className="promise-overlay" />
          <Reveal className="promise-copy"><p>{copy.promise.eyebrow}</p><h2>{copy.promise.title.split('\n').map((line, index) => <span key={line}>{index > 0 && <br />}{line}</span>)}</h2><span>{copy.promise.text}</span></Reveal>
        </section>}

        <section data-chapter="2" className="details-chapter page-section">
          <div className="save-date-card">
            <FloralAccent src={assets.florals.wedding} className="floral-details floral-details--top" flip />
            <FloralAccent src={assets.florals.wedding} className="floral-details floral-details--bottom" delay={0.15} />
            <Reveal><ChapterHeading number={2} eyebrow="Save the date">Wedding Day</ChapterHeading></Reveal>
            <Reveal className="date-statement" amount={0.45}><span>{new Intl.DateTimeFormat('en-PH', { weekday: 'long', timeZone: 'Asia/Manila' }).format(new Date(identity.weddingDate))}</span><strong>{new Intl.DateTimeFormat('en-PH', { day: '2-digit', timeZone: 'Asia/Manila' }).format(new Date(identity.weddingDate))}</strong><div>{new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric', timeZone: 'Asia/Manila' }).format(new Date(identity.weddingDate))}</div></Reveal>
          </div>
          <div className="venue-stories">
            {[schedule.ceremony, schedule.reception].map((event, index) => <Reveal key={event.title} className={`venue-story venue-story--${index ? 'reception' : 'ceremony'}`} delay={index * 0.1}>
              <div className="venue-photo"><img src={index ? assets.receptionVenue : assets.ceremonyVenue} alt={`${event.venue} — ${event.title.toLowerCase()} venue`} /><span>0{index + 1}</span></div>
              <div className="venue-copy"><p>{event.title}</p><h3>{event.venue}</h3><div className="venue-rule" /><div className="event-meta"><span><Clock3 />{event.timeLabel}</span><span><MapPin />{event.address}</span></div>{event.mapUrl && <a href={event.mapUrl} target="_blank" rel="noreferrer">View location <ArrowRight /></a>}</div>
            </Reveal>)}
          </div>
          <Reveal className="attire-card" style={assets.attireBackground ? { backgroundImage: `linear-gradient(rgba(43, 5, 19, .12), rgba(43, 5, 19, .12)), url(${assets.attireBackground})` } : undefined}>
            <div className="attire-heading"><p>What to wear</p><h3>{schedule.dressCode.name}</h3><span>A note for our cherished guests</span></div>
            <div className="attire-guidance"><p>{schedule.dressCode.description}</p>{assets.attirePalette && <div className="swatches" aria-label={`Suggested attire colors: ${schedule.dressCode.colors.join(', ')}`}><img src={assets.attirePalette} alt="" /></div>}<small>{copy.attireNote}</small></div>
          </Reveal>
        
        </section>

        {gallery.length > 0 && <section data-chapter="3" className="album-chapter page-section">
          <Reveal><ChapterHeading number={3} eyebrow={copy.gallery.eyebrow}>{copy.gallery.title}</ChapterHeading></Reveal>
          <Reveal className="album-intro">
            <div><p>{copy.gallery.intro}</p><span>{copy.gallery.instructions}</span></div>
            {copy.gallery.filmUrl && <a href={copy.gallery.filmUrl} target="_blank" rel="noopener noreferrer" aria-label={`${copy.gallery.filmLabel} for ${displayNames}`}><Play /> {copy.gallery.filmLabel} <ExternalLink /></a>}
          </Reveal>
          <Reveal amount={0.18}><Album active={activePhoto} onChange={setActivePhoto} coupleNames={displayNames} gallery={gallery} floral={assets.florals.wedding} /></Reveal>
        </section>}

        <section data-chapter="4" className="rsvp-chapter page-section">
          {assets.storyDetail && <div className="rsvp-backdrop"><img src={assets.storyDetail} alt="" /></div>}
          <Reveal className="rsvp-card">
            <FloralAccent src={assets.florals.center} className="floral-rsvp floral-rsvp--right" delay={0.15} />
            <FloralAccent src={assets.florals.center} className="floral-rsvp floral-rsvp--left" delay={0.22} flip />
            <ChapterHeading number={4} eyebrow="The honor of your presence">RSVP</ChapterHeading>
            <p className="rsvp-intro">{rsvp.intro}</p>
            <div className="guest-policy"><strong>{rsvp.policyTitle}</strong><span>{rsvp.policyText}</span></div>
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form key="form" onSubmit={submitRsvp} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <label><span>{rsvp.nameLabel}</span><input required autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder={rsvp.namePlaceholder} /></label>
                  <div className="form-row">
                    <label><span>{rsvp.attendanceLabel}</span><select value={form.attendance} onChange={(event) => setForm({ ...form, attendance: event.target.value })}>{attendanceOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                    <label><span>{rsvp.seatsLabel}</span><select value={form.guests} onChange={(event) => setForm({ ...form, guests: event.target.value })}>{seatOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                  </div>
                  {rsvp.allowGuestMessage && <label><span>{rsvp.messageLabel}</span><textarea rows="3" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder={rsvp.messagePlaceholder} /></label>}
                  {rsvpError && <p className="rsvp-error" role="alert">{rsvpError}</p>}
                  <button type="submit" disabled={submitting}>{submitting ? 'Sending your response…' : <>{rsvp.submitLabel} <Send /></>}</button>
                </motion.form>
              ) : (
                <motion.div key="thanks" className="rsvp-thanks" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}><div><Check /></div><p>Thank you, {form.name}.</p><span>{form.attendance === 'yes' ? rsvp.confirmation.accepted : rsvp.confirmation.declined}</span></motion.div>
              )}
            </AnimatePresence>
          </Reveal>
        </section>

        <section className="afterword page-section">
          {gifts[0] && <Reveal className="gift-note"><Gift /><p>{gifts[0].title}</p><span>{gifts[0].description}</span>{gifts[0].details && <small>{gifts[0].details}</small>}</Reveal>}
          {faqs.length > 0 && <Reveal className="faq-list">
            <header className="faq-heading"><p>{copy.guestGuide.eyebrow}</p><h2>{copy.guestGuide.title}</h2><span>{copy.guestGuide.intro}</span></header>
            <div className="faq-items">{faqs.map((faq, index) => <article key={faq.id} className={openFaq === faq.id ? 'is-open' : ''}><button type="button" onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)} aria-expanded={openFaq === faq.id}><em>{String(index + 1).padStart(2, '0')}</em><span>{faq.question}</span><motion.i animate={{ rotate: openFaq === faq.id ? 180 : 0 }}><ChevronDown /></motion.i></button><AnimatePresence>{openFaq === faq.id && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>{faq.answer}</motion.p>}</AnimatePresence></article>)}</div>
          </Reveal>}
          <Reveal className="closing"><Monogram initials={identity.shortNames} className="sample-monogram--closing" /><p>{copy.closingLine}</p><h2>{displayNames}</h2><span>{branding.signature}</span></Reveal>
        </section>
      </main>
    </div>
  );
}
