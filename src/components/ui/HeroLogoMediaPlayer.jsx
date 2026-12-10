import React, { useState, useEffect, useRef, useCallback } from "react";

const VIDEOS = [
  {
    id: 1,
    mobile: "/Herosecvideos/hero_1_mobile.mp4",
    desktop: "/Herosecvideos/hero_1_desktop.mp4",
  },
  {
    id: 2,
    mobile: "/Herosecvideos/hero_2_mobile.mp4",
    desktop: "/Herosecvideos/hero_2_desktop.mp4",
  },
];

const prefersReducedMotion = () => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};

const getIsMobile = () =>
  typeof window !== "undefined" && window.innerWidth <= 768;

export function HeroLogoMediaPlayer({ isRTL = false, onVideoReady }) {
  const [isMobile, setIsMobile] = useState(getIsMobile);
  const [activeSlot, setActiveSlot] = useState(0);
  const [loadSlot1, setLoadSlot1] = useState(false);
  const containerRef = useRef(null);
  const videoRef0 = useRef(null);
  const videoRef1 = useRef(null);
  const isTransitioningRef = useRef(false);
  const hasNotifiedReadyRef = useRef(false);

  const video0Src = isMobile ? VIDEOS[0].mobile : VIDEOS[0].desktop;

  const notifyVideoReady = useCallback(() => {
    if (hasNotifiedReadyRef.current) return;
    hasNotifiedReadyRef.current = true;
    if (videoRef0.current) {
      const playPromise = videoRef0.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
    if (onVideoReady) {
      onVideoReady();
    }
  }, [onVideoReady]);

  // Track window resize for mobile vs desktop video source
  useEffect(() => {
    const handleResize = () => {
      const mobile = getIsMobile();
      setIsMobile((prev) => (prev !== mobile ? mobile : prev));
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // When mounted or source changes, ensure video 0 starts playing immediately
  useEffect(() => {
    if (videoRef0.current) {
      videoRef0.current.muted = true;
      videoRef0.current.defaultMuted = true;
      const playPromise = videoRef0.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
      if (videoRef0.current.readyState >= 2) {
        notifyVideoReady();
      }
    }
  }, [video0Src, notifyVideoReady]);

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
      { threshold: 0.05 }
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
    const threshold = isMobile ? 5 : 3;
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

  const video1Src = loadSlot1 ? (isMobile ? VIDEOS[1].mobile : VIDEOS[1].desktop) : undefined;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full select-none pointer-events-none overflow-hidden z-0 bg-[#01111d]"
      aria-hidden="true"
    >
      {/* Slot 0: Immediate-Start Video Canvas */}
      <video
        ref={videoRef0}
        data-hero-video="true"
        src={video0Src}
        autoPlay
        muted
        playsInline
        webkit-playsinline="true"
        x5-playsinline="true"
        disablePictureInPicture
        disableRemotePlayback
        preload="metadata"
        onLoadedData={notifyVideoReady}
        onCanPlay={notifyVideoReady}
        onTimeUpdate={() => handleTimeUpdate(0)}
        onEnded={() => handleEnded(0)}
        onError={() => {}}
        className={`block absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
          activeSlot === 0 ? "opacity-100 z-10" : "opacity-0 z-0"
        }`}
      />

      {/* Slot 1: Secondary Seamless Video Canvas */}
      <video
        ref={videoRef1}
        src={video1Src}
        muted
        playsInline
        webkit-playsinline="true"
        x5-playsinline="true"
        disablePictureInPicture
        disableRemotePlayback
        preload={video1Src ? "auto" : "none"}
        onTimeUpdate={() => handleTimeUpdate(1)}
        onEnded={() => handleEnded(1)}
        onError={() => {}}
        className={`block absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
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

