import { lazy, Suspense, useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Calendar, MapPin, Clock, Shirt, Gift, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Play, Send, Loader2, Eye, EyeOff } from 'lucide-react';

import logo from './logo.webp';
import bible from './assets/bible.webp';
import floralOval from './assets/gallery/bg1.webp';
import floralFrame from './assets/gallery/bg2.webp';
import landingDesktop from './assets/gallery/p1.webp';
import storyBullet from './assets/story-bullet.png';
import titleUp from './assets/title-up.png';
import titleDown from './assets/title-down.png';
import dressPresenceCard from './assets/dress-presence-card.webp';
import activePageFlower from './assets/active-page.png';
import prenupVideoCover from './assets/prenup-video-cover.webp';
import ceremonyBackground from './assets/church-venue.webp';
import receptionBackground from './assets/reception-venue.webp';
import CoordinatorMode from './components/dashboard/CoordinatorMode';
import { isSupabaseConfigured, supabase, weddingSlug } from './lib/supabase';
import { useWeddingExperience } from './contexts/WeddingExperienceContext';
import { ellynramilGallery as galleryPhotos } from './data/gallery';

const RSVPDashboard = lazy(() => import('./components/dashboard/RSVPDashboard'));
const PRENUP_VIDEO_URL = 'https://www.facebook.com/100063877280723/videos/1196222671738619';

const chapters = [
  { id: 0, title: 'The Invitation', subtitle: 'Chapter I' },
  { id: 1, title: 'Our Love Story', subtitle: 'Chapter II' },
  { id: 2, title: 'Captured Moments', subtitle: 'Chapter III' },
  { id: 3, title: 'Ceremony & Reception', subtitle: 'Chapter IV' },
  { id: 4, title: 'RSVP', subtitle: 'Chapter V' },
];

function FloralTitle({ eyebrow, title }) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center justify-center">
      <img src={titleUp} alt="" aria-hidden="true" className="pointer-events-none h-14 w-full object-contain md:h-16" />
      <div className="relative z-10 -my-1 w-full px-4 text-center">
        <span className="block font-sans text-[10px] font-semibold uppercase tracking-[0.32em] text-[var(--color-primary)] md:text-xs">{eyebrow}</span>
        <h2 className="mt-3 font-serif text-3xl font-light leading-tight text-[var(--color-heading)] md:mt-4 md:text-4xl">{title}</h2>
      </div>
      <img src={titleDown} alt="" aria-hidden="true" className="pointer-events-none h-12 w-full object-contain md:h-14" />
    </div>
  );
}

const timelineEvents = [
  {
    year: "2019",
    title: "The Accidental Table",
    description: "Two lives crossed at just the right moment, and an ordinary day became the beginning of something extraordinary."
  },
  {
    year: "2020",
    title: "Love, From a Distance",
    description: "Midnight calls, handwritten notes, and Sunday breakfasts over video taught them that closeness was something they could choose."
  },
  {
    year: "2023",
    title: "A Life in the Little Things",
    description: "Road trips, rescued plants, and ordinary Tuesdays became proof that home was never a place—it was each other."
  },
  {
    year: "2026",
    title: "The Yes by the Sea",
    description: "With full hearts, ellyn and ramil chose each other for every chapter still to come."
  }
];

const criticalExperienceImages = [logo, bible];

const fadeInUp = {
  hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
  visible: { 
    opacity: 1, 
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
  }
};

// Special magical entrance for Chapter 1 Hero elements
const magicalHeroVariant = {
  hidden: { opacity: 0, scale: 0.85, y: 40, filter: 'blur(12px)' },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0, 
    filter: 'blur(0px)',
    transition: { duration: 1.4, ease: [0.16, 1, 0.3, 1] }
  }
};

const carouselSlideVariants = {
  enter: (direction) => ({ x: `${direction * 3}%`, opacity: 0, scale: 1.02 }),
  center: { x: '0%', opacity: 1, scale: 1 },
  exit: (direction) => ({ x: `${direction * -3}%`, opacity: 0, scale: 0.98 }),
};

export default function App() {
  const experience = useWeddingExperience();
  const { identity, opening, schedule, gifts, rsvp, faqs, branding } = experience;
  const [firstName, secondName] = identity.coupleNames.split(/\s*&\s*/);
  const [phase, setPhase] = useState('welcome'); 
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [showCoordinatorMode, setShowCoordinatorMode] = useState(() => new URLSearchParams(window.location.search).get('mode') === 'coordinator');
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [galleryDirection, setGalleryDirection] = useState(1);
  const [isGalleryPaused, setIsGalleryPaused] = useState(false);
  const [openFaqId, setOpenFaqId] = useState(null);
  const [isAdminPasswordOpen, setIsAdminPasswordOpen] = useState(false);
  const [adminOwnerId, setAdminOwnerId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminPasswordVisible, setIsAdminPasswordVisible] = useState(false);
  const [adminPasswordError, setAdminPasswordError] = useState('');
  const [isValidatingAdmin, setIsValidatingAdmin] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [dashboardRows, setDashboardRows] = useState([]);
  const [dashboardWeddingName, setDashboardWeddingName] = useState(identity.coupleNames);
  const [dashboardCredentials, setDashboardCredentials] = useState(null);
  const [loadedImageCount, setLoadedImageCount] = useState(0);
  const [loadedImageSources, setLoadedImageSources] = useState(() => new Set());
  const [isLogoExpanded, setIsLogoExpanded] = useState(false);
  
  // RSVP Form States
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpPossibleDuplicate, setRsvpPossibleDuplicate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', guests: '1', attendance: 'yes', message: '' });
  const [timeRemaining, setTimeRemaining] = useState(() => Math.max(0, new Date(identity.weddingDate).getTime() - Date.now()));

  const audioRef = useRef(null);
  const containerRef = useRef(null);
  const openingStartedRef = useRef(false);
  const logoPreviewTimerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const deploymentWeddingSlug = weddingSlug || identity.slug;
  const isMessengerInAppBrowser = useMemo(() => (
    typeof navigator !== 'undefined' && /FBAN|FBAV|Messenger/i.test(navigator.userAgent)
  ), []);
  const canSwipeGallery = !shouldReduceMotion && !isMessengerInAppBrowser;
  const bibleParticles = useMemo(() => Array.from({ length: 12 }, () => ({
    size: Math.random() * 3 + 2,
    left: `${40 + Math.random() * 20}%`,
    rise: -320 - Math.random() * 150,
    driftStart: (Math.random() - 0.5) * 100,
    driftEnd: (Math.random() - 0.5) * 200,
    duration: Math.random() * 2.5 + 2,
    delay: Math.random() * 1.5,
  })), []);
  const ambientGlitters = useMemo(() => Array.from({ length: 14 }, () => ({
    size: Math.random() * 2 + 1,
    left: `${8 + Math.random() * 84}%`,
    top: `${8 + Math.random() * 80}%`,
    rise: -80 - Math.random() * 80,
    drift: (Math.random() - 0.5) * 36,
    duration: Math.random() * 4 + 4,
    delay: Math.random() * 2,
  })), []);

  useEffect(() => {
    const updateCountdown = () => setTimeRemaining(Math.max(0, new Date(identity.weddingDate).getTime() - Date.now()));
    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(intervalId);
  }, [identity.weddingDate]);

  useEffect(() => () => {
    if (logoPreviewTimerRef.current) window.clearTimeout(logoPreviewTimerRef.current);
  }, []);

  const countdown = useMemo(() => {
    const totalSeconds = Math.floor(timeRemaining / 1000);
    return {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };
  }, [timeRemaining]);

  useEffect(() => {
    [activeGalleryIndex, (activeGalleryIndex - 1 + galleryPhotos.length) % galleryPhotos.length, (activeGalleryIndex + 1) % galleryPhotos.length].forEach((index) => {
      const image = new Image();
      image.src = galleryPhotos[index].preloadSrc;
    });
  }, [activeGalleryIndex]);

  useEffect(() => {
    if (activeSection !== 2 || shouldReduceMotion || isGalleryPaused) return undefined;

    const timeoutId = window.setTimeout(() => {
      setGalleryDirection(1);
      setActiveGalleryIndex((currentIndex) => (currentIndex + 1) % galleryPhotos.length);
    }, 4500);

    return () => window.clearTimeout(timeoutId);
  }, [activeGalleryIndex, activeSection, isGalleryPaused, shouldReduceMotion]);

  useEffect(() => {
    if (activeSection < 1) return;
    const image = new Image();
    image.src = galleryPhotos[0].preloadSrc;
  }, [activeSection]);

  useEffect(() => {
    if (phase !== 'bible') return undefined;

    let isCancelled = false;
    let transitionTimeoutId;
    const imageTimeoutIds = new Set();
    const startedAt = Date.now();
    setLoadedImageCount(0);

    const preloadImage = (source) => new Promise((resolve) => {
      const image = new Image();
      let isSettled = false;
      const finish = (didLoad = false) => {
        if (isSettled) return;
        isSettled = true;
        window.clearTimeout(timeoutId);
        imageTimeoutIds.delete(timeoutId);
        if (!isCancelled) setLoadedImageCount((count) => count + 1);
        if (didLoad && !isCancelled) {
          setLoadedImageSources((sources) => {
            if (sources.has(source)) return sources;
            const nextSources = new Set(sources);
            nextSources.add(source);
            return nextSources;
          });
        }
        resolve();
      };

      // Mobile browsers can leave Image.decode() pending indefinitely. A loaded
      // image is sufficient here, and this timeout guarantees the opening never traps a guest.
      const timeoutId = window.setTimeout(finish, 8000);
      imageTimeoutIds.add(timeoutId);
      image.onload = () => finish(true);
      image.onerror = () => finish(false);
      image.decoding = 'async';
      image.src = source;
      if (image.complete) finish(image.naturalWidth > 0);
    });

    Promise.all(criticalExperienceImages.map(preloadImage)).then(() => {
      if (isCancelled) return;
      const remainingVerseTime = Math.max(0, 5000 - (Date.now() - startedAt));
      transitionTimeoutId = window.setTimeout(() => {
        if (!isCancelled) setPhase('curtains');
      }, remainingVerseTime);
    });

    return () => {
      isCancelled = true;
      window.clearTimeout(transitionTimeoutId);
      imageTimeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId));
    };
  }, [phase]);

  const handleOpenInvitation = () => {
    if (openingStartedRef.current) return;
    openingStartedRef.current = true;

    if (audioRef.current) {
      audioRef.current.currentTime = 2;
      audioRef.current.volume = 0.4;
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        console.error("Audio playback error:", err);
      });
    }

    setPhase('bible');

  };

  const handleScroll = (e) => {
    const container = e.currentTarget;
    const viewportCenter = container.scrollTop + container.clientHeight / 2;
    const sections = Array.from(container.children);
    const index = sections.findIndex((section) => (
      viewportCenter >= section.offsetTop
      && viewportCenter < section.offsetTop + section.offsetHeight
    ));

    if (index !== -1 && index !== activeSection) {
      setActiveSection(index);
    }
  };

  const scrollToSection = (index) => {
    if (containerRef.current) {
      const targetChild = containerRef.current.children[index];
      if (targetChild) {
        targetChild.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const showLogoPreview = () => {
    if (logoPreviewTimerRef.current) window.clearTimeout(logoPreviewTimerRef.current);
    setIsLogoExpanded(true);
    logoPreviewTimerRef.current = window.setTimeout(() => {
      setIsLogoExpanded(false);
      logoPreviewTimerRef.current = null;
    }, 3000);
  };

  const bringRsvpFieldIntoView = (event) => {
    if (!window.matchMedia('(max-width: 767px)').matches) return;

    const field = event.currentTarget;
    const scrollContainer = containerRef.current;
    if (!scrollContainer) return;

    // Give the mobile keyboard time to open, then place the active field
    // near the upper third of the visible invitation.
    window.setTimeout(() => {
      const containerTop = scrollContainer.getBoundingClientRect().top;
      const fieldTop = field.getBoundingClientRect().top;

      scrollContainer.scrollTo({
        top: scrollContainer.scrollTop + fieldTop - containerTop - 88,
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    }, 280);
  };

  const moveGallery = (direction) => {
    setGalleryDirection(direction);
    setActiveGalleryIndex((currentIndex) => (currentIndex + direction + galleryPhotos.length) % galleryPhotos.length);
  };
  const activeGalleryPhoto = galleryPhotos[activeGalleryIndex];
  const isActiveGalleryPhotoLoaded = loadedImageSources.has(activeGalleryPhoto.preloadSrc);

  const isChapterFourActive = activeSection === 3;

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (formData.name.trim().toLowerCase() === 'wed-invi-admin') {
      setAdminPasswordError('');
      setIsAdminPasswordOpen(true);
      return;
    }

    setIsSubmitting(true);

    try {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { data, error } = await supabase.rpc('submit_wedding_rsvp', {
        p_wedding_slug: deploymentWeddingSlug,
        p_full_name: formData.name.trim(),
        p_attendance: formData.attendance,
        p_guest_count: Number(formData.guests),
        p_message: formData.message.trim() || null,
      });
      if (error) throw error;
      setRsvpPossibleDuplicate(Boolean(data?.possible_duplicate));
      setRsvpSubmitted(true);
    } catch (error) {
      console.error('Error submitting RSVP:', error);
      alert(isSupabaseConfigured
        ? 'There was an error saving your RSVP. Please try again after the Supabase migration is installed.'
        : 'RSVP is not configured for this deployment yet.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitAnotherRsvp = () => {
    setFormData({ name: '', guests: '1', attendance: 'yes', message: '' });
    setRsvpPossibleDuplicate(false);
    setRsvpSubmitted(false);
  };

  const handleAdminPasswordSubmit = async (event) => {
    event.preventDefault();
    setIsValidatingAdmin(true);
    setAdminPasswordError('');

    try {
      if (!supabase) throw new Error('Supabase is not configured.');
      const normalizedOwnerId = adminOwnerId.trim().toLowerCase();
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedOwnerId)) {
        setAdminPasswordError('Enter a valid invitation ID using letters, numbers, and hyphens.');
        return;
      }
      const { data: submissions, error } = await supabase.rpc('get_wedding_rsvp_dashboard', {
        p_wedding_slug: deploymentWeddingSlug,
        p_username: normalizedOwnerId,
        p_password: adminPassword,
      });

      if (error) {
        const isMissingFunction = error.code === 'PGRST202' || error.message?.includes('get_wedding_rsvp_dashboard');
        setAdminPasswordError('Unable to sign in. Check your invitation ID and password, then try again.');
        if (isMissingFunction) setAdminPasswordError('Dashboard setup is incomplete. Run the latest Supabase migration, then try again.');
        return;
      }

      setDashboardRows(submissions ?? []);
      setDashboardWeddingName(identity.coupleNames);
      setDashboardCredentials({ username: normalizedOwnerId, password: adminPassword });
      setAdminOwnerId('');
      setAdminPassword('');
      setIsAdminPasswordVisible(false);
      setIsAdminPasswordOpen(false);
      setIsAdminDashboardOpen(true);
    } catch (error) {
      console.error('Error opening RSVP dashboard:', error);
      setAdminPasswordError(isSupabaseConfigured
        ? 'Dashboard connection failed. Check your connection and try again.'
        : 'This deployment is missing its Supabase configuration.');
    } finally {
      setIsValidatingAdmin(false);
    }
  };

  const handleCloseDashboard = () => {
    setIsAdminDashboardOpen(false);
    setDashboardRows([]);
    setDashboardCredentials(null);
  };

  const handleManageDuplicate = async (submissionId, action) => {
    if (!supabase || !dashboardCredentials) return;
    const confirmation = action === 'keep'
      ? 'Keep this response and permanently remove the other responses with the same guest name?'
      : 'Permanently remove this RSVP response?';
    if (!window.confirm(confirmation)) return;
    const { error } = await supabase.rpc('manage_duplicate_rsvp', {
      p_wedding_slug: deploymentWeddingSlug,
      p_username: dashboardCredentials.username,
      p_password: dashboardCredentials.password,
      p_action: action,
      p_submission_id: submissionId,
    });
    if (error) {
      alert('Unable to update this response. Please try again.');
      return;
    }
    const { data: submissions, error: refreshError } = await supabase.rpc('get_wedding_rsvp_dashboard', {
      p_wedding_slug: deploymentWeddingSlug,
      p_username: dashboardCredentials.username,
      p_password: dashboardCredentials.password,
    });
    if (!refreshError) setDashboardRows(submissions ?? []);
  };

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-text)] font-serif selection:bg-[var(--color-primary)]/30 selection:text-[var(--color-background)] h-[100svh] w-screen overflow-hidden relative antialiased flex flex-col">
      {showCoordinatorMode && <CoordinatorMode onClose={() => setShowCoordinatorMode(false)} />}
      {isAdminDashboardOpen && <Suspense fallback={null}><RSVPDashboard rows={dashboardRows} weddingName={dashboardWeddingName} onClose={handleCloseDashboard} onManageDuplicate={handleManageDuplicate} /></Suspense>}
      <AnimatePresence>
        {isAdminPasswordOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[75] flex items-center justify-center bg-[var(--color-overlay)]/80 p-6 backdrop-blur-sm">
            <motion.form role="dialog" aria-modal="true" aria-labelledby="admin-access-title" initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }} onSubmit={handleAdminPasswordSubmit} className="w-full max-w-sm rounded-3xl border border-[#C8A96A]/45 bg-[var(--color-surface)] p-7 shadow-2xl">
              <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-[var(--color-secondary)]">Recognizing invitation...</p>
              <h2 id="admin-access-title" className="mt-3 font-serif text-3xl font-light text-[var(--color-text)]">Private dashboard</h2>
              <label htmlFor="admin-owner-id" className="mt-6 block font-sans text-[10px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]">Invitation ID</label>
              <input
                id="admin-owner-id"
                autoFocus
                required
                autoComplete="username"
                type="text"
                inputMode="text"
                spellCheck="false"
                placeholder="ellyn-ramil"
                value={adminOwnerId}
                onChange={(event) => setAdminOwnerId(event.target.value)}
                className="mt-2 w-full rounded-xl border border-[#C8A96A]/35 bg-[var(--color-surface-alt)] px-4 py-3 font-serif text-lg text-[var(--color-text)] outline-none focus:border-[#C8A96A]"
              />
              <label htmlFor="admin-password" className="mt-4 block font-sans text-[10px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]">Password</label>
              <div className="relative mt-2">
                <input
                  id="admin-password"
                  required
                  autoComplete="current-password"
                  type={isAdminPasswordVisible ? 'text' : 'password'}
                  value={adminPassword}
                  onChange={(event) => setAdminPassword(event.target.value)}
                  className="w-full rounded-xl border border-[#C8A96A]/35 bg-[var(--color-surface-alt)] py-3 pl-4 pr-12 font-serif text-lg text-[var(--color-text)] outline-none focus:border-[#C8A96A]"
                />
                <button
                  type="button"
                  onClick={() => setIsAdminPasswordVisible((isVisible) => !isVisible)}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-secondary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#C8A96A]"
                  aria-label={isAdminPasswordVisible ? 'Hide administrator password' : 'Show administrator password'}
                  aria-pressed={isAdminPasswordVisible}
                >
                  {isAdminPasswordVisible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
                </button>
              </div>
              {adminPasswordError && <p className="mt-3 text-sm text-[var(--color-error)]">{adminPasswordError}</p>}
              <div className="mt-6 flex gap-3"><button type="button" onClick={() => { setAdminOwnerId(''); setAdminPassword(''); setIsAdminPasswordVisible(false); setIsAdminPasswordOpen(false); }} className="flex-1 rounded-full border border-[#C8A96A]/35 px-4 py-3 font-sans text-[10px] uppercase tracking-[0.2em] text-[var(--color-text)]">Cancel</button><button type="submit" disabled={isValidatingAdmin} className="flex-1 rounded-full bg-[var(--color-secondary)] px-4 py-3 font-sans text-[10px] uppercase tracking-[0.2em] text-[var(--color-surface-alt)] disabled:opacity-60">{isValidatingAdmin ? 'Signing in...' : 'Continue'}</button></div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
      
      <audio ref={audioRef} loop src="/bg-music.mp3" preload="auto" />

      <AnimatePresence>
        {isLogoExpanded && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[var(--color-overlay)]/72 p-6 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.1 : 0.45 }}
            aria-live="polite"
          >
            <motion.img
              src={logo}
              width="2000"
              height="2000"
              alt={identity.monogramAlt}
              className="h-auto w-[min(76vw,30rem)] object-contain drop-shadow-[var(--effect-logo-glow-expanded)]"
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.28 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.28 }}
              transition={{ duration: shouldReduceMotion ? 0.1 : 0.65, ease: [0.16, 1, 0.3, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.035] bg-[radial-gradient(var(--color-primary)_1px,transparent_1px)] [background-size:24px_24px]" />
      <motion.div 
        animate={{ opacity: [0.08, 0.15, 0.08], scale: [1, 1.05, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="fixed inset-0 pointer-events-none z-40 bg-[var(--gradient-ambient-glow)]" 
      />

      {/* WELCOME / LANDING SPLASH SCREEN */}
      <AnimatePresence>
        {phase === 'welcome' && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 bg-[var(--color-background)] flex flex-col items-center justify-center text-center px-6 overflow-hidden"
          >
            <img src={floralOval} alt="" aria-hidden="true" fetchPriority="high" className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-78 brightness-[0.96] saturate-[0.82] md:hidden" />
            <img src={landingDesktop} alt="" aria-hidden="true" fetchPriority="high" className="pointer-events-none absolute inset-0 hidden h-full w-full scale-[1.03] object-cover object-center opacity-70 brightness-[1] saturate-[0.78] md:block" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[var(--gradient-hero-overlay)]" />
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(25)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full bg-[var(--color-primary)]"
                  style={{
                    width: Math.random() * 3 + 1,
                    height: Math.random() * 3 + 1,
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                  animate={{
                    y: [0, -120],
                    x: [0, (Math.random() - 0.5) * 30],
                    opacity: [0, 0.6, 0],
                  }}
                  transition={{
                    duration: Math.random() * 4 + 4,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center max-w-lg z-10"
            >
              <motion.button
                type="button"
                onClick={showLogoPreview}
                aria-label="Enlarge wedding logo for three seconds"
                animate={{ y: [0, -4, 0] }}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="group relative mb-5 flex h-36 w-36 cursor-zoom-in items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A96A] md:h-44 md:w-44 before:absolute before:inset-[16%] before:-z-10 before:rounded-full before:bg-[var(--color-secondary)]/10 before:blur-2xl"
              >
                <img src={logo} width="2000" height="2000" alt={identity.monogramAlt} fetchPriority="high" className="h-full w-full object-contain drop-shadow-[var(--effect-logo-glow)] transition-transform duration-700 group-hover:scale-[1.035]" />
              </motion.button>

              <p className="mb-8 font-sans text-[10px] uppercase tracking-[0.4em] text-[var(--color-secondary)] md:mb-1">You Are Cordially Invited</p>
              <h1 className="mb-8 font-serif text-3xl font-light capitalize text-[var(--color-text)] drop-shadow-[var(--effect-text-shadow)] md:mb-8 md:text-4xl">{identity.coupleNames}</h1>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleOpenInvitation}
                className="group relative flex flex-col items-center justify-center w-24 h-9 md:w-28 md:h-10 rounded-lg bg-gradient-to-r from-amber-100 to-yellow-50 border-[2px] border-[#b08d57] shadow-[var(--effect-curtain-shadow)] hover:shadow-[var(--effect-curtain-shadow-hover)] transition-all cursor-pointer p-0.5 text-center"
              >
                <div className="absolute inset-0.5 rounded-md border border-dashed border-[#b08d57]/50 pointer-events-none" />
                <span className="font-serif italic text-[10px] md:text-[9px] tracking-wider text-[var(--color-decorative-dark)] font-semibold leading-tight px-1 drop-shadow-[var(--effect-seal-text-shadow)]">
                  Open Invitation
                </span>
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BIBLE VERSE PHASE */}
      <AnimatePresence>
        {phase === 'bible' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(10px)' }}
            transition={{ duration: 1 }}
            className="fixed inset-0 z-50 bg-[var(--color-surface-alt)] flex flex-col items-center justify-between py-12 px-6 overflow-hidden"
          >
            <div className="absolute inset-0 bg-[var(--gradient-bible-aura)] pointer-events-none" />

            <div className="absolute inset-0 pointer-events-none">
              {bibleParticles.map((particle, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full bg-[var(--color-decorative-light)]"
                  style={{
                    width: particle.size,
                    height: particle.size,
                    left: particle.left,
                    bottom: '25%',
                  }}
                  animate={{
                    y: [0, particle.rise],
                    x: [particle.driftStart, particle.driftEnd],
                    opacity: [0, 0.8, 0],
                    scale: [0.5, 1.2, 0],
                  }}
                  transition={{
                    duration: particle.duration,
                    repeat: Infinity,
                    delay: particle.delay,
                    ease: "easeOut",
                  }}
                />
              ))}
            </div>

            <div className="h-6" />

            <motion.div
              initial={{ opacity: 0, y: 80, scale: 0.7, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: -30, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -100, filter: 'blur(12px)' }}
              transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl text-center z-20 px-4 my-auto"
            >
              <span className="font-sans text-[10px] md:text-xs tracking-[0.4em] text-[var(--color-primary)] uppercase font-semibold block mb-6">
                Holy Matrimony
              </span>
              <blockquote className="font-serif italic text-xl md:text-3xl text-[var(--color-text)] leading-relaxed mb-6 drop-shadow-[var(--effect-quote-shadow)]">
                “{opening.verse}”
              </blockquote>
              <div className="w-16 h-[1px] bg-[var(--color-primary)]/60 mx-auto mb-3" />
              <p className="font-sans text-xs tracking-[0.3em] text-[var(--color-text-muted)] uppercase font-medium">
                {opening.citation}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="w-48 md:w-64 h-36 md:h-48 relative flex items-center justify-center z-10"
            >
              <motion.div
                animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 bg-[var(--color-primary)]/30 rounded-full blur-2xl -z-10"
              />
              <img src={bible} width="598" height="372" alt="Holy Bible" fetchPriority="high" className="h-full w-full object-contain filter drop-shadow-[var(--effect-bible-glow)]" />
            </motion.div>
            <div className="absolute bottom-6 left-1/2 w-48 -translate-x-1/2 text-center" role="status" aria-live="polite">
              <p className="font-sans text-[9px] uppercase tracking-[0.24em] text-[var(--color-text-muted)]">Preparing your experience</p>
              <div className="mt-2 h-px overflow-hidden bg-[var(--color-primary)]/25">
                <motion.div
                  className="h-full bg-[var(--color-primary)]"
                  animate={{ width: `${(loadedImageCount / criticalExperienceImages.length) * 100}%` }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CURTAINS OPENING PHASE */}
      <AnimatePresence>
        {phase === 'curtains' && (
          <div className="fixed inset-0 flex z-50 pointer-events-none">
            <motion.div
              initial={{ x: '0%' }}
              animate={{ x: '-100%' }}
              onAnimationComplete={() => setPhase('ready')}
              transition={{ duration: 2.2, ease: [0.77, 0, 0.175, 1] }}
              className="w-1/2 h-full bg-[var(--color-surface-alt)] relative shadow-2xl"
            >
              <div className="absolute inset-0 bg-[var(--gradient-curtain-light-left)]" />
            </motion.div>
            <motion.div
              initial={{ x: '0%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 2.2, ease: [0.77, 0, 0.175, 1] }}
              className="w-1/2 h-full bg-[var(--color-surface-alt)] relative shadow-2xl"
            >
              <div className="absolute inset-0 bg-[var(--gradient-curtain-light-right)]" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {phase === 'ready' && <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {ambientGlitters.map((glitter, index) => (
          <motion.span
            key={index}
            className="absolute rounded-full bg-[var(--color-accent)] shadow-[var(--effect-sparkle-glow)]"
            style={{ width: glitter.size, height: glitter.size, left: glitter.left, top: glitter.top }}
            animate={shouldReduceMotion
              ? { opacity: 0.28 }
              : { y: [0, glitter.rise], x: [0, glitter.drift], opacity: [0, 0.6, 0] }}
            transition={shouldReduceMotion
              ? { duration: 0 }
              : { duration: glitter.duration, delay: glitter.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
      {/* PERFECTLY CENTERED BOTTOM PAGINATION DOTS */}
      <div className="fixed bottom-6 inset-x-0 z-40 flex justify-center pointer-events-none">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="pointer-events-auto relative flex items-center rounded-full border border-[var(--color-secondary)]/60 bg-gradient-to-r from-[#fff9f6]/95 via-[#f7e7e8]/95 to-[#fff9f6]/95 px-3 py-2 shadow-[0_8px_24px_rgba(103,43,69,0.18)] ring-1 ring-white/75 backdrop-blur-md"
        >
          <div className="relative flex items-center gap-2.5">
            <span aria-hidden="true" className="absolute left-1 right-1 top-1/2 h-px -translate-y-1/2 bg-[var(--color-secondary)]/35" />
            {chapters.map((ch, idx) => (
              <motion.button
                key={ch.id}
                whileHover={{ scale: 1.25 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => scrollToSection(idx)}
                className={`relative z-10 flex items-center justify-center rounded-full transition-all duration-500 cursor-pointer ${
                  activeSection === idx
                    ? 'h-6 w-6 drop-shadow-[0_2px_4px_rgba(174,138,92,0.3)]'
                    : 'h-4 w-4 opacity-35 grayscale-[35%] hover:opacity-70 hover:grayscale-0'
                }`}
                aria-label={`Go to ${ch.title}`}
              >
                <img src={activePageFlower} alt="" aria-hidden="true" className={`rounded-full object-cover ${activeSection === idx ? 'h-6 w-6' : 'h-4 w-4'}`} />
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>

      {/* VERTICAL SCROLL-SNAP CONTAINER */}
      <main 
        ref={containerRef}
        onScroll={handleScroll}
        className="relative z-10 flex-1 h-[100svh] w-full touch-pan-y overscroll-x-none overflow-y-scroll scroll-smooth no-scrollbar md:snap-y md:snap-mandatory"
      >
        
        {/* SECTION 0: HERO (CHAPTER 1) WITH MAGICAL CURTAIN-REVEAL ANIMATIONS */}
        <section className="relative flex h-[100svh] w-full snap-start snap-always flex-col items-center justify-center overflow-hidden px-6 pb-16 pt-0 text-center md:py-0">
          <img
            src={floralFrame}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-center opacity-20 blur-lg brightness-[0.8] saturate-[0.7] md:hidden"
          />
          <img
            src={floralFrame}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.1] object-cover object-[50%_46%] opacity-58 brightness-[1.05] saturate-[0.76] md:hidden"
          />
          <img
            src={floralFrame}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="pointer-events-none absolute inset-0 hidden h-full w-full scale-[1.03] object-cover object-center opacity-45 brightness-[1.5] saturate-[0.72] md:block"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[var(--gradient-chapter-overlay)]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[var(--gradient-chapter-glow)]" />
          
          {/* Glowing Magical Aura Burst on Reveal */}
          <motion.div 
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [0.6, 1.4, 1], opacity: [0, 0.5, 0.25] }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="hidden md:block absolute w-[500px] h-[500px] rounded-full bg-gradient-to-r from-[var(--color-animation-accent)]/20 via-[var(--color-accent-soft)]/20 to-[var(--color-success)]/10 blur-3xl pointer-events-none"
          />

          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute w-64 h-64 rounded-full bg-[var(--color-accent-soft)]/15 blur-3xl pointer-events-none"
          />

          {/* Floating magical sparkles behind Chapter 1 content */}
          <div className="hidden md:block absolute inset-0 pointer-events-none">
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full bg-[var(--color-accent-soft)]"
                style={{
                  width: Math.random() * 3 + 1.5,
                  height: Math.random() * 3 + 1.5,
                  left: `${20 + Math.random() * 60}%`,
                  top: `${30 + Math.random() * 40}%`,
                }}
                animate={{
                  y: [0, -80 - Math.random() * 60],
                  opacity: [0, 0.8, 0],
                  scale: [0.5, 1.5, 0.5],
                }}
                transition={{
                  duration: Math.random() * 3 + 2,
                  repeat: Infinity,
                  delay: Math.random() * 1.5,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          <motion.div 
            initial="hidden"
            animate={activeSection === 0 ? 'visible' : 'hidden'}
            variants={magicalHeroVariant}
            className="relative z-10 mx-auto flex max-w-4xl flex-col items-center pt-2 md:pt-8"
          >
            <motion.button
              type="button"
              onClick={showLogoPreview}
              aria-label="Enlarge wedding logo for three seconds"
              initial={{ scale: 0, rotate: -20, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative mb-4 flex h-28 w-28 cursor-zoom-in items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9C6A5] md:h-44 md:w-44 before:absolute before:inset-[18%] before:-z-10 before:rounded-full before:bg-[var(--color-accent-soft)]/10 before:blur-2xl"
            >
              <img src={logo} width="2000" height="2000" alt={identity.monogramAlt} className="h-full w-full object-contain drop-shadow-[var(--effect-logo-glow-soft)]" />
            </motion.button>

            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
              className="inline-block mb-4 px-6 py-1.5 border-y border-[#D9C6A5]/45 bg-[var(--color-botanical-overlay)]/45 backdrop-blur-sm rounded-lg"
            >
              <p className="font-sans text-[11px]  tracking-[0.25em] text-[var(--color-accent-soft)] uppercase font-medium">
                Together with their families
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1.2, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8"
            >
              <h1 className="-mt-3 font-serif capitalize text-5xl md:text-7xl lg:text-8xl tracking-tight text-[var(--color-text)] font-light drop-shadow-[var(--effect-text-shadow)]">
                {firstName}
              </h1>
              <motion.div 
                animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.1, 1] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="font-serif italic text-3xl md:text-5xl text-[var(--color-accent-soft)] font-light"
              >
                &amp;
              </motion.div>
              <h1 className="-mt-3 font-serif capitalize text-5xl md:text-7xl lg:text-8xl tracking-tight text-[var(--color-text)] font-light drop-shadow-[var(--effect-text-shadow)]">
                {secondName}
              </h1>
            </motion.div>

            <motion.div 
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 1, delay: 0.7, ease: "easeOut" }}
              className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[var(--color-accent-soft)] to-transparent mx-auto my-5" 
            />

            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
              className="font-sans text-xs md:text-sm tracking-[0.35em] uppercase text-[var(--color-heading)] font-semibold [text-shadow:_0_1px_5px_rgba(255,255,255,0.95)]"
            >
              {new Intl.DateTimeFormat('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila' }).format(new Date(identity.weddingDate))}
            </motion.p>
            <div className="mt-3 flex items-center justify-center gap-3 rounded-2xl border border-white/55 bg-[var(--color-surface)]/58 px-4 py-2 font-sans text-[var(--color-heading)] shadow-[0_6px_20px_rgba(103,43,69,0.08)] backdrop-blur-[2px] [text-shadow:_0_1px_5px_rgba(255,255,255,0.95)] md:mt-4 md:gap-4" aria-label={`${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes and ${countdown.seconds} seconds until the wedding`}>
              {Object.entries(countdown).map(([label, value]) => <div key={label} className="min-w-10 text-center"><span className="block text-base font-semibold tabular-nums">{String(value).padStart(2, '0')}</span><span className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
  {label}
</span></div>)}
            </div>
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.9, ease: "easeOut" }}
              className="mt-2 rounded-full border border-white/50 bg-[var(--color-surface)]/65 px-3 py-1 font-serif text-sm font-semibold italic text-[var(--color-heading)] shadow-[0_4px_14px_rgba(103,43,69,0.08)] backdrop-blur-[2px] [text-shadow:_0_1px_5px_rgba(255,255,255,0.95)]"
            >
              Silang &bull; Cavite
            </motion.p>
          </motion.div>
        </section>

        {/* SECTION 1: OUR LOVE STORY */}
        <section className="min-h-[100svh] w-full snap-start snap-always flex flex-col items-center justify-start px-6 py-12 md:h-[100svh] md:justify-center md:overflow-y-auto md:px-20 md:py-16 max-w-4xl mx-auto no-scrollbar">
          <div className="w-full text-center">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.65 }}
              variants={fadeInUp}
              className="mb-10"
            >
              <FloralTitle eyebrow="Memories & Milestones" title="Our Love Story" />
            </motion.div>

            <div className="relative border-l border-[#C48C78]/40 ml-4 md:ml-24 text-left space-y-10">
              {timelineEvents.map((item) => (
                <motion.div 
                  key={item.year}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: false, amount: 0.55 }}
                  variants={{
                    hidden: { opacity: 0, x: -30 },
                    visible: { 
                      opacity: 1, 
                      x: 0,
                      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
                    }
                  }}
                  className="relative pl-8 md:pl-10 group"
                >
                  <motion.img
                    src={storyBullet}
                    alt=""
                    aria-hidden="true"
                    whileHover={{ scale: 1.18, rotate: 8 }}
                    className="absolute -left-[15px] top-0 h-7 w-7 rounded-full object-cover drop-shadow-[0_2px_5px_rgba(103,43,69,0.35)]"
                  />
                  <span className="text-xs font-semibold tracking-widest text-[var(--color-primary)] uppercase">{item.year}</span>
                  <h3 className="text-xl md:text-2xl font-serif font-light text-[var(--color-text)] mt-1 mb-1 group-hover:text-[var(--color-primary)] transition-colors duration-300">{item.title}</h3>
                  <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">{item.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 2: CAPTURED MOMENTS */}
        <section className="w-full snap-start snap-always flex flex-col items-center justify-start px-6 pb-6 pt-12 md:h-[100svh] md:justify-center md:overflow-y-auto md:px-20 md:py-16 max-w-5xl mx-auto no-scrollbar">
          <div className="w-full text-center">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={fadeInUp}
              className="mb-10"
            >
              <FloralTitle eyebrow="Captured Moments" title="The Gallery" />
            </motion.div>

            <motion.article
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24, scale: shouldReduceMotion ? 1 : 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mb-8 w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--color-secondary)]/45 bg-[var(--color-surface)]/92 p-3 text-left shadow-[0_18px_48px_rgba(79,45,56,0.16)] backdrop-blur-md md:p-4"
            >
              <a href={PRENUP_VIDEO_URL} target="_blank" rel="noopener noreferrer" aria-label="Watch Ellyn and Ramil's prenup film on Facebook" className="group relative block aspect-video overflow-hidden rounded-2xl bg-[var(--color-overlay)]">
                <img src={prenupVideoCover} width="1370" height="803" alt="Ellyn and Ramil laughing together in their prenup film" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--color-overlay)]/32 via-transparent to-transparent transition-colors group-hover:from-[var(--color-overlay)]/42" />
                <motion.span whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }} whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }} className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/75 bg-[var(--color-primary)]/90 text-white shadow-[0_10px_32px_rgba(53,25,35,0.35)] backdrop-blur-sm">
                  <Play className="ml-1 h-6 w-6 fill-current" />
                </motion.span>
                <span className="absolute bottom-4 left-4 rounded-full border border-white/45 bg-[var(--color-overlay)]/58 px-3 py-1.5 font-sans text-[8px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">Watch our film</span>
              </a>
              <div className="flex flex-col gap-4 px-2 pb-2 pt-5 sm:flex-row sm:items-center sm:justify-between sm:px-3">
                <div>
                  <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.3em] text-[var(--color-primary)]">A Film of Us</p>
                  <h3 className="mt-1 font-serif text-2xl font-medium text-[var(--color-heading)]">Our Prenup Story</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">Press play for a glimpse of the moments leading to forever.</p>
                </div>
                <a href={PRENUP_VIDEO_URL} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--color-primary)]/45 bg-[var(--color-primary)] px-5 py-3 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--color-button-text)] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[var(--color-button-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)]">
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Watch on Facebook
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </motion.article>

            <div
              className="mx-auto w-full max-w-4xl"
              role="region"
              aria-roledescription="carousel"
              aria-label="ellyn and ramil's wedding album"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft') moveGallery(-1);
                if (event.key === 'ArrowRight') moveGallery(1);
              }}
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#C48C78]/30 bg-[var(--color-surface-alt)] shadow-[var(--effect-shadow-strong)] md:aspect-[16/10]">
                <AnimatePresence initial={false} custom={shouldReduceMotion ? 0 : galleryDirection}>
                  <motion.figure
                    key={activeGalleryPhoto.id}
                    custom={shouldReduceMotion ? 0 : galleryDirection}
                    variants={carouselSlideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: shouldReduceMotion ? 0.15 : 0.55, ease: [0.22, 1, 0.36, 1] }}
                    drag={canSwipeGallery ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.06}
                    onDragEnd={(_, info) => {
                      if (Math.abs(info.offset.x) > 45) moveGallery(info.offset.x > 0 ? -1 : 1);
                    }}
                    className="absolute inset-0 m-0 touch-pan-y overflow-hidden"
                    aria-roledescription="slide"
                    aria-label={`${activeGalleryIndex + 1} of ${galleryPhotos.length}`}
                  >
                    {!isActiveGalleryPhotoLoaded && <div className="absolute inset-0 flex items-center justify-center bg-[var(--gradient-gallery-loading)]"><span className="font-sans text-[9px] uppercase tracking-[0.24em] text-[var(--color-text-muted)]">Preparing photograph</span></div>}
                    <picture className="block h-full w-full"><source srcSet={activeGalleryPhoto.webpSrcSet} sizes="(min-width: 768px) 1200px, 100vw" type="image/webp" /><img src={activeGalleryPhoto.img} width="1200" height="600" alt={activeGalleryPhoto.alt} decoding="async" onLoad={() => setLoadedImageSources((sources) => sources.has(activeGalleryPhoto.preloadSrc) ? sources : new Set(sources).add(activeGalleryPhoto.preloadSrc))} className={`h-full w-full object-cover transition-opacity duration-500 ${isActiveGalleryPhotoLoaded ? 'opacity-100' : 'opacity-0'}`} /></picture>
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--color-overlay)]/90 via-[var(--color-overlay)]/35 to-transparent px-6 pb-6 pt-20 text-left font-serif text-xl text-[var(--color-decorative-light)] md:px-8 md:pb-8 md:text-2xl">{activeGalleryPhoto.caption}</figcaption>
                  </motion.figure>
                </AnimatePresence>
                <button type="button" onClick={() => moveGallery(-1)} className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-[#F3E5E8]/60 bg-[var(--color-overlay)]/70 p-2.5 text-[var(--color-decorative-light)] backdrop-blur-md transition-colors hover:bg-[var(--color-primary)] md:left-5" aria-label="Previous photo"><ChevronLeft className="h-5 w-5" /></button>
                <button type="button" onClick={() => moveGallery(1)} className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-[#F3E5E8]/60 bg-[var(--color-overlay)]/70 p-2.5 text-[var(--color-decorative-light)] backdrop-blur-md transition-colors hover:bg-[var(--color-primary)] md:right-5" aria-label="Next photo"><ChevronRight className="h-5 w-5" /></button>
              </div>
              <div className="mt-5 flex items-center justify-between gap-4">
                <div className="flex shrink-0 items-center gap-3"><p className="font-sans text-[10px] tabular-nums tracking-[0.22em] text-[var(--color-text-muted)]">{String(activeGalleryIndex + 1).padStart(2, '0')} / {String(galleryPhotos.length).padStart(2, '0')}</p>{!shouldReduceMotion && <button type="button" onClick={() => setIsGalleryPaused((paused) => !paused)} aria-pressed={isGalleryPaused} className="font-sans text-[9px] uppercase tracking-[0.16em] text-[var(--color-primary)] transition-colors hover:text-[var(--color-text)]">{isGalleryPaused ? 'Play' : 'Pause'}</button>}</div>
                <div className="flex flex-wrap justify-end gap-1.5" aria-label="Choose a photograph">
                  {galleryPhotos.map((photo, index) => <button key={photo.id} type="button" onClick={() => { setGalleryDirection(index > activeGalleryIndex ? 1 : -1); setActiveGalleryIndex(index); }} aria-label={`View photo ${index + 1}: ${photo.caption}`} aria-current={index === activeGalleryIndex ? 'true' : undefined} className={`h-2 rounded-full border border-[var(--color-primary)]/70 transition-all ${index === activeGalleryIndex ? 'w-7 bg-[var(--color-primary)] shadow-[var(--effect-active-glow)]' : 'w-2 bg-[var(--color-surface)] hover:bg-[var(--color-primary)]/40'}`} />)}
                </div>
              </div>
              {activeGalleryIndex === galleryPhotos.length - 1 && <p className="mt-6 font-serif italic text-lg text-[var(--color-text-muted)]">Thank you for being part of the story we are still writing.</p>}
            </div>
          </div>
        </section>

        {/* SECTION 3: CEREMONY & RECEPTION */}
        <section className="min-h-[100svh] w-full snap-start snap-always flex flex-col items-center justify-start px-6 pb-4 pt-4 md:h-[100svh] md:max-w-5xl md:justify-center md:px-20 md:py-16 mx-auto">
          <div className="w-full">
            <motion.div 
              initial="hidden"
              animate={isChapterFourActive ? 'visible' : 'hidden'}
              variants={fadeInUp}
              className="text-center mb-8"
            >
              <FloralTitle eyebrow="Join Our Celebration" title="Ceremony & Reception" />
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              
              <motion.div 
                initial="hidden"
                animate={isChapterFourActive ? 'visible' : 'hidden'}
                variants={{
                  hidden: { opacity: 0, x: -30 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } }
                }}
                whileHover={{ scale: 1.02 }}
                className="relative overflow-hidden rounded-2xl border border-[#C8A96A]/60 bg-[var(--color-surface)]/70 p-6 text-center shadow-xl backdrop-blur-sm transition-all duration-300 "
              >
                <img src={ceremonyBackground} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover brightness-[1] saturate-[0.8]" />
                <div className="absolute inset-0 bg-[#fff9f6]/12" />
                <div className="relative z-10 flex h-full w-full flex-col items-center justify-center rounded-xl border border-white/30 bg-white/30 px-5 py-5 shadow-[0_10px_30px_rgba(79,45,56,0.16)] backdrop-blur-[6px]">
                <motion.div 
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="w-10 h-10 rounded-full bg-[var(--color-primary)]/15 flex items-center justify-center mb-3 text-[var(--color-primary)]"
                >
                  <Calendar className="w-5 h-5" />
                </motion.div>
                <h3 className="text-xl font-serif font-medium text-[var(--color-heading)] mb-1">{schedule.ceremony.title}</h3>
                <p className="text-s font-semibold text-[var(--color-primary)] mb-0.5">{new Intl.DateTimeFormat('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila' }).format(new Date(schedule.ceremony.dateTime))}</p>
                <p className="text-s font-medium text-[var(--color-text)] mb-3">{schedule.ceremony.timeLabel}</p>
                <p className="text-[14px] font-bold text-[var(--color-heading)] tracking-widest uppercase mb-1">{schedule.ceremony.venue}</p>
                <p className="text-[14px] font-medium text-[var(--color-text)] mb-4">{schedule.ceremony.address}</p>
                <a 
                  href={schedule.ceremony.mapUrl}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="mt-3 text-black inline-flex items-center space-x-2 text-xs uppercase tracking-widest text-[var(--color-primary)] hover:text-[var(--color-text)] font-bold border-b border-[#C48C78] pb-0.5 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[var(--color-primary)]" />
                  <span>View Exact Map Location</span>
                </a>
                </div>
              </motion.div>

              <motion.div 
                initial="hidden"
                animate={isChapterFourActive ? 'visible' : 'hidden'}
                variants={{
                  hidden: { opacity: 0, x: 30 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } }
                }}
                whileHover={{ scale: 1.02 }}
                className="relative overflow-hidden mt-5 rounded-2xl border border-[#C8A96A]/60 bg-[var(--color-surface)]/70 p-6 text-center shadow-xl backdrop-blur-sm transition-all duration-300"
              >
                <img src={receptionBackground} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover brightness-[0.92] saturate-[0.82]" />
                <div className="absolute inset-0 bg-[#fff9f6]/12" />
                <div className="relative z-10 flex h-full w-full flex-col items-center justify-center rounded-xl border border-white/30 bg-white/30 px-5 py-5 shadow-[0_10px_30px_rgba(79,45,56,0.16)] backdrop-blur-[6px]">
                <motion.div 
                  animate={{ rotate: [0, -5, 5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="w-10 h-10 rounded-full bg-[var(--color-primary)]/15 flex items-center justify-center mb-3 text-[var(--color-primary)]"
                >
                  <Clock className="w-5 h-5" />
                </motion.div>
                <h3 className="text-xl font-serif font-medium text-[var(--color-heading)] mb-1">{schedule.reception.title}</h3>
                <p className="text-s font-semibold text-[var(--color-primary)] mb-0.5">Immediately Following Ceremony</p>
                <p className="text-s font-medium text-[var(--color-text)] mb-3">{schedule.reception.timeLabel}</p>
                <p className="text-[14px] font-bold text-[var(--color-heading)] tracking-widest uppercase mb-1">{schedule.reception.venue}</p>
                <p className="text-[14px]  font-medium text-[var(--color-text)] mb-4">{schedule.reception.address}</p>
                <a 
                  href={schedule.reception.mapUrl}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="mt-3 text-black inline-flex items-center space-x-2 text-xs uppercase tracking-widest text-[var(--color-primary)] hover:text-[var(--color-text)] font-bold border-b border-[#C48C78] pb-0.5 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[var(--color-primary)]" />
                  <span>View Exact Map Location</span>
                </a>
                </div>
              </motion.div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <motion.div 
                initial="hidden"
                animate={isChapterFourActive ? 'visible' : 'hidden'}
                variants={fadeInUp}
                whileHover={{ scale: 1.02 }}
                className="relative min-h-56 mt-5 overflow-hidden rounded-2xl p-6 text-center shadow-lg transition-all"
              >
                <img src={dressPresenceCard} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
                <div className="relative z-10 mx-2 my-auto flex min-h-36 flex-col justify-center rounded-xl border border-white/80 bg-[#fffdfb]/82 px-5 py-4 shadow-[0_8px_24px_rgba(79,45,56,0.1)] backdrop-blur-[2px]">
                  <Shirt className="w-6 h-6 text-[var(--color-primary)] mx-auto mb-2" />
                  <h3 className="text-lg font-serif font-medium text-[var(--color-heading)] mb-1">Dress Code</h3>
                  <p className="text-xs text-[var(--color-primary)] font-medium mb-2">{schedule.dressCode.name}</p>
                  <div className="flex justify-center gap-2 my-3" aria-label={`${schedule.dressCode.name} dress-code palette`}>
                    {schedule.dressCode.colors.map((color) => (
                      <span key={color} className="h-5 w-5 rounded-full border border-[#F3E5E8]/30 shadow-md" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                  <p className="text-[11px] font-medium text-[var(--color-text)] italic mt-1">{schedule.dressCode.description}</p>
                </div>
              </motion.div>

              <motion.div 
                initial="hidden"
                animate={isChapterFourActive ? 'visible' : 'hidden'}
                variants={fadeInUp}
                whileHover={{ scale: 1.02 }}
                className="relative min-h-56 mt-5 overflow-hidden rounded-2xl p-6 text-center shadow-lg transition-all"
              >
                <img src={dressPresenceCard} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
                <div className="relative z-10 mx-2 my-auto flex min-h-36 flex-col justify-center rounded-xl border border-white/80 bg-[#fffdfb]/82 px-5 py-4 shadow-[0_8px_24px_rgba(79,45,56,0.1)] backdrop-blur-[2px]">
                  <Gift className="w-6 h-6 text-[var(--color-primary)] mx-auto mb-2" />
                  <h3 className="text-lg font-serif font-medium text-[var(--color-heading)] mb-1">{gifts[0]?.title ?? 'Gift Registry'}</h3>
                  <p className="text-xs font-medium text-[var(--color-text)] mb-2">{gifts[0]?.description}</p>
                  <p className="text-[11px] font-semibold text-[var(--color-primary)] tracking-wider">{gifts[0]?.details}</p>
                </div>
              </motion.div>

            </div>
          </div>
        </section>

        {/* SECTION 4: RSVP */}
        <section className="min-h-[100svh] mt-5 w-full snap-start snap-always flex flex-col items-center justify-start px-6 pb-8 pt-4 md:h-auto md:min-h-[100svh] md:justify-start md:overflow-visible md:px-20 md:pb-24 md:pt-24 max-w-xl mx-auto no-scrollbar">
          <div className="w-full">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0, scale: 0.92, y: 20 },
                visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } }
              }}
              whileHover={shouldReduceMotion ? undefined : { y: -3, transition: { duration: 0.35, ease: 'easeOut' } }}
              className="bg-[var(--color-surface)]/90 border border-[#C48C78]/40 p-8 md:p-10 rounded-3xl shadow-2xl backdrop-blur-md w-full relative overflow-hidden"
            >
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-[var(--color-accent)]/10 to-transparent"
                animate={shouldReduceMotion ? { opacity: 0 } : { x: ['0%', '450%'] }}
                transition={{ duration: 1.5, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              />
              <div className="text-center mb-6">
                <FloralTitle eyebrow="Be Our Guest" title="RSVP" />
                <p className="text-xs text-[var(--color-text-muted)] mt-1">Kindly respond on or before {new Intl.DateTimeFormat('en-PH', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila' }).format(new Date(rsvp.deadline))}</p>
              </div>

              <AnimatePresence mode="wait">
                {!rsvpSubmitted ? (
                  <motion.form 
                    key="rsvp-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleRsvpSubmit}
                    className="space-y-4"
                  >
                    <div>
                      <label htmlFor="rsvp-name" className="block text-xs uppercase tracking-widest text-[var(--color-primary)] mb-1 font-semibold">Full Name</label>
                      <input 
                        id="rsvp-name"
                        autoComplete="name"
                        type="text" 
                        required
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        onFocus={bringRsvpFieldIntoView}
                        className="w-full bg-[var(--color-surface-alt)] border border-[#C48C78]/50 rounded-xl px-4 py-2.5 text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)]/40 focus:outline-none focus:border-[#C48C78] transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="rsvp-attendance" className="block text-xs uppercase tracking-widest text-[var(--color-primary)] mb-1 font-semibold">Attendance</label>
                        <select 
                          id="rsvp-attendance"
                          value={formData.attendance}
                          onChange={(e) => setFormData({...formData, attendance: e.target.value})}
                          className="w-full bg-[var(--color-surface-alt)] border border-[#C48C78]/50 rounded-xl px-4 py-2.5 text-sm text-[var(--color-text)] focus:outline-none focus:border-[#C48C78] transition-colors"
                        >
                          <option value="yes" className="bg-[var(--color-surface-alt)]">Joyfully Accept</option>
                          <option value="no" className="bg-[var(--color-surface-alt)]">Regretfully Decline</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="rsvp-guests" className="block text-xs uppercase tracking-widest text-[var(--color-primary)] mb-1 font-semibold">Number of Guests</label>
                        <select 
                          id="rsvp-guests"
                          value={formData.guests}
                          onChange={(e) => setFormData({...formData, guests: e.target.value})}
                          className="w-full bg-[var(--color-surface-alt)] border border-[#C48C78]/50 rounded-xl px-4 py-2.5 text-sm text-[var(--color-text)] focus:outline-none focus:border-[#C48C78] transition-colors"
                        >
                          <option value="1" className="bg-[var(--color-surface-alt)]">1 Person</option>
                          <option value="2" className="bg-[var(--color-surface-alt)]">2 Persons</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="rsvp-message" className="block text-xs uppercase tracking-widest text-[var(--color-primary)] mb-1 font-semibold">Wishes for the Couple</label>
                      <textarea 
                        id="rsvp-message"
                        rows="2"
                        placeholder="Leave a sweet message..."
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        onFocus={bringRsvpFieldIntoView}
                        className="w-full bg-[var(--color-surface-alt)] border border-[#C48C78]/50 rounded-xl px-4 py-2.5 text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)]/40 focus:outline-none focus:border-[#C48C78] transition-colors"
                      />
                    </div>

                    <div className="text-center pt-1">
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-[var(--color-button-background)] hover:bg-[var(--color-button-hover)] text-[var(--color-button-text)] py-3 rounded-full text-xs uppercase tracking-[0.3em] font-bold shadow-lg transition-colors flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 text-[var(--color-background)] animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4 text-[var(--color-background)]" />
                            <span>Submit RSVP</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.div 
                    key="success-message"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="text-center py-8 space-y-4"
                  >
                    <CheckCircle2 className="w-14 h-14 text-[var(--color-primary)] mx-auto" />
                    <h4 className="text-2xl font-serif text-[var(--color-text)]">Thank You, {formData.name}!</h4>
                    <p className="text-sm text-[var(--color-text-muted)] max-w-md mx-auto">
                      {formData.attendance === 'yes' 
                        ? "We have successfully recorded your response. We can't wait to celebrate our special day with you!"
                        : "We are sorry you won't be able to make it, but thank you for letting us know."}
                    </p>
                    {rsvpPossibleDuplicate && <p className="mx-auto max-w-md rounded-xl border border-[#C8A96A]/35 bg-[var(--color-surface-alt)]/45 px-4 py-3 text-sm text-[var(--color-accent)]">A similar guest name has already submitted an RSVP. Your response was saved separately and marked for the couple to review—nothing was overwritten.</p>}
                    <button
                      type="button"
                      onClick={handleSubmitAnotherRsvp}
                      className="mt-5 rounded-full border border-[#C48C78]/55 px-6 py-3 font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text)] transition-colors hover:border-[#C48C78] hover:bg-[var(--color-primary)]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C48C78]"
                    >
                      Submit another RSVP
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.18 }}
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: shouldReduceMotion ? 0 : 0.12, delayChildren: 0.08 } },
              }}
              className="mt-8 space-y-3 text-left"
            >
              <motion.h3
                variants={{
                  hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 12 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
                }}
                className="text-center font-serif text-2xl font-light text-[var(--color-text)]"
              >
                A Few Helpful Notes
              </motion.h3>
              {faqs.map((faq, index) => {
                const isOpen = openFaqId === faq.id;
                const entranceX = shouldReduceMotion ? 0 : index % 2 === 0 ? -48 : 48;
                return (
                <motion.article
                  key={faq.id}
                  layout
                  initial={{ opacity: 0, x: entranceX }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.35 }}
                  transition={{ layout: { duration: 0.42, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.55 }, x: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } }}
                  whileHover={shouldReduceMotion ? undefined : { y: -2, borderColor: 'rgba(196, 140, 120, 0.62)' }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.995 }}
                  className="rsvp-note rounded-2xl border border-[#C48C78]/30 bg-[var(--color-surface)]/55 px-5 py-4 shadow-lg transition-colors"
                >
                  <button type="button" aria-expanded={isOpen} aria-controls={`faq-answer-${faq.id}`} onClick={() => setOpenFaqId(isOpen ? null : faq.id)} className="group flex w-full cursor-pointer items-center justify-between gap-4 bg-transparent p-0 text-left font-serif text-lg text-[var(--color-text)]">
                    <span>{faq.question}</span>
                    <motion.span aria-hidden="true" animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }} className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--color-secondary)] transition-colors group-hover:text-[var(--color-primary)]">
                      <ChevronDown className="h-5 w-5 stroke-[1.35]" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div id={`faq-answer-${faq.id}`} key="answer" initial={{ height: 0, opacity: 0, y: -8 }} animate={{ height: 'auto', opacity: 1, y: 0 }} exit={{ height: 0, opacity: 0, y: -8 }} transition={{ height: { duration: 0.48, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.32, delay: 0.08 }, y: { duration: 0.38 } }} className="overflow-hidden">
                        <p className="pt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">{faq.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
                );
              })}
            </motion.div>
            <footer className="pb-8 pt-10 text-center">
              <p className="font-serif italic text-lg text-[var(--color-text)]">Thank you for being part of our story.</p>
              <p className="mt-3 font-sans text-[9px] uppercase tracking-[0.2em] text-[var(--color-primary)]">{branding.signature}</p>
            </footer>
          </div>
        </section>

      </main>

      {/* COMPACT DISC MUSIC PLAYER */}
      <div className="fixed bottom-5 right-6 z-50">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            if (isPlaying) {
              audioRef.current.pause();
              setIsPlaying(false);
            } else {
              audioRef.current.play().catch(() => {});
              setIsPlaying(true);
            }
          }}
          className="w-12 h-12 rounded-full bg-[var(--color-surface-alt)]/95 backdrop-blur-md p-1 border border-[#C48C78]/40 shadow-2xl flex items-center justify-center cursor-pointer hover:border-[#C48C78] transition-all duration-300"
          aria-label="Toggle Background Music"
        >
          <motion.div 
            animate={{ rotate: isPlaying ? 360 : 0 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="w-full h-full rounded-full bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-decorative-contrast)] border border-[#F3E5E8]/30 flex items-center justify-center shadow-[var(--effect-glow-soft)]"
          >
            <div className="w-3 h-3 rounded-full bg-[var(--color-surface-alt)] border border-[#C48C78] flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-[var(--color-text)]" />
            </div>
          </motion.div>
        </motion.button>
      </div>

      </>}

    </div>
  );
}
