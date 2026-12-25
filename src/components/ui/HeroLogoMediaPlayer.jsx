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

const ensureInlineMuted = (videoEl) => {
  if (!videoEl) return;
  videoEl.muted = true;
  videoEl.defaultMuted = true;
  videoEl.playsInline = true;
  videoEl.controls = false;
  videoEl.setAttribute("muted", "");
  videoEl.setAttribute("playsinline", "");
  videoEl.setAttribute("webkit-playsinline", "true");
  videoEl.setAttribute("x5-playsinline", "true");
  videoEl.setAttribute("controlsList", "nodownload noplaybackrate noremoteplayback");
};

export function HeroLogoMediaPlayer({ isRTL = false, onVideoReady }) {
  const [isMobile, setIsMobile] = useState(getIsMobile);
  const [reducedMotion] = useState(prefersReducedMotion);
  const [activeSlot, setActiveSlot] = useState(0);
  const [loadSlot1, setLoadSlot1] = useState(false);
  const containerRef = useRef(null);
  const videoRef0 = useRef(null);
  const videoRef1 = useRef(null);
  const isTransitioningRef = useRef(false);
  const hasNotifiedReadyRef = useRef(false);
  const playbackBlockedRef = useRef(reducedMotion);
  const switchTimeoutRef = useRef(null);

  const video0Src = isMobile ? VIDEOS[0].mobile : VIDEOS[0].desktop;
  const video1Src = loadSlot1 ? (isMobile ? VIDEOS[1].mobile : VIDEOS[1].desktop) : undefined;

  const safePlay = useCallback((videoEl, onStarted) => {
    if (!videoEl || playbackBlockedRef.current) return;
    ensureInlineMuted(videoEl);
    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (onStarted) onStarted();
        })
        .catch((err) => {
          // Stop retrying on scroll/focus when autoplay or inline playback is blocked
          // so restricted WebViews don't launch the native fullscreen player.
          if (err?.name === "NotAllowedError") {
            playbackBlockedRef.current = true;
          }
        });
    } else if (onStarted) {
      onStarted();
    }
  }, []);

  const notifyVideoReady = useCallback(() => {
    if (hasNotifiedReadyRef.current) return;
    hasNotifiedReadyRef.current = true;
    safePlay(videoRef0.current);
    if (onVideoReady) {
      onVideoReady();
    }
  }, [onVideoReady, safePlay]);

  // Guard both videos against native fullscreen hijacks in in-app WebViews
  useEffect(() => {
    const videos = [videoRef0.current, videoRef1.current].filter(Boolean);
    videos.forEach(ensureInlineMuted);

    const handleBlockedFullscreen = (videoEl) => {
      if (!videoEl) return;
      playbackBlockedRef.current = true;
      videoEl.pause();
      if (typeof videoEl.webkitExitFullscreen === "function") {
        try {
          videoEl.webkitExitFullscreen();
        } catch {}
      }
      if (typeof videoEl.webkitSetPresentationMode === "function") {
        try {
          videoEl.webkitSetPresentationMode("inline");
        } catch {}
      }
      if (document.fullscreenElement === videoEl && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };

    const cleanups = videos.map((videoEl) => {
      const onBeginFullscreen = () => handleBlockedFullscreen(videoEl);
      const onPresentationChange = () => {
        if (videoEl.webkitPresentationMode === "fullscreen") {
          handleBlockedFullscreen(videoEl);
        }
      };
      videoEl.addEventListener("webkitbeginfullscreen", onBeginFullscreen);
      videoEl.addEventListener("webkitpresentationmodechanged", onPresentationChange);
      return () => {
        videoEl.removeEventListener("webkitbeginfullscreen", onBeginFullscreen);
        videoEl.removeEventListener("webkitpresentationmodechanged", onPresentationChange);
      };
    });

    const onFullscreenChange = () => {
      if (videos.includes(document.fullscreenElement)) {
        handleBlockedFullscreen(document.fullscreenElement);
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);

    return () => {
      cleanups.forEach((fn) => fn());
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      if (switchTimeoutRef.current) {
        clearTimeout(switchTimeoutRef.current);
      }
    };
  }, []);

  // Track window resize for mobile vs desktop video source
  useEffect(() => {
    const handleResize = () => {
      const mobile = getIsMobile();
      setIsMobile((prev) => (prev !== mobile ? mobile : prev));
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // When mounted or source changes, ensure video 0 stays muted/inline and starts if allowed
  useEffect(() => {
    if (videoRef0.current) {
      ensureInlineMuted(videoRef0.current);
      if (!reducedMotion) {
        safePlay(videoRef0.current);
      }
      if (videoRef0.current.readyState >= 2) {
        notifyVideoReady();
      }
    }
  }, [video0Src, reducedMotion, safePlay, notifyVideoReady]);

  // Ensure slot 1 is muted/inline as soon as its source attaches
  useEffect(() => {
    if (videoRef1.current) {
      ensureInlineMuted(videoRef1.current);
    }
  }, [video1Src]);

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
              safePlay(currentVid);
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
  }, [activeSlot, safePlay]);

  // Crossfade trigger
  const transitionToNext = useCallback(() => {
    if (isTransitioningRef.current || playbackBlockedRef.current) return;
    isTransitioningRef.current = true;

    const currentSlot = activeSlot;
    const nextSlot = currentSlot === 0 ? 1 : 0;
    const currentVid = currentSlot === 0 ? videoRef0.current : videoRef1.current;
    const nextVid = nextSlot === 0 ? videoRef0.current : videoRef1.current;

    if (!nextVid) {
      isTransitioningRef.current = false;
      return;
    }

    ensureInlineMuted(nextVid);
    nextVid.currentTime = 0;

    const doSwitch = () => {
      if (playbackBlockedRef.current) {
        isTransitioningRef.current = false;
        return;
      }
      setActiveSlot(nextSlot);
      if (switchTimeoutRef.current) clearTimeout(switchTimeoutRef.current);
      switchTimeoutRef.current = setTimeout(() => {
        if (currentVid) {
          currentVid.pause();
          currentVid.currentTime = 0;
        }
        isTransitioningRef.current = false;
      }, 1000); // Wait for 1s crossfade duration to complete
    };

    const playPromise = nextVid.play();
    if (playPromise !== undefined) {
      playPromise
        .then(doSwitch)
        .catch((err) => {
          if (err?.name === "NotAllowedError") {
            playbackBlockedRef.current = true;
          }
          isTransitioningRef.current = false;
        });
    } else {
      doSwitch();
    }
  }, [activeSlot]);

  // Tab visibility recovery
  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden && !playbackBlockedRef.current) {
        const active = activeSlot === 0 ? videoRef0.current : videoRef1.current;
        if (active && active.paused) {
          safePlay(active);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleVisibility);
    };
  }, [activeSlot, safePlay]);

  // Seamless crossfade 0.8 seconds before video finishes & lazy prepare video 1
  const handleTimeUpdate = (slot) => {
    if (playbackBlockedRef.current) return;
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
    if (slot === activeSlot && !playbackBlockedRef.current) {
      transitionToNext();
    }
  };

  const handleGuardPlay = (e) => {
    if (playbackBlockedRef.current) {
      e.currentTarget.pause();
    }
  };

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
        autoPlay={!reducedMotion}
        muted
        playsInline
        controls={false}
        tabIndex={-1}
        aria-hidden="true"
        webkit-playsinline="true"
        x5-playsinline="true"
        x-webkit-airplay="deny"
        controlsList="nodownload noplaybackrate noremoteplayback"
        disablePictureInPicture
        disableRemotePlayback
        preload="metadata"
        onLoadedData={notifyVideoReady}
        onCanPlay={notifyVideoReady}
        onPlay={handleGuardPlay}
        onTimeUpdate={() => handleTimeUpdate(0)}
        onEnded={() => handleEnded(0)}
        onError={() => {}}
        className={`block pointer-events-none absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
          activeSlot === 0 ? "opacity-100 z-10" : "opacity-0 z-0"
        }`}
      />

      {/* Slot 1: Secondary Seamless Video Canvas */}
      <video
        ref={videoRef1}
        src={video1Src}
        muted
        playsInline
        controls={false}
        tabIndex={-1}
        aria-hidden="true"
        webkit-playsinline="true"
        x5-playsinline="true"
        x-webkit-airplay="deny"
        controlsList="nodownload noplaybackrate noremoteplayback"
        disablePictureInPicture
        disableRemotePlayback
        preload={video1Src ? "auto" : "none"}
        onPlay={handleGuardPlay}
        onTimeUpdate={() => handleTimeUpdate(1)}
        onEnded={() => handleEnded(1)}
        onError={() => {}}
        className={`block pointer-events-none absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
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

