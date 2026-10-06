import React, { useState, useEffect, useRef, useCallback } from "react";

const VIDEOS = [
  {
    id: 1,
    mp4: "/Herosecvideos/Video_of_Spain_landscape_1080p_20260918191144.mp4",
  },
  {
    id: 2,
    mp4: "/Herosecvideos/Video_of_Spain_landscape_1080p_20260918191154.mp4",
  },
];

export function HeroLogoMediaPlayer({ isRTL = false }) {
  // Active video slot: 0 or 1
  const [activeSlot, setActiveSlot] = useState(0);
  const [video0Src] = useState(VIDEOS[0].mp4);
  const [loadSlot1, setLoadSlot1] = useState(false);
  const videoRef0 = useRef(null);
  const videoRef1 = useRef(null);
  const isTransitioningRef = useRef(false);

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 768;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Robust play helper for mobile browsers (iOS Safari, Android Chrome, Low-Power Mode)
  const attemptPlay = useCallback((el) => {
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    const playPromise = el.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay may be restricted by iOS Low Power mode or mobile battery saver until user touches screen
        const resumePlayback = () => {
          if (el) {
            el.muted = true;
            el.defaultMuted = true;
            el.play().catch(() => {});
          }
        };
        window.addEventListener("touchstart", resumePlayback, { once: true, passive: true });
        window.addEventListener("scroll", resumePlayback, { once: true, passive: true });
        window.addEventListener("click", resumePlayback, { once: true, passive: true });
      });
    }
  }, []);

  // When component mounts, play video 0 immediately on both mobile and desktop
  useEffect(() => {
    if (videoRef0.current) {
      attemptPlay(videoRef0.current);
    }
  }, [attemptPlay]);

  // Crossfade trigger
  const transitionToNext = useCallback(() => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    const currentSlot = activeSlot;
    const nextSlot = currentSlot === 0 ? 1 : 0;
    const currentVid = currentSlot === 0 ? videoRef0.current : videoRef1.current;
    const nextVid = nextSlot === 0 ? videoRef0.current : videoRef1.current;

    if (!nextVid) {
      isTransitioningRef.current = false;
      return;
    }

    // Rewind and start next video before crossfade
    nextVid.currentTime = 0;
    attemptPlay(nextVid);

    const doSwitch = () => {
      setActiveSlot(nextSlot);
      setTimeout(() => {
        if (currentVid) {
          currentVid.pause();
          currentVid.currentTime = 0;
        }
        isTransitioningRef.current = false;
      }, 1000); // Wait for 1s crossfade duration to complete
    };

    doSwitch();
  }, [activeSlot, attemptPlay]);

  // Tab visibility recovery
  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden) {
        const active = activeSlot === 0 ? videoRef0.current : videoRef1.current;
        if (active && active.paused) {
          attemptPlay(active);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleVisibility);
    };
  }, [activeSlot, attemptPlay]);

  // Seamless crossfade 0.8 seconds before video finishes & lazy prepare video 1
  const handleTimeUpdate = (slot) => {
    const vid = slot === 0 ? videoRef0.current : videoRef1.current;
    if (!vid) return;

    // Start loading video 2 only after video 0 has been playing for a bit
    if (slot === 0 && !loadSlot1 && vid.currentTime > 2) {
      setLoadSlot1(true);
    }

    if (slot !== activeSlot || isTransitioningRef.current) return;
    if (vid.duration && vid.duration > 1 && vid.currentTime >= vid.duration - 0.8) {
      transitionToNext();
    }
  };

  const handleEnded = (slot) => {
    if (slot === activeSlot) {
      transitionToNext();
    }
  };

  return (
    <div
      className="absolute inset-0 w-full h-full select-none pointer-events-none overflow-hidden z-0 bg-[#032C48]"
      aria-hidden="true"
    >
      {/* Instant High-Performance Visual Poster (0 CLS, Instant Paint, Responsive) */}
      <picture className="absolute inset-0 w-full h-full z-0">
        <source media="(max-width: 640px)" srcSet="/Herosecvideos/hero-poster-mobile.webp" type="image/webp" />
        <img
          src="/Herosecvideos/hero-poster.webp"
          alt=""
          width="1280"
          height="720"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
      </picture>

      {/* Slot 0: Video Canvas (Mobile & Desktop) */}
      <video
        ref={videoRef0}
        src={video0Src}
        poster={isMobile ? "/Herosecvideos/hero-poster-mobile.webp" : "/Herosecvideos/hero-poster.webp"}
        autoPlay
        muted
        playsInline
        webkit-playsinline="true"
        preload="auto"
        onTimeUpdate={() => handleTimeUpdate(0)}
        onEnded={() => handleEnded(0)}
        onError={() => {}}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out will-change-[opacity] ${
          activeSlot === 0 && video0Src ? "opacity-100 z-10" : "opacity-0 z-0"
        }`}
      />

      {/* Slot 1: Video Canvas - Defer load until slot 0 is well underway */}
      <video
        ref={videoRef1}
        src={loadSlot1 ? VIDEOS[1].mp4 : undefined}
        poster={isMobile ? "/Herosecvideos/hero-poster-mobile.webp" : "/Herosecvideos/hero-poster.webp"}
        muted
        playsInline
        webkit-playsinline="true"
        preload="none"
        onTimeUpdate={() => handleTimeUpdate(1)}
        onEnded={() => handleEnded(1)}
        onError={() => {}}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out will-change-[opacity] ${
          activeSlot === 1 ? "opacity-100 z-10" : "opacity-0 z-0"
        }`}
      />

      {/* Light Cinematic Shading with Reduced Opacity for Bright, Clear Video (directional based on language) */}
      <div
        className={`absolute inset-0 pointer-events-none z-20 ${
          isRTL
            ? "bg-gradient-to-l from-black/60 via-black/20 via-40% to-transparent"
            : "bg-gradient-to-r from-black/60 via-black/20 via-40% to-transparent"
        }`}
      />
      <div className="absolute inset-0 pointer-events-none z-20 bg-gradient-to-t from-black/70 via-black/25 via-35% to-transparent" />
      <div
        className={`absolute inset-0 pointer-events-none z-20 ${
          isRTL
            ? "bg-[radial-gradient(ellipse_at_bottom_right,_rgba(0,0,0,0.5)_0%,_transparent_65%)]"
            : "bg-[radial-gradient(ellipse_at_bottom_left,_rgba(0,0,0,0.5)_0%,_transparent_65%)]"
        }`}
      />
    </div>
  );
}

