"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CaretDown,
  CaretUp,
  Check,
  Clock,
  List,
  MagnifyingGlassPlus,
  MapPin,
  NavigationArrow,
  Newspaper,
  PenNib,
  Phone,
  Printer,
  Sparkle,
  Stack,
  Star,
  Sun,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import { BrandMark } from "@/components/BrandMark";
import { EnquiryContext, EnquiryModal } from "@/components/EnquiryModal";
import { ReviewsSection } from "@/components/ReviewsSection";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";
import {
  GALLERY_ITEMS,
  GalleryItem,
  HERO_CAPABILITIES,
  LATEST_POSTS,
  PostUpdate,
  PRODUCTS,
  ProductItem,
  SERVICES,
  ServiceItem,
} from "@/data/catalog";
import { BUSINESS_CONFIG } from "@/lib/config";
import type { ReviewsPayload } from "@/lib/google-reviews";
import { buildQuickTopicWhatsAppUrl } from "@/lib/whatsapp";

function ServiceIcon({ name }: { name: ServiceItem["iconName"] }) {
  const props = { size: 22, weight: "duotone" as const, className: "text-[#244a40]" };
  switch (name) {
    case "printer":
      return <Printer {...props} />;
    case "pen-nib":
      return <PenNib {...props} />;
    case "layers":
      return <Stack {...props} />;
    case "newspaper":
      return <Newspaper {...props} />;
    case "sparkle":
      return <Sparkle {...props} />;
    case "sun":
      return <Sun {...props} />;
  }
}

export function StorefrontClient({
  initialReviews,
}: {
  initialReviews: ReviewsPayload;
}) {
  const shouldReduceMotion = useReducedMotion();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showAllCapabilities, setShowAllCapabilities] = useState(false);
  const [showAllServices, setShowAllServices] = useState(false);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [galleryCategory, setGalleryCategory] = useState<string>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activePost, setActivePost] = useState<PostUpdate | null>(null);
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryContext, setEnquiryContext] = useState<EnquiryContext>({
    itemType: "general",
    itemName: "General Printing Enquiry",
  });

  function openEnquiry(
    itemType: EnquiryContext["itemType"],
    itemName: string
  ) {
    setEnquiryContext({ itemType, itemName });
    setEnquiryOpen(true);
  }

  const displayedCapabilities = showAllCapabilities
    ? HERO_CAPABILITIES
    : HERO_CAPABILITIES.slice(0, 8);

  const displayedServices = showAllServices
    ? SERVICES
    : SERVICES.filter((s) => s.featured);

  const displayedProducts = showAllProducts
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.featured);

  const filteredGallery: GalleryItem[] =
    galleryCategory === "All"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((g) => g.category === galleryCategory);

  const activeLightboxItem =
    lightboxIndex !== null ? filteredGallery[lightboxIndex] || null : null;

  return (
    <div className="min-h-screen bg-white text-[#161d1b]">
      {/* 1. Top Utility Bar */}
      <div className="bg-[#1d2624] text-[#d5e2dc]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <a
            href={BUSINESS_CONFIG.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition hover:text-white"
          >
            <MapPin size={14} weight="fill" className="text-[#cde0d8]" />
            <span>{BUSINESS_CONFIG.shortLocality}</span>
          </a>

          <div className="flex flex-wrap items-center gap-4">
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <Clock size={14} weight="bold" className="text-[#cde0d8]" />
              <span>{BUSINESS_CONFIG.hoursLabel}</span>
            </span>
            <a
              href={`tel:${BUSINESS_CONFIG.phoneDisplay.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 font-medium text-white transition hover:text-[#cde0d8]"
            >
              <Phone size={14} weight="fill" />
              <span>{BUSINESS_CONFIG.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Sticky Main Header */}
      <header className="sticky top-0 z-30 border-b border-[#e2e8e4] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-2.5">
            <BrandMark size={38} />
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-[#161d1b] sm:text-base">
                {BUSINESS_CONFIG.name}
              </span>
              <span className="hidden text-[11px] font-medium text-[#6c7a76] sm:block">
                Ahilyanagar / Ahmednagar
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#4c5955] md:flex">
            <a href="#top" className="transition hover:text-[#161d1b]">
              Home
            </a>
            <a href="#services" className="transition hover:text-[#161d1b]">
              Services
            </a>
            <a href="#products" className="transition hover:text-[#161d1b]">
              Products
            </a>
            <a href="#gallery" className="transition hover:text-[#161d1b]">
              Gallery
            </a>
            <a href="#reviews" className="transition hover:text-[#161d1b]">
              Reviews
            </a>
            <a href="#contact" className="transition hover:text-[#161d1b]">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={buildQuickTopicWhatsAppUrl("General Print & Signage Quote")}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Chitraved Flex Printing"
              className="hidden h-10 items-center gap-1.5 rounded-xl border border-[#1fa855]/30 bg-[#eef9f2] px-3 text-xs font-semibold text-[#157a3d] transition hover:bg-[#dff4e7] lg:inline-flex"
            >
              <WhatsappLogo size={17} weight="fill" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => openEnquiry("general", "General Printing Enquiry")}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1d2624] px-4 text-sm font-semibold text-white transition hover:bg-[#244a40] active:scale-[0.98]"
            >
              <span>Contact us</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e2e8e4] text-[#161d1b] md:hidden"
            >
              {mobileNavOpen ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-[#e2e8e4] bg-white md:hidden"
            >
              <div className="flex flex-col space-y-1 px-4 py-4 text-sm font-medium text-[#161d1b]">
                {[
                  { label: "Home", href: "#top" },
                  { label: "Services", href: "#services" },
                  { label: "Products", href: "#products" },
                  { label: "Photo Gallery", href: "#gallery" },
                  { label: "Google Reviews", href: "#reviews" },
                  { label: "Posts & Updates", href: "#updates" },
                  { label: "Contact & Directions", href: "#contact" },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="rounded-xl px-3 py-2.5 transition hover:bg-[#f3f6f4]"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main id="top">
        {/* 3. Hero Section */}
        <section className="bg-studio-grid border-b border-[#e2e8e4] py-12 sm:py-16 lg:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            {/* Left Copy & Capabilities */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6"
            >
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244a40]">
                Printing Shop · Ahilyanagar / Ahmednagar
              </p>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#161d1b] sm:text-5xl sm:leading-[1.08]">
                Chitraved Flex Printing - Printing Shop
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4c5955]">
                Complete commercial flex, eco-solvent vinyl, UV flatbed, offset, and LED acrylic signboard manufacturing under one roof near Patwardhan Chowk, Chitale Road.
              </p>

              {/* Clean Scannable Capabilities Grid */}
              <div className="mt-6 rounded-2xl border border-[#dce4df] bg-white/85 p-4 shadow-xs backdrop-blur-xs sm:p-5">
                <div className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                  {displayedCapabilities.map((cap) => (
                    <div
                      key={cap}
                      className="flex items-start gap-2 text-[13px] font-medium text-[#2c3734]"
                    >
                      <Check
                        size={15}
                        weight="bold"
                        className="mt-0.5 shrink-0 text-[#244a40]"
                      />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllCapabilities((prev) => !prev)}
                  className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[#244a40] hover:underline"
                >
                  {showAllCapabilities ? (
                    <>
                      Show fewer capabilities <CaretUp size={13} weight="bold" />
                    </>
                  ) : (
                    <>
                      Show all {HERO_CAPABILITIES.length} printing services{" "}
                      <CaretDown size={13} weight="bold" />
                    </>
                  )}
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openEnquiry("general", "General Printing Enquiry")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1d2624] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244a40] active:scale-[0.98]"
                >
                  <span>Contact us</span>
                  <ArrowRight size={16} weight="bold" />
                </button>

                <a
                  href={buildQuickTopicWhatsAppUrl("Flex & Signage Rate Enquiry")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#1fa855] bg-white px-5 py-3.5 text-sm font-semibold text-[#157a3d] transition hover:bg-[#eef9f2] active:scale-[0.98]"
                >
                  <WhatsappLogo size={18} weight="fill" />
                  <span>WhatsApp Quote</span>
                </a>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-medium text-[#4c5955]">
                <span className="inline-flex items-center gap-0.5 text-[#f59e0b]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} weight="fill" />
                  ))}
                </span>
                <span className="font-bold text-[#161d1b]">
                  {initialReviews.rating.toFixed(1)}
                </span>
                <span>
                  · Rated {initialReviews.rating.toFixed(1)}/5.0 across {initialReviews.totalReviews}+ Google reviews
                </span>
              </div>
            </motion.div>

            {/* Right Studio Visual + Overlapping Business Info Card + Floating Prompt Card */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="relative lg:col-span-6"
            >
              {/* Studio Banner Backdrop */}
              <div className="relative overflow-hidden rounded-2xl border border-[#d6e1db] bg-white shadow-sm">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src="/images/hero-studio.jpg"
                    alt="Chitraved Flex Printing wide-format print and LED signage studio in Ahilyanagar"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Elevated Business Info Card (matching reference screenshot) */}
              <div className="relative z-10 mx-2 -mt-12 rounded-2xl border border-[#dbe4df] bg-white p-5 shadow-xl sm:mx-5 sm:p-6">
                <div className="flex items-start justify-between gap-3 border-b border-[#edf2ef] pb-3.5">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6c7a76]">
                      Ahilyanagar / Ahmednagar
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-[#161d1b]">
                      {BUSINESS_CONFIG.name}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#eef7f3] px-2.5 py-1 text-[11px] font-semibold text-[#244a40]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1fa855]" />
                    Open Mon-Sat
                  </span>
                </div>

                <div className="mt-3.5 space-y-3 text-xs leading-relaxed text-[#4c5955]">
                  <div>
                    <p className="font-semibold text-[#161d1b]">Core Specialties</p>
                    <p className="mt-0.5">
                      Star Flex, Vinyl & One-Way Vision, Backlit LED Boards, 3D Acrylic Letters, Offset & Custom Mementos.
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold text-[#161d1b]">Located in</p>
                    <p className="mt-0.5">{BUSINESS_CONFIG.fullAddress}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2ef] pt-3.5">
                  <div className="flex items-center gap-2 text-xs text-[#4c5955]">
                    <Clock size={15} weight="bold" className="text-[#244a40]" />
                    <span>{BUSINESS_CONFIG.hoursLabel}</span>
                  </div>

                  <a
                    href={BUSINESS_CONFIG.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#161d1b] underline decoration-[#244a40]/40 underline-offset-4 transition hover:text-[#244a40]"
                  >
                    <NavigationArrow size={14} weight="fill" />
                    Directions
                  </a>
                </div>
              </div>

              {/* Signature Overlapping Prompt Card from Screenshot */}
              <div className="relative z-20 mt-4 ml-auto flex max-w-md flex-col justify-between gap-3 rounded-2xl border border-[#dbe4df] bg-white p-4 shadow-lg sm:-mt-5 sm:mr-2 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold text-[#161d1b]">
                    Looking for the right Printing Shop?
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#4c5955]">
                    Ask us about custom sizes, urgent prints, or shop board fitting.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openEnquiry("general", "Custom Print Requirement")}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#1d2624] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#244a40] active:scale-[0.98]"
                >
                  <span>Contact us</span>
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 4. Services Section */}
        <section id="services" className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#161d1b] sm:text-3xl">
                Services From The Best Printing Shop in Ahilyanagar / Ahmednagar
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4c5955]">
                Precision printing, graphic design, and durable signage fabrication tailored for local shops, clinics, institutions, and events.
              </p>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {displayedServices.map((service, index) => (
                <motion.article
                  key={service.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.3, delay: (index % 3) * 0.05 }}
                  className="group flex flex-col justify-between rounded-2xl border border-[#e2e8e4] bg-white p-6 transition hover:border-[#bfd0c7] hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#f3f6f4] transition group-hover:bg-[#e5efe9]">
                        <ServiceIcon name={service.iconName} />
                      </span>
                      <span className="rounded-full bg-[#f3f6f4] px-2.5 py-1 text-[11px] font-semibold text-[#4c5955]">
                        {service.turnaround}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-[#161d1b]">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4c5955]">
                      {service.description}
                    </p>
                    <p className="mt-3 text-xs font-medium text-[#6c7a76]">
                      Media: {service.materialNote}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5 border-t border-[#eff3f0] pt-4">
                    <button
                      type="button"
                      onClick={() => openEnquiry("service", service.title)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce4df] bg-white px-4 py-2 text-xs font-semibold text-[#161d1b] transition hover:border-[#1d2624] hover:bg-[#1d2624] hover:text-white active:scale-[0.98]"
                    >
                      <span>Enquire</span>
                    </button>
                    <a
                      href={buildQuickTopicWhatsAppUrl(service.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#157a3d] transition hover:bg-[#eef9f2]"
                    >
                      <WhatsappLogo size={16} weight="fill" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </motion.article>
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllServices((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#dce4df] bg-white px-5 py-2.5 text-sm font-semibold text-[#1e5bb8] transition hover:border-[#b7c7be] hover:bg-[#f7faf8]"
              >
                <span>
                  {showAllServices
                    ? "Show featured services"
                    : `View all Services (${SERVICES.length})`}
                </span>
                {showAllServices ? (
                  <CaretUp size={15} weight="bold" />
                ) : (
                  <CaretDown size={15} weight="bold" />
                )}
              </button>
            </div>
          </div>
        </section>

        {/* 5. Products Section */}
        <section id="products" className="border-t border-[#e8eeea] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#161d1b] sm:text-3xl">
                Products from Chitraved Flex Printing in Ahilyanagar / Ahmednagar
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4c5955]">
                Explore ready-to-customize signage, display standees, glass films, name plates, and corporate awards built in our studio.
              </p>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {displayedProducts.map((product, index) => (
                <motion.article
                  key={product.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.3, delay: (index % 3) * 0.05 }}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e2e8e4] bg-white p-4 transition hover:border-[#bfd0c7] hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-3">
                      <h3 className="text-base font-bold text-[#161d1b]">
                        {product.title}
                      </h3>
                      <span className="rounded-full bg-[#f3f6f4] px-2.5 py-0.5 text-[11px] font-medium text-[#4c5955]">
                        {product.category}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f3f6f4]"
                      aria-label={`Inspect ${product.title}`}
                    >
                      <Image
                        src={product.image}
                        alt={product.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    </button>

                    <p className="mt-3 text-xs font-semibold text-[#244a40]">
                      {product.subtitle}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4c5955]">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#eff3f0] pt-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEnquiry("product", product.title)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce4df] bg-white px-4 py-2 text-xs font-semibold text-[#161d1b] transition hover:border-[#1d2624] hover:bg-[#1d2624] hover:text-white active:scale-[0.98]"
                      >
                        <span>Enquire</span>
                      </button>
                      <a
                        href={buildQuickTopicWhatsAppUrl(product.title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#157a3d] transition hover:bg-[#eef9f2]"
                      >
                        <WhatsappLogo size={15} weight="fill" />
                        <span>Quote</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      className="text-xs font-semibold text-[#4c5955] hover:text-[#161d1b]"
                    >
                      Specs
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllProducts((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#dce4df] bg-white px-5 py-2.5 text-sm font-semibold text-[#1e5bb8] transition hover:border-[#b7c7be] hover:bg-[#f7faf8]"
              >
                <span>
                  {showAllProducts
                    ? "Show featured products"
                    : `View all products (${PRODUCTS.length})`}
                </span>
                {showAllProducts ? (
                  <CaretUp size={15} weight="bold" />
                ) : (
                  <CaretDown size={15} weight="bold" />
                )}
              </button>
            </div>
          </div>
        </section>

        {/* 6. Our Photo Gallery Section */}
        <section id="gallery" className="border-t border-[#e8eeea] bg-[#f3f6f4] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#161d1b] sm:text-3xl">
                  Our photo gallery
                </h2>
                <p className="mt-1.5 text-sm text-[#4c5955]">
                  Recent flex prints, illuminated LED installations, frosted glass work, and custom awards.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {["All", "Signage & LED", "Print Studio", "Branding & Gifts"].map(
                  (category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        setGalleryCategory(category);
                        setLightboxIndex(null);
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        galleryCategory === category
                          ? "bg-[#1d2624] text-white"
                          : "border border-[#d8e1dc] bg-white text-[#4c5955] hover:border-[#1d2624]/40"
                      }`}
                    >
                      {category}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {filteredGallery.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-[#dce4df] bg-white text-left shadow-xs transition hover:shadow-md"
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#161d1b]/80 via-[#161d1b]/15 to-transparent p-3.5 opacity-0 transition duration-200 group-hover:opacity-100">
                    <span className="inline-flex w-fit items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#161d1b]">
                      <MagnifyingGlassPlus size={12} weight="bold" />
                      Preview
                    </span>
                    <p className="mt-1.5 text-xs font-bold text-white">{item.title}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#d6e0da] bg-white px-5 py-2.5 text-sm font-semibold text-[#1e5bb8] transition hover:bg-[#f9fbfa]"
              >
                <span>View all photos ({filteredGallery.length})</span>
              </button>
            </div>
          </div>
        </section>

        {/* 7. Google Reviews Section (Synced via Backend API) */}
        <ReviewsSection initialData={initialReviews} />

        {/* 8. Latest Posts & Updates Section */}
        <section id="updates" className="border-t border-[#e8eeea] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4c5955]">
                From the business
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#161d1b] sm:text-3xl">
                Latest Posts &amp; Updates
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {LATEST_POSTS.map((post, index) => (
                <motion.article
                  key={post.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.3, delay: index * 0.06 }}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e2e8e4] bg-white transition hover:border-[#bfd0c7] hover:shadow-md"
                >
                  <div>
                    <div className="p-5 pb-4">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#244a40]">
                        {post.tag} · {post.date}
                      </p>
                      <h3 className="mt-1.5 text-base font-bold leading-snug text-[#161d1b]">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#4c5955]">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f3f6f4]">
                      <Image
                        src={post.image}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#eff3f0] px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => setActivePost(post)}
                      className="text-xs font-bold text-[#161d1b] hover:text-[#244a40] hover:underline"
                    >
                      Read more
                    </button>
                    <button
                      type="button"
                      onClick={() => openEnquiry("post", post.title)}
                      className="text-xs font-semibold text-[#244a40] hover:underline"
                    >
                      Enquire
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setActivePost(LATEST_POSTS[0])}
                className="inline-flex items-center gap-2 rounded-xl border border-[#dce4df] bg-white px-5 py-2.5 text-sm font-semibold text-[#1e5bb8] transition hover:bg-[#f7faf8]"
              >
                View all posts
              </button>
            </div>
          </div>
        </section>

        {/* 9. Pre-Footer Dark CTA Banner */}
        <section className="bg-white pb-16 sm:pb-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#1d2624] px-6 py-9 text-white shadow-lg sm:flex-row sm:items-center sm:px-10 sm:py-11">
              <div className="max-w-xl">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#cde0d8]">
                  Printing Shop
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Your next step starts here.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#c9d6d0]">
                  Tell us about your flex banner, LED board, or custom printing requirement and get a clear quote with fast turnaround.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openEnquiry("general", "Project Consultation & Quote")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#cde0d8] px-5 py-3 text-sm font-bold text-[#161d1b] transition hover:bg-[#dcebe4] active:scale-[0.98]"
                >
                  <span>Contact us</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Dark Footer */}
      <footer id="contact" className="bg-footer-contours text-[#d5e2dc]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Brand Column */}
            <div className="md:col-span-4">
              <div className="flex items-center gap-3">
                <BrandMark size={40} inverted />
                <span className="text-base font-bold text-white">
                  {BUSINESS_CONFIG.name}
                </span>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-[#b9c9c2]">
                We specialize in high-resolution digital flex printing, eco-solvent vinyl, LED backlit signage, 3D acrylic letters, frosted glass film, offset stationery, and corporate mementos in Ahilyanagar / Ahmednagar.
              </p>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3">
              <h3 className="text-sm font-bold text-white">Quick Links</h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#b9c9c2]">
                <li>
                  <a href="#top" className="transition hover:text-white">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#services" className="transition hover:text-white">
                    Products &amp; Services
                  </a>
                </li>
                <li>
                  <a href="#gallery" className="transition hover:text-white">
                    Photo Gallery
                  </a>
                </li>
                <li>
                  <a href="#reviews" className="transition hover:text-white">
                    Google Reviews
                  </a>
                </li>
                <li>
                  <a href="#updates" className="transition hover:text-white">
                    Latest Updates
                  </a>
                </li>
                <li>
                  <Link href="/admin" className="text-[#cde0d8] transition hover:text-white">
                    Staff Enquiries &amp; Sync Portal
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Card */}
            <div className="md:col-span-5">
              <h3 className="text-sm font-bold text-white">Contact us</h3>
              <div className="mt-4 rounded-2xl border border-white/12 bg-white/5 p-5">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#cde0d8]">
                    <MapPin size={17} weight="fill" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">
                      {BUSINESS_CONFIG.name}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#c4d3cc]">
                      {BUSINESS_CONFIG.fullAddress}
                    </p>
                    <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-white">
                      <Phone size={14} weight="fill" className="text-[#cde0d8]" />
                      <a
                        href={`tel:${BUSINESS_CONFIG.phoneDisplay.replace(/\s+/g, "")}`}
                        className="hover:underline"
                      >
                        {BUSINESS_CONFIG.phoneDisplay}
                      </a>
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <a
                        href={BUSINESS_CONFIG.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#161d1b] transition hover:bg-[#e8f0ec]"
                      >
                        <NavigationArrow size={14} weight="fill" />
                        Get Directions
                      </a>
                      <a
                        href={buildQuickTopicWhatsAppUrl("Visit / Directions Enquiry")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-2 text-xs font-semibold text-[#cde0d8] transition hover:bg-white/10"
                      >
                        <WhatsappLogo size={15} weight="fill" />
                        WhatsApp
                      </a>
                      <span className="text-[11px] font-semibold text-[#8fd9a8]">
                        Open Mon-Sat
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#9cb0a8] sm:flex-row">
            <p>
              Copyright &copy; {new Date().getFullYear()} {BUSINESS_CONFIG.name}. All rights reserved.
            </p>
            <p>Patwardhan Chowk, Chitale Road, Ahilyanagar (Ahmednagar) - 414001</p>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal for Gallery */}
      <AnimatePresence>
        {activeLightboxItem && lightboxIndex !== null && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIndex(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo preview"
                className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black"
              >
                <X size={18} weight="bold" />
              </button>

              <div className="relative aspect-[16/10] w-full bg-[#161d1b]">
                <Image
                  src={activeLightboxItem.image}
                  alt={activeLightboxItem.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 768px"
                  className="object-contain"
                />
              </div>

              <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#244a40]">
                    {activeLightboxItem.category}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-[#161d1b]">
                    {activeLightboxItem.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#4c5955]">
                    {activeLightboxItem.caption}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredGallery.length) %
                          filteredGallery.length
                      )
                    }
                    aria-label="Previous photo"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#dce4df] hover:bg-[#f3f6f4]"
                  >
                    <ArrowLeft size={16} weight="bold" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredGallery.length)
                    }
                    aria-label="Next photo"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#dce4df] hover:bg-[#f3f6f4]"
                  >
                    <ArrowRight size={16} weight="bold" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const title = activeLightboxItem.title;
                      setLightboxIndex(null);
                      openEnquiry("product", title);
                    }}
                    className="rounded-xl bg-[#1d2624] px-4 py-2 text-xs font-semibold text-white hover:bg-[#244a40]"
                  >
                    Enquire Similar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Product Specification Modal */}
      <AnimatePresence>
        {activeProduct && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={() => setActiveProduct(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#e2e8e4] bg-white shadow-2xl"
            >
              <div className="relative aspect-[4/3] w-full bg-[#f3f6f4]">
                <Image
                  src={activeProduct.image}
                  alt={activeProduct.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 512px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActiveProduct(null)}
                  aria-label="Close product specs"
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>
              <div className="p-6">
                <span className="rounded-full bg-[#f3f6f4] px-2.5 py-1 text-[11px] font-semibold text-[#244a40]">
                  {activeProduct.category}
                </span>
                <h3 className="mt-2.5 text-xl font-bold text-[#161d1b]">
                  {activeProduct.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4c5955]">
                  {activeProduct.description}
                </p>
                <ul className="mt-4 space-y-1.5">
                  {activeProduct.specs.map((spec) => (
                    <li
                      key={spec}
                      className="flex items-center gap-2 text-xs font-medium text-[#161d1b]"
                    >
                      <Check size={14} weight="bold" className="text-[#244a40]" />
                      {spec}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const name = activeProduct.title;
                      setActiveProduct(null);
                      openEnquiry("product", name);
                    }}
                    className="flex-1 rounded-xl bg-[#1d2624] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#244a40]"
                  >
                    Enquire Now
                  </button>
                  <a
                    href={buildQuickTopicWhatsAppUrl(activeProduct.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1fa855] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#198f48]"
                  >
                    <WhatsappLogo size={16} weight="fill" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Post Details Modal */}
      <AnimatePresence>
        {activePost && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={() => setActivePost(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#e2e8e4] bg-white shadow-2xl"
            >
              <div className="relative aspect-[16/9] w-full bg-[#f3f6f4]">
                <Image
                  src={activePost.image}
                  alt={activePost.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 576px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  aria-label="Close post details"
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>
              <div className="p-6">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#244a40]">
                  {activePost.tag} · {activePost.date}
                </p>
                <h3 className="mt-1.5 text-xl font-bold text-[#161d1b]">
                  {activePost.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4c5955]">
                  {activePost.fullText}
                </p>
                <ul className="mt-4 space-y-1.5 rounded-xl bg-[#f3f6f4] p-4">
                  {activePost.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs font-medium text-[#161d1b]"
                    >
                      <Check size={14} weight="bold" className="mt-0.5 shrink-0 text-[#244a40]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const name = activePost.title;
                      setActivePost(null);
                      openEnquiry("post", name);
                    }}
                    className="flex-1 rounded-xl bg-[#1d2624] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#244a40]"
                  >
                    Request Quote
                  </button>
                  <a
                    href={buildQuickTopicWhatsAppUrl(activePost.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1fa855] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#198f48]"
                  >
                    <WhatsappLogo size={16} weight="fill" />
                    Chat on WhatsApp
                    <ArrowUpRight size={14} weight="bold" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Enquiry Modal + Floating WhatsApp Widget */}
      <EnquiryModal
        open={enquiryOpen}
        context={enquiryContext}
        onClose={() => setEnquiryOpen(false)}
      />
      <WhatsAppWidget
        onOpenEnquiry={() => openEnquiry("general", "General Printing Enquiry")}
      />
    </div>
  );
}
