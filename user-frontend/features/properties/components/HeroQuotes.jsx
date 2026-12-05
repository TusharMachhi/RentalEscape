"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const HERO_QUOTES = [
  "Some journeys become the stories we tell forever.",
  "Find a place where your soul feels at home.",
  "Escape the ordinary. Embrace the extraordinary.",
  "The best memories are made in beautiful places.",
  "A little getaway can change everything.",
  "Discover new places. Create unforgettable moments.",
  "Every destination has a story waiting for you.",
  "Leave the routine behind and follow your wanderlust.",
  "Your next beautiful memory starts with a journey.",
  "Travel far enough to find yourself.",
];

const HeroQuotes = () => {
  const quoteRef = useRef(null);

  useEffect(() => {
    const element = quoteRef.current;

    if (!element) return;

    let currentIndex = Math.floor(Math.random() * HERO_QUOTES.length);
    let direction = -1;
    let activeTimeline;

    element.textContent = HERO_QUOTES[currentIndex];

    const animateQuote = () => {
      activeTimeline = gsap.timeline({
        onComplete: () => {
          let nextIndex;

          do {
            nextIndex = Math.floor(Math.random() * HERO_QUOTES.length);
          } while (nextIndex === currentIndex);

          currentIndex = nextIndex;
          element.textContent = HERO_QUOTES[currentIndex];
          direction *= -1;

          animateQuote();
        },
      });

      activeTimeline
        .fromTo(
          element,
          {
            x: direction * 70,
            autoAlpha: 0,
          },
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.8,
            ease: "power3.out",
          },
        )
        .to(element, {
          duration: 3.5,
        })
        .to(element, {
          x: direction * -70,
          autoAlpha: 0,
          duration: 0.65,
          ease: "power2.in",
        });
    };

    animateQuote();

    return () => {
      activeTimeline?.kill();
      gsap.killTweensOf(element);
    };
  }, []);

  return (
    <div className="mt-8 max-w-xl overflow-hidden border-l-2 border-[#FA3255] pl-5">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[3px] text-white/70">
        A little inspiration for your next escape
      </p>

      <div className="min-h-19 flex items-center">
        <p
          ref={quoteRef}
          className="font-serif text-xl italic leading-relaxed text-white md:text-2xl"
        >
          {HERO_QUOTES[0]}
        </p>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <span className="h-0.5 w-8 rounded-full bg-[#FA3255]" />
        <span className="text-[10px] font-semibold tracking-[3px] text-white/60">
          ESCAPERENTAL
        </span>
      </div>
    </div>
  );
};

export default HeroQuotes;
