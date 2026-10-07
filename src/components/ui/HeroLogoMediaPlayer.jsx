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
  const [video0Src, setVideo0Src] = useState(undefined);
  const [loadSlot1, setLoadSlot1] = useState(false);
  const containerRef = useRef(null);
  const videoRef0 = useRef(null);
  const videoRef1 = useRef(null);
  const isTransitioningRef = useRef(false);

  // Initialize Video 0 across all devices (Mobile & Desktop) after initial frame paint
  useEffect(() => {
    if (navigator.connection?.saveData) return;

    const timer = setTimeout(() => {
      setVideo0Src(VIDEOS[0].mp4);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // When video0Src is set, play video 0 reliably
  useEffect(() => {
    if (video0Src && videoRef0.current) {
      const playPromise = videoRef0.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
  }, [video0Src]);

  // Pause video when scrolled out of view to save battery & GPU on mobile
  useEffect(() => {
    if (!containerRef.current || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const currentVid = activeSlot === 0 ? videoRef0.current : videoRef1.current;
          if (!currentVid) return;
          if (entry.isIntersecting) {
            if (currentVid.paused) {
              currentVid.play().catch(() => {});
            }
          } else {
            if (!currentVid.paused) {
              currentVid.pause();
            }
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [activeSlot]);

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
    const playPromise = nextVid.play();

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

    if (playPromise !== undefined) {
      playPromise
        .then(doSwitch)
        .catch(() => {
          doSwitch();
        });
    } else {
      doSwitch();
    }
  }, [activeSlot]);

  // Tab visibility recovery
  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden) {
        const active = activeSlot === 0 ? videoRef0.current : videoRef1.current;
        if (active && active.paused) {
          active.play().catch(() => {});
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleVisibility);
    };
  }, [activeSlot]);

  // Seamless crossfade 0.8 seconds before video finishes & lazy prepare video 1
  const handleTimeUpdate = (slot) => {
    const vid = slot === 0 ? videoRef0.current : videoRef1.current;
    if (!vid) return;

    // Start loading video 2 once video 1 has played for a few seconds
    const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;
    const threshold = isMobile ? 4 : 2;
    if (slot === 0 && !loadSlot1 && vid.currentTime > threshold) {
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
      ref={containerRef}
      className="absolute inset-0 w-full h-full select-none pointer-events-none overflow-hidden z-0 bg-[#032C48]"
      aria-hidden="true"
    >
      {/* Instant High-Performance Visual Poster: exact 0.0s frame (0 CLS, Instant Paint) */}
      <picture className="absolute inset-0 w-full h-full z-0">
        <source media="(max-width: 768px)" srcSet="/Herosecvideos/hero-poster-mobile.webp" type="image/webp" />
        <img
          src="/Herosecvideos/hero-poster.webp"
          alt=""
          width="1280"
          height="720"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
      </picture>

      {/* Slot 0: 1080p Video Canvas (Active on Mobile & Desktop) */}
      <video
        ref={videoRef0}
        src={video0Src}
        poster="/Herosecvideos/hero-poster.webp"
        autoPlay
        muted
        playsInline
        webkit-playsinline="true"
        x5-playsinline="true"
        disablePictureInPicture
        disableRemotePlayback
        preload="auto"
        onTimeUpdate={() => handleTimeUpdate(0)}
        onEnded={() => handleEnded(0)}
        onError={() => {}}
        className={`block absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out will-change-[opacity] ${
          activeSlot === 0 && video0Src ? "opacity-100 z-10" : "opacity-0 z-0"
        }`}
      />

      {/* Slot 1: 1080p Video Canvas (Active on Mobile & Desktop) */}
      <video
        ref={videoRef1}
        src={loadSlot1 ? VIDEOS[1].mp4 : undefined}
        poster="/Herosecvideos/hero-poster.webp"
        muted
        playsInline
        webkit-playsinline="true"
        x5-playsinline="true"
        disablePictureInPicture
        disableRemotePlayback
        preload="auto"
        onTimeUpdate={() => handleTimeUpdate(1)}
        onEnded={() => handleEnded(1)}
        onError={() => {}}
        className={`block absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out will-change-[opacity] ${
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

