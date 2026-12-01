export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  turnaround: string;
  materialNote: string;
  iconName:
    | "printer"
    | "pen-nib"
    | "layers"
    | "newspaper"
    | "sparkle"
    | "sun";
  featured?: boolean;
}

export interface ProductItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  specs: string[];
  image: string;
  category: string;
  featured?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: "Signage & LED" | "Print Studio" | "Branding & Gifts";
  image: string;
  caption: string;
}

export interface PostUpdate {
  id: string;
  tag: string;
  date: string;
  title: string;
  excerpt: string;
  fullText: string;
  highlights: string[];
  image: string;
}

export const HERO_CAPABILITIES: string[] = [
  "All Types of Flex & Star Flex",
  "Vinyl & One-Way Vision Printing",
  "LED Glow Sign & Backlight Boards",
  "3D Acrylic & Steel Channel Letters",
  "UV Flatbed & Eco-Solvent Printing",
  "Offset Brochures, Flyers & Cards",
  "Roll-Up Standees & Event Backdrops",
  "Frosted Glass Film & Wall Branding",
  "ACP Elevation & Shop Fascia Work",
  "Laser Cutting & Custom Mementos",
  "Visiting Cards, Bill Books & Letterheads",
  "Wedding Cards & Invitation Suites",
  "Video Editing & Motion Promo Reels",
  "Hoarding Design & Site Installation",
];

export const SERVICES: ServiceItem[] = [
  {
    id: "digital-printing",
    title: "Digital Printing",
    description:
      "High-DPI indoor and outdoor digital prints for posters, flyers, retail displays, and short-run marketing collateral.",
    turnaround: "Same Day - 24 hrs",
    materialNote: "Gloss, Matte, Art Card & Synthetic",
    iconName: "printer",
    featured: true,
  },
  {
    id: "graphic-design",
    title: "Graphic Design",
    description:
      "Custom print-ready layouts for hoardings, shop boards, packaging, social promos, and festival greetings.",
    turnaround: "2 - 6 hrs Proofing",
    materialNote: "CorelDraw, Illustrator & Print-Ready CMYK",
    iconName: "pen-nib",
    featured: true,
  },
  {
    id: "all-type-flex-printing",
    title: "All Type Flex Printing",
    description:
      "Normal flex, Star Flex, Blackback, and backlit media for banners, hoardings, mandaps, and political or commercial campaigns.",
    turnaround: "Same Day Dispatch",
    materialNote: "260 GSM to 440 GSM Heavy Duty",
    iconName: "layers",
    featured: true,
  },
  {
    id: "offset-printing",
    title: "Offset Printing",
    description:
      "Cost-effective bulk commercial printing for pamphlets, brochures, bill books, letterheads, and multi-page catalogs.",
    turnaround: "2 - 4 Days",
    materialNote: "70 GSM Maplitho to 350 GSM Art Card",
    iconName: "newspaper",
    featured: true,
  },
  {
    id: "acrylic-boards",
    title: "Acrylic Boards",
    description:
      "Precision laser-cut acrylic signboards, 3D embossed LED letters, reception logos, and illuminated shopfront fascia.",
    turnaround: "2 - 3 Days",
    materialNote: "Cast Acrylic 3mm-10mm + Samsung LEDs",
    iconName: "sparkle",
    featured: true,
  },
  {
    id: "uv-printing",
    title: "UV Printing",
    description:
      "Scratch-resistant, fade-proof direct UV flatbed printing on sunboard, ACP, wood, glass, metal, and acrylic sheets.",
    turnaround: "24 - 48 hrs",
    materialNote: "Weatherproof Cured UV Ink",
    iconName: "sun",
    featured: true,
  },
  {
    id: "led-installation",
    title: "LED Signboard & Installation",
    description:
      "End-to-end fabrication of MS frame backlit boxes, ACP cladding, and safe on-site mounting across Ahilyanagar.",
    turnaround: "3 - 5 Days",
    materialNote: "MS Frame, ACP Sheet & IP65 LEDs",
    iconName: "sparkle",
    featured: false,
  },
  {
    id: "eco-solvent-vinyl",
    title: "Eco-Solvent Vinyl & Lamination",
    description:
      "Photographic-grade adhesive vinyl mounted on foam/sunboard with matte or gloss cold lamination for long indoor life.",
    turnaround: "24 hrs",
    materialNote: "Bubble-free Air-Release Vinyl",
    iconName: "layers",
    featured: false,
  },
  {
    id: "corporate-gifting",
    title: "Mementos, Mug & T-Shirt Print",
    description:
      "Personalized awards, crystal mementos, sublimation mugs, ID cards, and event merchandise for schools and businesses.",
    turnaround: "1 - 3 Days",
    materialNote: "Crystal, Acrylic, Ceramic & Cotton",
    iconName: "printer",
    featured: false,
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    id: "banner-standees",
    title: "Banner / Standees",
    subtitle: "Roll-Up & X-Frame Displays",
    description:
      "Portable 6x3 ft aluminum roll-up standees and heavy-base display banners built for exhibitions, showrooms, and clinics.",
    specs: ["6x3 ft / 6x2.5 ft sizes", "Star Flex or Non-Tearable PP", "Padded carry bag included"],
    image: "/images/product-standee.jpg",
    category: "Event Displays",
    featured: true,
  },
  {
    id: "frosted-glass-film",
    title: "Frosted Glass Film Cutting",
    subtitle: "Architectural Privacy & Logos",
    description:
      "Plotter-cut sandblast frosted vinyl films with custom stripes, patterns, and company logos for office cabins and glass doors.",
    specs: ["Precision CNC plotter cutting", "Clean bubble-free installation", "Custom opacity & branding"],
    image: "/images/product-frosted-glass.jpg",
    category: "Office Branding",
    featured: true,
  },
  {
    id: "vinyl-print",
    title: "Vinyl Print",
    subtitle: "High-Gloss & Matte Decals",
    description:
      "Rich self-adhesive vinyl graphics for wall murals, vehicle branding, sunboard mounting, and retail glass promotion.",
    specs: ["1440 DPI Eco-Solvent clarity", "Optional Matte / Gloss lamination", "Waterproof & UV stable"],
    image: "/images/product-vinyl.jpg",
    category: "Wall & Retail",
    featured: true,
  },
  {
    id: "backlight-board",
    title: "Backlight Board",
    subtitle: "LED Glow Sign & 3D Fascia",
    description:
      "High-brightness backlit flex boxes and 3D LED acrylic channel letter boards engineered for maximum night visibility.",
    specs: ["Waterproof IP65 LED modules", "Heavy gauge MS / Aluminum frame", "On-site Ahilyanagar fitting"],
    image: "/images/product-backlight.jpg",
    category: "Outdoor Signage",
    featured: true,
  },
  {
    id: "steel-name-number",
    title: "Steel Name Number",
    subtitle: "SS 304, Brass & Acrylic Plaques",
    description:
      "Laser-cut brushed stainless steel, titanium gold, and acrylic house or office name plates mounted with solid brass standoffs.",
    specs: ["Rust-proof SS 304 grade", "Custom Marathi & English fonts", "Concealed or standoff mount"],
    image: "/images/product-steel-name.jpg",
    category: "Architectural Signs",
    featured: true,
  },
  {
    id: "memento",
    title: "Memento",
    subtitle: "Crystal, Acrylic & Wooden Trophies",
    description:
      "Bespoke engraved recognition awards, school shields, and corporate mementos with crisp UV-printed or laser-etched crests.",
    specs: ["Crystal, Acrylic & Walnut options", "Bulk event pricing available", "Individual name personalization"],
    image: "/images/product-memento.jpg",
    category: "Awards & Gifting",
    featured: true,
  },
  {
    id: "visiting-cards-brochures",
    title: "Visiting Cards & Brochures",
    subtitle: "Velvet, Metallic & Spot UV",
    description:
      "Sharp offset and UV-coated business cards, tri-fold brochures, and custom stationery packs for local businesses.",
    specs: ["350-400 GSM thick stock", "Matte / Velvet / Gold Foil", "Minimum 100-1000 qty packs"],
    image: "/images/gallery-offset-uv.jpg",
    category: "Commercial Print",
    featured: false,
  },
  {
    id: "studio-flex-hoardings",
    title: "Large-Format Star Flex Hoardings",
    subtitle: "Outdoor Campaigns & Storefronts",
    description:
      "Weather-resistant wide-format Star Flex banners with reinforced eyelets and hot-weld seams for outdoor billboards.",
    specs: ["Up to 10 ft seamless width", "Tear-resistant Star Flex media", "Fast turnaround in Ahilyanagar"],
    image: "/images/hero-studio.jpg",
    category: "Outdoor Signage",
    featured: false,
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "gal-1",
    title: "Wide-Format Print Production Floor",
    category: "Print Studio",
    image: "/images/hero-studio.jpg",
    caption: "Large-format digital printing and finished 3D acrylic signage inside our Chitale Road workshop.",
  },
  {
    id: "gal-2",
    title: "Illuminated 3D LED Storefront Board",
    category: "Signage & LED",
    image: "/images/product-backlight.jpg",
    caption: "ACP fascia with cool-white front-lit and warm halo LED acrylic channel letters.",
  },
  {
    id: "gal-3",
    title: "Roll-Up & X-Banner Event Standees",
    category: "Branding & Gifts",
    image: "/images/product-standee.jpg",
    caption: "Portable brushed aluminum roll-up standee and promotional exhibition banner display.",
  },
  {
    id: "gal-4",
    title: "Plotter-Cut Frosted Glass Partition",
    category: "Signage & LED",
    image: "/images/product-frosted-glass.jpg",
    caption: "Precision horizontal frosted vinyl privacy bands installed on corporate glass partitions.",
  },
  {
    id: "gal-5",
    title: "High-Gloss Vinyl Wall Wrap",
    category: "Print Studio",
    image: "/images/product-vinyl.jpg",
    caption: "Smooth bubble-free eco-solvent vinyl decal application for modern showroom interiors.",
  },
  {
    id: "gal-6",
    title: "Brushed Steel & Brass Name Plaque",
    category: "Signage & LED",
    image: "/images/product-steel-name.jpg",
    caption: "Laser-cut brushed stainless steel plaque with gold brass 3D lettering and standoffs.",
  },
  {
    id: "gal-7",
    title: "Crystal & Walnut Corporate Mementos",
    category: "Branding & Gifts",
    image: "/images/product-memento.jpg",
    caption: "Custom engraved optical crystal, clear acrylic, and walnut recognition awards.",
  },
  {
    id: "gal-8",
    title: "UV Flatbed & Metallic Offset Prints",
    category: "Print Studio",
    image: "/images/gallery-offset-uv.jpg",
    caption: "Precision UV and offset runs for brochures, packaging sleeves, and metallic foil cards.",
  },
];

export const LATEST_POSTS: PostUpdate[] = [
  {
    id: "post-video-editing",
    tag: "DIGITAL MEDIA",
    date: "Updated Nov 2026",
    title: "Video Editing",
    excerpt:
      "We do all types of video editing, promotional reels, motion invitation cards, and digital LED screen graphics.",
    fullText:
      "Along with physical flex and signboard printing, Chitraved Flex Printing creates high-impact promotional reels, shop launch teasers, digital wedding video invites, and animated visuals tailored for outdoor LED video walls and WhatsApp marketing.",
    highlights: [
      "Business promo reels & festive status creatives",
      "Digital invitation videos (Marathi & English)",
      "LED video wall loop formatting & motion graphics",
    ],
    image: "/images/gallery-offset-uv.jpg",
  },
  {
    id: "post-led-display-board",
    tag: "INSTALLATION WORK",
    date: "Updated Nov 2026",
    title: "LED Display Board Manufacturing & Installation Work",
    excerpt:
      "Complete LED display board fabrication, 3D acrylic letters, ACP cladding, and safe on-site installation across Ahilyanagar.",
    fullText:
      "From site measurement at your shopfront to structural MS framing, ACP background cladding, waterproof Samsung/LG LED module wiring, and neat night-tested mounting, our in-house team handles the full signage lifecycle without middlemen.",
    highlights: [
      "Free site measurement around Chitale Road & Ahilyanagar",
      "Weather-sealed IP65 LED power supplies & modules",
      "Backlit flex boxes, 3D acrylic & lollipop boards",
    ],
    image: "/images/product-backlight.jpg",
  },
  {
    id: "post-nameplate-work",
    tag: "ARCHITECTURAL SIGNAGE",
    date: "Updated Oct 2026",
    title: "Undername Signboard / Name Plate Work",
    excerpt:
      "Custom stainless steel, brass, and acrylic name plates, clinic boards, and society directional plaques.",
    fullText:
      "Upgrade your bungalow gate, advocate chamber, clinic door, or corporate cabin with precision laser-cut SS 304 steel, PVD gold brass, and layered UV acrylic name plates designed in custom Marathi or English typography.",
    highlights: [
      "SS 304 brushed steel, PVD gold & cast acrylic",
      "Custom Devanagari (Marathi) & English laser lettering",
      "Brass standoff studs or concealed flush mounting",
    ],
    image: "/images/product-steel-name.jpg",
  },
];
