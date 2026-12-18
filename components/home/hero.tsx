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
    eyebrow: "LUNA·LUXE · THE NEW COLLECTION",
    title: "Make room",
    accent: "for a little glow.",
    description:
      "Find the finishing piece for workdays, evenings, and everything in between.",
    image: campaignImages.hero,
    primaryLabel: "Shop jewellery",
    primaryHref: "/shop",
    secondaryLabel: "Explore categories",
    secondaryHref: "#categories-title",
  },
  {
    eyebrow: "A LITTLE SOMETHING, EVERY DAY",
    title: "Made to",
    accent: "feel like you.",
    description:
      "Discover necklaces, rings, earrings and more in one easy-to-explore collection.",
    image: campaignImages.necklace,
    primaryLabel: "Shop necklaces",
    primaryHref: "#categories-title",
    secondaryLabel: "See everything",
    secondaryHref: "/shop",
  },
  {
    eyebrow: "YOUR STYLE, YOUR STORY",
    title: "Details that",
    accent: "stay with you.",
    description:
      "Explore a fresh point of view on modern jewellery, made personal by the way you wear it.",
    image: campaignImages.set,
    primaryLabel: "Find your piece",
    primaryHref: "/shop",
    secondaryLabel: "Shop by category",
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
      className="group relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-2xl border border-hairline bg-card/80 p-4 shadow-[0_20px_56px_-38px_rgba(0,0,0,0.9)] transition duration-500 hover:-translate-y-1 hover:border-gold/45 sm:min-h-[172px] sm:p-5 lg:min-h-0"
    >
      <Image
        src={image}
        alt=""
        fill
        sizes="(max-width: 1024px) 50vw, 380px"
        className="object-cover object-[70%_center] opacity-65 transition duration-700 group-hover:scale-105 group-hover:opacity-85"
      />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07111d]/95 via-[#07111d]/70 to-[#07111d]/12" />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07111d]/70 via-transparent to-[#07111d]/10" />
      <span className="relative z-10 text-[9px] font-semibold uppercase tracking-[0.19em] text-champagne">
        {label}
      </span>
      <span className="relative z-10 mt-6">
        <span className="block font-display text-lg leading-tight text-cream sm:text-[1.35rem]">{title}</span>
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
    <section className="shell relative pt-4 sm:pt-6" aria-label="Featured jewellery campaigns">
      <div className="grid gap-3.5 lg:h-[520px] lg:grid-cols-[1.72fr_1fr] lg:grid-rows-2">
        <div
          className="grain relative flex min-h-[430px] flex-col justify-end overflow-hidden rounded-[1.8rem] border border-hairline bg-card shadow-[0_32px_90px_-56px_rgba(104,216,230,0.32)] sm:min-h-[480px] lg:row-span-2 lg:min-h-0"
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
          <div className="absolute inset-0 bg-gradient-to-r from-[#07111d]/95 via-[#07111d]/75 to-[#07111d]/8" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07111d]/92 via-[#07111d]/12 to-[#07111d]/8" />

          <div className="relative z-10 max-w-2xl p-5 sm:p-8 lg:p-10 xl:p-12">
            <div key={activeSlide} className="motion-safe:animate-fade-up">
              <p className="inline-flex rounded-full border border-white/15 bg-ink/45 px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.2em] text-champagne shadow-[0_8px_24px_-16px_rgba(104,216,230,0.8)] backdrop-blur-md sm:text-[9px]">
                {slide.eyebrow}
              </p>
              <h1
                id="hero-title"
                className="mt-4 font-display text-[2.45rem] font-medium leading-[0.94] tracking-[-0.045em] text-cream sm:text-6xl lg:text-[4.3rem] xl:text-[4.8rem]"
              >
                {slide.title}
                <br />
                <span className="gold-text italic">{slide.accent}</span>
              </h1>
              <p className="mt-4 max-w-lg text-[13px] leading-6 text-white/75 sm:text-[15px] sm:leading-7">
                {slide.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Link href={slide.primaryHref} className="btn btn-gold">
                  {slide.primaryLabel}
                  <ArrowRightIcon className="size-4" />
                </Link>
                <Link href={slide.secondaryHref} className="btn btn-outline">
                  {slide.secondaryLabel}
                </Link>
              </div>

            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2" aria-label="Choose a campaign">
                {slides.map((item, index) => (
                  <button
                    key={item.eyebrow}
                    type="button"
                    aria-label={`Show campaign ${index + 1}: ${item.eyebrow}`}
                    aria-pressed={index === activeSlide}
                    onClick={() => showSlide(index)}
                    className={`h-1.5 rounded-full transition-all motion-reduce:transition-none ${
                      index === activeSlide ? "w-8 bg-champagne" : "w-1.5 bg-cream/55 hover:bg-cream"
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
                  className="grid size-9 place-items-center rounded-full border border-white/25 bg-ink/25 text-cream transition hover:border-gold hover:bg-gold/10 hover:text-champagne motion-reduce:transition-none"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next campaign"
                  onClick={() => showSlide(activeSlide + 1)}
                  className="grid size-9 place-items-center rounded-full border border-white/25 bg-ink/25 text-cream transition hover:border-gold hover:bg-gold/10 hover:text-champagne motion-reduce:transition-none"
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
