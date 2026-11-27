"use client";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { FadeIn } from "@/components/public/MotionWrappers";
import { useEffect, useRef, useState } from "react";

export function HomeHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [activeChapter, setActiveChapter] = useState<number>(0);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && video && !video.paused) {
          video.pause();
          setIsPlaying(false);
        } else if (entry.isIntersecting && video && video.paused) {
          video
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {});
        }
      },
      { threshold: 0.2 },
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  const handleSelectChapter = (idx: number) => {
    setActiveChapter(idx);
    if (videoRef.current && videoRef.current.duration) {
      const offsets = [0, 0.25, 0.5, 0.75];
      videoRef.current.currentTime = offsets[idx] * videoRef.current.duration;
      if (!isPlaying) {
        videoRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    }
  };
  return (
    <section className="relative overflow-hidden py-16 md:py-24 lg:py-28 px-4 sm:px-6 lg:px-0 border-b">
      {/* ===== BACKGROUND VIDEO ===== */}
      <div className="absolute inset-0 -z-20" ref={containerRef}>
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="w-full h-full object-cover"
          poster="/hero-poster.jpg"
          onClick={togglePlay}
        >
          <source src="/videos/HeroVideo.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Soft glow orbs on top of video */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-primary/20 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-10 w-[300px] h-[250px] bg-emerald-500/15 blur-[90px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <FadeIn eager delay={0.1} duration={0.5}>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12] drop-shadow-lg">
                Your city. Your voice.{" "}
                <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-indigo-400 bg-clip-text text-transparent">
                  Real change.
                </span>
              </h1>
            </FadeIn>

            <FadeIn eager delay={0.2} duration={0.5}>
              <p className="text-lg sm:text-xl text-white/85 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Report road damage, sanitation issues, drainage blocks, or water
                leaks in 60 seconds.
              </p>
            </FadeIn>

            <FadeIn eager delay={0.3} duration={0.5}>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  href="/login?next=/dashboard/complaints/new"
                  className={`${buttonVariants({ size: "lg" })} h-12 px-7 text-base font-semibold shadow-lg gap-2 w-full sm:w-auto`}
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Report an Issue Now
                </Link>

                <Link
                  href="/services"
                  className={`${buttonVariants({ variant: "outline", size: "lg" })} h-12 px-6 text-base gap-2 w-full sm:w-auto bg-white/10 text-white border-white/30 hover:bg-white/20`}
                >
                  Explore City Services
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </FadeIn>

            <FadeIn eager delay={0.4} duration={0.5}>
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-white/80">
                <span className="flex items-center gap-1.5 font-medium">
                  <svg
                    className="h-4 w-4 text-emerald-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Live Traffic
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <svg
                    className="h-4 w-4 text-emerald-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Parking Suggestions
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <svg
                    className="h-4 w-4 text-emerald-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Roadblock Alert System
                </span>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}
