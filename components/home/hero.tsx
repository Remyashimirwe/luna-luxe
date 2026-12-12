"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/components/ui/icons";
import { campaignImages } from "@/lib/products";

const slides = [
  {
    eyebrow: "LUNA·LUXE",
    title: "Jewellery,",
    accent: "considered.",
    description:
      "A considered expression of form, detail and light. Discover the world of LUNA·LUXE.",
    image: campaignImages.hero,
    primaryLabel: "Explore jewellery",
    primaryHref: "/shop",
    secondaryLabel: "Browse categories",
    secondaryHref: "#categories-title",
  },
  {
    eyebrow: "A study in detail",
    title: "Quiet forms,",
    accent: "lasting feeling.",
    description:
      "Explore the LUNA·LUXE aesthetic through a refined palette of dark tones and warm gold.",
    image: campaignImages.necklace,
    primaryLabel: "Explore categories",
    primaryHref: "#categories-title",
    secondaryLabel: "View the collection",
    secondaryHref: "/shop",
  },
  {
    eyebrow: "The LUNA·LUXE point of view",
    title: "Find your",
    accent: "own light.",
    description:
      "A modern jewellery house shaped around clarity, confidence and considered design.",
    image: campaignImages.set,
    primaryLabel: "Explore jewellery",
    primaryHref: "/shop",
    secondaryLabel: "Discover categories",
    secondaryHref: "#categories-title",
  },
];

function SideTile({
  href,
  image,
  label,
  title,
  note,
}: {
  href: string;
  image: string;
  label: string;
  title: string;
  note: string;
}) {
  return (
    <Link
      href={href}
      className="group relative flex min-h-[148px] flex-col justify-between overflow-hidden rounded-2xl border border-hairline bg-card p-4 transition hover:border-gold/40 sm:min-h-[168px] sm:p-5 lg:min-h-0"
    >
      <Image
        src={image}
        alt=""
        fill
        sizes="(max-width: 1024px) 50vw, 380px"
        className="object-cover object-[70%_center] opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-85"
      />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/10" />
      <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
        {label}
      </span>
      <span className="relative z-10 mt-6">
        <span className="block font-display text-lg leading-tight text-cream sm:text-xl">{title}</span>
        <span className="mt-1.5 flex items-center gap-1.5 text-[10px] text-mist sm:text-[11px]">
          {note}
          <ArrowRightIcon className="size-3.5 text-champagne transition group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}

export function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const interaction = useRef({ hovered: false, focused: false });
  const slide = slides[activeSlide];

  useEffect(() => {
    if (isPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 6500);

    return () => window.clearInterval(intervalId);
  }, [isPaused]);

  const updateInteraction = (key: "hovered" | "focused", value: boolean) => {
    interaction.current[key] = value;
    setIsPaused(interaction.current.hovered || interaction.current.focused);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    updateInteraction("focused", false);
  };

  const showSlide = (index: number) => {
    setActiveSlide((index + slides.length) % slides.length);
  };

  return (
    <section className="shell pt-4 sm:pt-6" aria-label="Featured jewellery campaigns">
      <div className="grid gap-3 lg:h-[500px] lg:grid-cols-[1.7fr_1fr] lg:grid-rows-2">
        <div
          className="grain relative flex min-h-[390px] flex-col justify-end overflow-hidden rounded-3xl border border-hairline bg-card lg:row-span-2 lg:min-h-0"
          onMouseEnter={() => updateInteraction("hovered", true)}
          onMouseLeave={() => updateInteraction("hovered", false)}
          onFocusCapture={() => updateInteraction("focused", true)}
          onBlurCapture={handleBlur}
          role="group"
          aria-roledescription="carousel"
          aria-label="Jewellery campaign slideshow"
        >
          {slides.map((item, index) => (
            <div
              key={item.eyebrow}
              className={`absolute inset-0 transition-opacity duration-1000 motion-reduce:transition-none ${
                index === activeSlide ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
              aria-hidden={index !== activeSlide}
            >
              <Image
                src={item.image}
                alt=""
                fill
                priority={index === 0}
                sizes="(max-width: 1024px) 100vw, 70vw"
                className={`object-cover object-[68%_center] transition-transform duration-[7000ms] ease-out motion-reduce:transition-none ${
                  index === activeSlide ? "scale-105" : "scale-100"
                }`}
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/5" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-ink/10" />

          <div className="relative z-10 max-w-xl p-5 sm:p-7 lg:p-9">
            <div key={activeSlide} className="motion-safe:animate-fade-up">
              <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-champagne sm:text-[10px]">
                {slide.eyebrow}
              </p>
              <h1
                id="hero-title"
                className="mt-3 font-display text-[2.15rem] leading-[0.98] text-cream sm:text-5xl lg:text-[3.4rem]"
              >
                {slide.title}
                <br />
                <span className="gold-text italic">{slide.accent}</span>
              </h1>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-mist sm:text-sm">
                {slide.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Link href={slide.primaryHref} className="btn btn-gold">
                  {slide.primaryLabel}
                  <ArrowRightIcon className="size-4" />
                </Link>
                <Link href={slide.secondaryHref} className="btn btn-outline">
                  {slide.secondaryLabel}
                </Link>
              </div>

            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2" aria-label="Choose a campaign">
                {slides.map((item, index) => (
                  <button
                    key={item.eyebrow}
                    type="button"
                    aria-label={`Show campaign ${index + 1}: ${item.eyebrow}`}
                    aria-pressed={index === activeSlide}
                    onClick={() => showSlide(index)}
                    className={`h-1.5 rounded-full transition-all motion-reduce:transition-none ${
                      index === activeSlide ? "w-7 bg-champagne" : "w-1.5 bg-cream/55 hover:bg-cream"
                    }`}
                  />
                ))}
              </div>
              <span className="mr-auto text-[9px] tabular-nums text-mist/80" aria-hidden="true">
                0{activeSlide + 1} / 0{slides.length}
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  aria-label="Previous campaign"
                  onClick={() => showSlide(activeSlide - 1)}
                  className="grid size-8 place-items-center rounded-full border border-cream/25 text-cream transition hover:border-gold hover:text-champagne motion-reduce:transition-none"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next campaign"
                  onClick={() => showSlide(activeSlide + 1)}
                  className="grid size-8 place-items-center rounded-full border border-cream/25 text-cream transition hover:border-gold hover:text-champagne motion-reduce:transition-none"
                >
                  <ChevronRightIcon className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:grid-rows-2">
          <SideTile
            href="/shop?category=necklaces"
            image={campaignImages.necklace}
            label="Explore the collection"
            title="A point of light"
            note="Discover jewellery"
          />
          <SideTile
            href="/shop?category=sets"
            image={campaignImages.set}
            label="Find your style"
            title="Details that feel like you"
            note="Explore categories"
          />
        </div>
      </div>
    </section>
  );
}
