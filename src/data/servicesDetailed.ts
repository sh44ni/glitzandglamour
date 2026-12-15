/**
 * Audited Services Detailed Data - 28 Approved Services
 * Source: audited keyword map v3 + real service menu (Sep 7, 2026)
 * Strict 28 services: Nails (7), Pedicures (3), Hair Color (6), Haircuts (3), Waxing (5), Facials (4)
 */

export type DetailedService = {
  slug: string;
  aliases: string[];
  id: string;
  name: string;
  category: 'nails' | 'pedicures' | 'haircolor' | 'haircuts' | 'waxing' | 'facials';
  categoryLabel: string;
  priceLabel: string;
  startingAtPrice: number;
  durationMins: number;
  seoTitle: string;
  seoDescription: string;
  targetKeywords: string[];
  h1: string;
  overview: string[];
  whoItsFor: string[];
  whatsIncluded: string[];
  aftercare: string[];
  pricingDisclaimer: string;
  faqs: { q: string; a: string }[];
  relatedSlugs: string[];
  imageUrl: string;
};

export const SERVICES_DETAILED: DetailedService[] = [
  {
    "slug": "acrylic-set",
    "aliases": [
      "acrylic-nails",
      "full-set-acrylic"
    ],
    "id": "acrylic-set",
    "name": "Acrylic Set",
    "category": "nails",
    "categoryLabel": "Nail Services",
    "priceLabel": "From $65",
    "startingAtPrice": 65,
    "durationMins": 90,
    "seoTitle": "Acrylic Nails in San Marcos, CA | Full Sets from $65",
    "seoDescription": "Sculpted full-set acrylic nails in San Marcos, CA from $65. Custom shape, balanced apex & nail art at 935 W San Marcos Blvd, Suite 101. Book online!",
    "targetKeywords": [
      "acrylic nails san marcos ca",
      "acrylic set san marcos",
      "full set nails san marcos ca",
      "nail salon san marcos ca",
      "nail extensions san marcos",
      "acrylic nails vista ca",
      "acrylic set vista",
      "full set nails vista ca",
      "nail salon vista ca"
    ],
    "h1": "Full Set Acrylic Nails in San Marcos, CA",
    "overview": [
      "If you are looking for gorgeous, durable acrylic nails in San Marcos, CA, Glitz & Glamour Studio delivers bespoke full sets starting at $65+ tailored to your personal aesthetic. Whether you prefer clean square tips, soft almonds, sharp stilettos, or sculpted coffins, every set is built with precision using salon-grade EMA polymers and monomer for high-impact strength without heavy bulk.",
      "Each 90-minute full set begins with dry e-file cuticle refinement, gentle plate buffing, and pH dehydration plus acid-free priming to maximize adhesion and prevent lifting. Jojo sculpts your nail apex along the natural stress zone so extensions wear comfortably for 3 to 4 weeks before a 2-to-3-week fill ($35+) or structural rebalance ($55+).",
      "From timeless French tips and nude ombré to chrome glazes, encapsulated designs, and hand-painted nail art, final pricing is always confirmed in person before we begin. Tucked inside Suite 101 at 935 W San Marcos Blvd just off CA-78 near CSUSM and Twin Oaks Valley, our private one-on-one suite welcomes appointment-only acrylic clients from San Marcos, Vista, Carlsbad, and Escondido with free front-door parking."
    ],
    "whoItsFor": [
      "Clients wanting instant length, strength, and customizable shapes that last 3–4 weeks",
      "Anyone needing nail architecture correction or extra durability for an active lifestyle",
      "Nail art lovers wanting elaborate designs, encapsulated foils, charms, or custom colors",
      "Clients tired of rushed nail salons who value private, one-on-one attention"
    ],
    "whatsIncluded": [
      "Comprehensive consultation to discuss length, shape, lifestyle needs, and nail art inspo",
      "Detailed dry manicure prep including gentle cuticle refinement and sanitization",
      "Application of premium nail tips or sculpting forms for a seamless fit",
      "Precision acrylic application with balanced apex structure to avoid breakage",
      "Hand file and e-file contouring for sleek side walls and smooth surface",
      "High-shine gel topcoat cured under LED light and finished with nourishing cuticle oil"
    ],
    "aftercare": [
      "Apply nourishing cuticle oil twice daily to keep the enhancement and natural nail flexible",
      "Wear protective rubber gloves when washing dishes or handling household chemicals",
      "Never use your acrylic nails as tools to pry, open cans, or scrape surfaces",
      "Schedule maintenance fills every 2 to 3 weeks to prevent apex strain and lifting"
    ],
    "pricingDisclaimer": "Starting price covers short-to-medium length with single color gel polish. Length extensions, custom shaping (coffin, stiletto, almond), encapsulation, and detailed nail art are priced according to time and complexity, finalized before starting.",
    "faqs": [
      {
        "q": "How long does a full set of acrylics last?",
        "a": "A full set typically lasts 3 to 4 weeks before needing a fill, depending on your natural nail growth rate and daily routine. We recommend scheduling fills every 2 to 3 weeks to maintain structural balance."
      },
      {
        "q": "Will acrylic nails damage my natural nail beds?",
        "a": "When applied properly and removed with a gentle soak-off, acrylic nails do not damage your natural nails. We never rip, force, or pry enhancements off, ensuring your nail integrity stays intact."
      },
      {
        "q": "Can I bring my own nail art inspiration photos?",
        "a": "Absolutely! We love seeing your Pinterest, Instagram, or TikTok inspiration. We will review your photos during your consult and tailor the artwork to your chosen length and nail shape."
      },
      {
        "q": "What nail shapes can I choose for my acrylic set?",
        "a": "We sculpt square, squoval, round, oval, almond, coffin (ballerina), and stiletto shapes tailored to flatter your hand proportions. Appointments are by reservation only (24-hour notice to transfer your retainer; Cash, Cash App, Venmo, Zelle and cards accepted) with complimentary 48-hour fixes for application issues."
      }
    ],
    "relatedSlugs": [
      "fill",
      "gelx",
      "rebalance",
      "soak-off-my-work"
    ],
    "imageUrl": "/services/catalog/acrylic-set.webp"
  },
  {
    "slug": "gelx",
    "aliases": [
      "gel-x",
      "gelx-nails",
      "apres-gelx"
    ],
    "id": "gelx",
    "name": "GelX",
    "category": "nails",
    "categoryLabel": "Nail Services",
    "priceLabel": "From $60",
    "startingAtPrice": 60,
    "durationMins": 75,
    "seoTitle": "Gel-X Nail Extensions in San Marcos, CA | From $60",
    "seoDescription": "Apres Gel-X soft-gel nail extensions in San Marcos, CA from $60. Feather-light feel, damage-free soak-off & 3–4 week wear at Glitz. Book online today!",
    "targetKeywords": [
      "gel x nails san marcos ca",
      "gel x san marcos",
      "gel x salon san marcos",
      "gel extensions san marcos ca",
      "apres gel x san marcos",
      "soft gel extensions",
      "gel x nails vista ca",
      "gel x salon vista",
      "gel extensions vista ca",
      "apres gel x vista"
    ],
    "h1": "Gel-X Nail Extensions in San Marcos, CA",
    "overview": [
      "Experience feather-light length with Gel-X nail extensions in San Marcos, CA at Glitz & Glamour Studio, starting at $60+ for a 75-minute session. Formulated from pure soak-off soft gel rather than rigid plastic tips or strong-smelling monomer, Gel-X flexes naturally with your nail bed while giving crisp almond, coffin, square, or oval silhouettes.",
      "Every Gel-X set begins with Russian-style dry e-file cuticle work and exact full-cover tip sizing across each C-curve. After pH dehydration and acid-free primer, extend gel is flash-cured and full-cured under LED light to create an airtight cuticle seal—preventing air pockets, lifting, and moisture trapping for 3 to 4 weeks of clean wear.",
      "When you are ready for a fresh set or natural break, Gel-X dissolves gently via acetone wrap ($30+ for studio work; $50+ for foreign removals) with zero gouging. Minutes from Lake San Marcos, CSUSM, and Highway 78 at 935 W San Marcos Blvd, Suite 101, Jojo reserves one-on-one Gel-X appointments for San Marcos and Vista guests with Cash, Cash App, Venmo, Zelle and cards accepted."
    ],
    "whoItsFor": [
      "Clients sensitive to acrylic odors, monomer fumes, or heavy drill work",
      "Anyone wanting natural-feeling, feather-light extensions that look effortlessly slender",
      "Clients focused on growing out and protecting their natural nail beds underneath",
      "Professionals seeking a refined, modern extension style that feels like natural nails"
    ],
    "whatsIncluded": [
      "In-depth nail sizing to ensure full-cover tips match your natural C-curve precisely",
      "Meticulous Russian/dry cuticle care and surface etching for superior adhesion",
      "Application of pH balancing dehydrator and acid-free primer",
      "Extend gel bonding under flash and full-cure LED lamps",
      "Contouring and blending around the cuticle area for an undetectable seamless transition",
      "Gel color application, custom nail art of your choice, and high-shine top coat"
    ],
    "aftercare": [
      "Keep hands well-moisturized and apply cuticle oil daily",
      "Avoid soaking hands in very hot water or hot tubs for prolonged periods during the first 24 hours",
      "Do not pick, peel, or pry off the gel tips if lifting begins",
      "Schedule a professional soak-off or fresh set at 3 to 4 weeks"
    ],
    "pricingDisclaimer": "Starting price includes short-to-medium Gel-X tips with solid gel polish finish. Extended lengths, specialty shapes, and multi-finger nail art are quoted prior to service.",
    "faqs": [
      {
        "q": "What is the difference between Gel-X and Acrylic?",
        "a": "Gel-X uses pre-shaped soft gel full-cover tips cured with LED gel, making them lighter, odor-free, and gentler to remove than powder acrylics."
      },
      {
        "q": "How long do Gel-X extensions last?",
        "a": "Gel-X sets typically last 3 to 4 weeks with proper care. Because they are full-cover soft gel tips, they are usually soaked off and freshly reapplied rather than filled."
      },
      {
        "q": "How are Gel-X nails removed safely?",
        "a": "We gently debulk the gel color and soak the remaining soft gel in pure acetone. It melts away in 15–20 minutes without peeling or prying."
      },
      {
        "q": "Are Gel-X extensions safe for thin, weak natural nails?",
        "a": "Yes! Because there is minimal surface etching and zero harsh monomer fumes, Gel-X shields thin nails while they grow out underneath. Nail appointments require 24-hour notice to transfer your retainer and include a 48-hour fix window for application issues."
      }
    ],
    "relatedSlugs": [
      "acrylic-set",
      "manicure",
      "soak-off-my-work",
      "foreign-soak-off"
    ],
    "imageUrl": "/services/catalog/gelx.webp"
  },
  {
    "slug": "fill",
    "aliases": [
      "acrylic-fill",
      "nail-fill",
      "acrylic-refill"
    ],
    "id": "fill",
    "name": "Fill",
    "category": "nails",
    "categoryLabel": "Nail Services",
    "priceLabel": "From $35",
    "startingAtPrice": 35,
    "durationMins": 60,
    "seoTitle": "Acrylic & Gel Nail Fill in San Marcos, CA | From $35",
    "seoDescription": "Precision acrylic & gel nail fills in San Marcos, CA from $35. Dry cuticle prep, apex balance & fresh gel polish at Glitz & Glamour. Book online!",
    "targetKeywords": [
      "acrylic fill san marcos ca",
      "nail fill san marcos",
      "acrylic refill san marcos ca",
      "nail maintenance san marcos",
      "acrylic fill vista ca",
      "nail fill vista",
      "acrylic refill vista ca",
      "nail maintenance vista"
    ],
    "h1": "Acrylic Nail Fill & Refresh in San Marcos, CA",
    "overview": [
      "Maintain the beauty, strength, and balance of your acrylic enhancements with a professional acrylic fill at Glitz & Glamour Studio in San Marcos, CA. As your natural nails grow, the acrylic overlay shifts forward, leaving new growth exposed at the cuticle line and displacing the structural apex. Our fill service restores this balance to keep your set secure and stunning.",
      "During your fill, we carefully inspect your nails for any lifting or moisture entrapment. Any compromised acrylic is gently removed, the regrowth area is prepped and primed, and fresh acrylic is applied to seamlessly bridge the gap. We re-shape your tips, adjust the length if desired, and finish with fresh gel color or intricate nail art.",
      "Regular fills every 2 to 3 weeks starting at $35+ help prevent stress fractures and natural nail tears. Situated near Twin Oaks Valley and Rancho Santa Fe Rd at 935 W San Marcos Blvd, Suite 101, Jojo keeps San Marcos and North County clients on an easy maintenance schedule with unhurried 60-minute appointments."
    ],
    "whoItsFor": [
      "Existing acrylic clients with 2–3 weeks of new nail growth",
      "Anyone needing length trimming, shape crisping, or a fresh gel polish color",
      "Clients wanting to maintain their set economically without paying for a brand new full set",
      "Nail lovers looking to swap nail art designs seasonally"
    ],
    "whatsIncluded": [
      "Complete inspection of existing acrylic set to detect and gently eliminate any lifting",
      "Precision e-file cuticle detailing and gentle nail plate dehydration/priming",
      "Application of matching acrylic bead to backfill new growth and restore apex curvature",
      "Length reduction and re-shaping of edges (square, coffin, almond, oval, stiletto)",
      "Buffing, gel base, two coats of rich gel polish, and ultra-glossy topcoat",
      "Conditioning organic cuticle oil massage"
    ],
    "aftercare": [
      "Re-oil cuticles daily to maintain enhancement seal flexibility",
      "Do not bite or peel any small edges if minor lifting occurs between appointments",
      "Avoid acetone-based polish removers at home",
      "Schedule your next fill within 3 weeks to prevent apex strain"
    ],
    "pricingDisclaimer": "Base fill price covers standard fill with existing length. Sets overdue past 4 weeks, missing nails needing replacement, or complete color/shape redesigns may require additional time and fee.",
    "faqs": [
      {
        "q": "How often should I get an acrylic fill?",
        "a": "We recommend coming in every 2 to 3 weeks. Waiting longer places excessive mechanical strain on your natural nail as the apex grows out towards the free edge."
      },
      {
        "q": "Can I switch my nail color or shape during a fill?",
        "a": "Yes! You can choose an entirely new gel polish shade or nail art design. Minor shape adjustments (e.g. square to squoval) can also be done during your fill."
      },
      {
        "q": "What happens if one of my nails broke?",
        "a": "Let us know when booking or at the beginning of your appointment. We can sculpt a quick nail repair to match the rest of your set seamlessly."
      },
      {
        "q": "Can I get nail art added to my fill?",
        "a": "Yes, from chrome powders and French tips to hand-painted designs and charms, you can customize your fill art—just share reference photos ahead of time so we reserve enough creative detailing time."
      }
    ],
    "relatedSlugs": [
      "acrylic-set",
      "rebalance",
      "manicure",
      "soak-off-my-work"
    ],
    "imageUrl": "/services/catalog/fill.webp"
  },
  {
    "slug": "rebalance",
    "aliases": [
      "acrylic-rebalance",
      "nail-rebalance"
    ],
    "id": "rebalance",
    "name": "Rebalance",
    "category": "nails",
    "categoryLabel": "Nail Services",
    "priceLabel": "From $55",
    "startingAtPrice": 55,
    "durationMins": 75,
    "seoTitle": "Acrylic Nail Rebalance in San Marcos, CA | From $55",
    "seoDescription": "Structural acrylic nail rebalance in San Marcos, CA from $55. Reposition grown-out apex, thin bulk & extend set life at Glitz Studio. Book online!",
    "targetKeywords": [
      "nail rebalance san marcos ca",
      "acrylic rebalance san marcos",
      "nail structure balance san marcos",
      "nail salon san marcos",
      "nail rebalance vista ca",
      "acrylic rebalance vista",
      "nail structure balance vista",
      "nail salon vista"
    ],
    "h1": "Acrylic Nail Rebalance & Structural Reset in San Marcos, CA",
    "overview": [
      "When acrylic enhancements have grown out significantly or are worn over multiple fill cycles, a standard fill is no longer sufficient. That is where an acrylic rebalance at Glitz & Glamour Studio in San Marcos, CA comes in. A rebalance is an architectural reset that repositions the apex, thins out heavy outgrown product, and re-sculpts the stress point of each nail.",
      "As natural nails extend, the thickest part of the acrylic enhancement moves down towards the center or tip, creating front-heavy levers that easily snap and tear your natural nail beds. During a rebalance, Jojo meticulously thins out the overgrown bulk with precision e-file techniques, cleans underneath the free edge, and reapplies fresh acrylic from cuticle to tip.",
      "Starting at $55+ for a 75-minute structural reset, this service extends the life of your set for months while protecting natural nail integrity. Easy to reach off CA-78 near Lake San Marcos and CSUSM at 935 W San Marcos Blvd, Suite 101, Jojo helps North County long-nail wearers keep crisp side walls and balanced weight distribution."
    ],
    "whoItsFor": [
      "Clients with 4+ weeks of outgrowth where a simple fill would leave the nail top-heavy",
      "Clients experiencing downward curling or shifting enhancement angles",
      "Anyone wanting to remodel their nail shape or transition from colored acrylics",
      "Long-nail wearers who need heavy-duty structural reinforcement"
    ],
    "whatsIncluded": [
      "Detailed structural audit of existing acrylic for micro-lifting and uneven weight",
      "Careful reduction of outgrown apex thickness and cleaning underneath nail tips",
      "Comprehensive dry cuticle maintenance and surface primer application",
      "Re-sculpting of the structural apex with fresh high-strength acrylic polymer",
      "Crisp perimeter filing and side-wall alignment",
      "New gel polish finish, topcoat, and deep cuticle hydration treatment"
    ],
    "aftercare": [
      "Maintain cuticle hydration with vitamin E and jojoba oils",
      "Avoid sudden blunt impacts on nail tips",
      "Wear gloves during household chores or chemical exposure",
      "Schedule follow-up fills at standard 2 to 3 week intervals"
    ],
    "pricingDisclaimer": "Price covers full rebalance across all 10 fingers. Replacements for completely missing nails or complex hand-painted art are quoted separately.",
    "faqs": [
      {
        "q": "What is the difference between a fill and a rebalance?",
        "a": "A fill only adds acrylic to the new growth at the cuticle. A rebalance thins down outgrown product across the entire nail plate and re-sculpts the structural apex to prevent snapping."
      },
      {
        "q": "When do I need a rebalance instead of a fill?",
        "a": "If your nails have been filled 2–3 times in a row, or if your last appointment was more than 4 weeks ago, a rebalance is necessary to restore safe weight distribution."
      },
      {
        "q": "Can you clean under my nails during a rebalance?",
        "a": "Yes, we clean and debulk the underside of the free edge with specialized e-file carbide bits for a clean, hygienic finish."
      },
      {
        "q": "Can I reshape my nails during a rebalance?",
        "a": "Yes, transitioning from square to coffin or coffin to almond is ideal during a rebalance because the product is thinned and reshaped from the base up."
      }
    ],
    "relatedSlugs": [
      "acrylic-set",
      "fill",
      "soak-off-my-work",
      "foreign-soak-off"
    ],
    "imageUrl": "/services/catalog/rebalance.webp"
  },
  {
    "slug": "manicure",
    "aliases": [
      "classic-manicure",
      "gel-manicure",
      "natural-nail-care",
      "structured-gel",
      "builder-gel",
      "biab",
      "biab-manicure",
      "rubber-base-manicure"
    ],
    "id": "manicure",
    "name": "Manicure",
    "category": "nails",
    "categoryLabel": "Nail Services",
    "priceLabel": "From $40",
    "startingAtPrice": 40,
    "durationMins": 45,
    "seoTitle": "Russian & BIAB Manicure in San Marcos, CA | From $40",
    "seoDescription": "Russian dry-cuticle manicure & structured gel (BIAB) in San Marcos, CA from $40. Long-lasting natural nail strength & mirror shine. Book online!",
    "targetKeywords": [
      "russian manicure san marcos",
      "russian manicure san marcos ca",
      "structured gel manicure san marcos ca",
      "biab nails san marcos ca",
      "builder gel manicure san marcos",
      "rubber base manicure san marcos",
      "gel manicure san marcos ca",
      "manicure san marcos ca",
      "natural nail care san marcos",
      "nail salon san marcos ca"
    ],
    "h1": "Russian Manicure, Structured Gel (BIAB) & Classic Manicure in San Marcos, CA",
    "overview": [
      "Elevate your natural nails with a Russian Manicure, Structured Gel (BIAB / rubber-base), or Classic Manicure in San Marcos, CA at Glitz & Glamour Studio. Starting at $40+ for a 45-minute appointment, Jojo pairs meticulous Russian-style dry e-file cuticle refinement with a flexible builder-in-a-bottle or rubber-base overlay that reinforces thin, peeling nails against everyday bends and breaks.",
      "Unlike traditional water-soak manicures that cause nail plates to swell and shrink—leading to premature gel peeling—our dry Russian cuticle prep uses fine diamond flame and sphere e-file bits to gently lift and buff away non-living pterygium tissue without painful cutting. That clean, dry canvas allows BIAB and gel polish to sit flush against the proximal fold for 2 to 3+ weeks of chip-free growth.",
      "Choose crisp sheer neutral BIAB, glossy gel color, classic lacquer, or minimalist nail art—finished with nourishing cuticle oil and hand hydration. Located inside Suite 101 at 935 W San Marcos Blvd near CSUSM and Lake San Marcos, our appointment-only suite offers private parking and accepts Cash, Cash App, Venmo, Zelle and cards."
    ],
    "whoItsFor": [
      "Clients wanting Russian dry cuticle precision and natural nail strength without extensions",
      "Anyone recovering thin, brittle, or peeling natural nails with Structured Gel (BIAB) overlays",
      "Professionals and CSUSM students seeking clean, low-maintenance hands that last 2–3+ weeks",
      "Clients seeking a private, hygienic 1-on-1 nail studio with zero assembly-line rush"
    ],
    "whatsIncluded": [
      "Nail assessment, length trimming, and symmetrical shaping (round, oval, square, squoval)",
      "Russian-style dry e-file cuticle prep using fine diamond bits to exfoliate dead cuticle tissue safely",
      "Gentle nail plate buffing and pH alcohol cleanse for oil-free gel adhesion",
      "Choice of Structured Gel (BIAB / rubber-base) overlay, classic gel polish, or natural strengthener",
      "LED-cured high-shine topcoat tucked close to the cuticle line for seamless grow-out",
      "Nourishing cuticle oil and hydrating hand cream massage"
    ],
    "aftercare": [
      "Apply hand cream after washing hands to lock in moisture",
      "Use cuticle oil every night before sleeping",
      "Wear gloves when doing garden work or washing dishes",
      "Avoid picking at gel polish edges if they begin to lift"
    ],
    "pricingDisclaimer": "Starting at $40+ for classic, gel, or structured rubber-base (BIAB) natural-nail manicure. French tips, chrome glazes, or custom nail art are confirmed transparently before we begin.",
    "faqs": [
      {
        "q": "What makes a Russian manicure with BIAB different from a regular gel manicure?",
        "a": "A Russian manicure skips water soaking and uses specialized dry e-file diamond bits to gently remove dead cuticle tissue from the nail plate, allowing Structured Gel (BIAB) and color to tuck cleanly near the cuticle with less lifting and a slower-looking grow-out for 2 to 3+ weeks."
      },
      {
        "q": "How long does a gel manicure last compared to regular polish?",
        "a": "Regular polish typically stays intact for 5 to 7 days, whereas our cured gel polish and structured BIAB manicures last 2 to 3+ weeks without chipping or dulling."
      },
      {
        "q": "Do you cut live cuticles during a Russian manicure?",
        "a": "No—we gently lift and buff away non-living, dry cuticle skin with fine diamond bits and only trim loose dead hangnails. Live eponychium tissue is never cut, keeping your nail folds healthy and irritation-free."
      },
      {
        "q": "Can I get nail art or book a natural grooming manicure for men?",
        "a": "Yes to both! We offer minimalist line art, chrome glazes, and French tips on BIAB or gel manicures, as well as clean matte-buffed natural nail grooming for men."
      }
    ],
    "relatedSlugs": [
      "acrylic-set",
      "gelx",
      "classic-foot-soak-detox",
      "acrylic-toes"
    ],
    "imageUrl": "/services/catalog/manicure.webp"
  },
  {
    "slug": "soak-off-my-work",
    "aliases": [
      "soak-off",
      "soak-off--my-work-",
      "soak-off-glitz-work"
    ],
    "id": "soak-off--my-work-",
    "name": "Soak Off (My Work)",
    "category": "nails",
    "categoryLabel": "Nail Services",
    "priceLabel": "From $30",
    "startingAtPrice": 30,
    "durationMins": 45,
    "seoTitle": "Acrylic & Gel-X Soak-Off in San Marcos, CA | From $30",
    "seoDescription": "Damage-free acrylic and Gel-X soak-off in San Marcos, CA from $30. Gentle acetone wrap removal & nourishing cuticle oil at Glitz. Book online today!",
    "targetKeywords": [
      "nail soak off san marcos ca",
      "acrylic removal san marcos",
      "safe nail removal san marcos ca",
      "gel x removal san marcos",
      "nail soak off vista ca",
      "acrylic removal vista",
      "safe nail removal vista ca",
      "gel x removal vista"
    ],
    "h1": "Safe Acrylic & Gel-X Soak-Off in San Marcos, CA",
    "overview": [
      "Never rip, pry, or force nail enhancements off your fingers. Protect your delicate natural nail beds with our professional soak-off service in San Marcos, CA at Glitz & Glamour Studio. Specially priced for sets previously applied in our studio, we know the exact high-grade, soakable polymers and gels used on your nails, guaranteeing an efficient and completely damage-free removal.",
      "Prying off acrylics or gel tips strips away up to 50% of your natural keratin layers, leaving nails paper-thin, red, and sensitive. Our gentle removal process uses safe e-file bulk reduction followed by warm acetone wraps that melt product down safely and effortlessly.",
      "Once all residue is cleared, we shape your natural free edge, coat nails in a keratin strengthener, and massage organic oil into the eponychium—starting at $30+ for a 45-minute reset. Visit Suite 101 at 935 W San Marcos Blvd right off CA-78 for a calm soak-off or immediate transition into a fresh BIAB or Gel-X set."
    ],
    "whoItsFor": [
      "Clients who previously got acrylics or Gel-X done at Glitz & Glamour and wish to remove them",
      "Anyone needing a clean break between sets to let natural nails rest and rejuvenate",
      "Clients wanting to restart fresh before a brand new full set",
      "Anyone preparing for surgery, athletic competitions, or travel requirements"
    ],
    "whatsIncluded": [
      "Gentle e-file debulking of topcoat and upper enhancement layer to expedite soaking",
      "Warm acetone soak or foil wrap system designed for minimal skin drying",
      "Soft wooden pusher or gentle scraper removal of melted enhancement",
      "Gentle buffer pad smoothing to eliminate any remaining base layer",
      "Natural nail length trim, edge shaping, and high-protein nail strengthener coat",
      "Rehydrating cuticle and hand treatment"
    ],
    "aftercare": [
      "Massage cuticle oil into nail beds at least twice daily for 7 days",
      "Keep nails trimmed short while natural keratin layers adjust and thicken",
      "Apply a clear strengthening base coat every 3 days",
      "Avoid using acetone or harsh cleaners without gloves"
    ],
    "pricingDisclaimer": "This discounted rate applies specifically to enhancements applied at Glitz & Glamour Studio. Sets applied at other salons require our Foreign Soak Off service due to varying MMA or dental acrylic products.",
    "faqs": [
      {
        "q": "Why is prying off acrylics so harmful?",
        "a": "Prying rips off the top dorsal keratin layers of your natural nail plate, resulting in weak, peeling nails that take 4–6 months to grow out fully."
      },
      {
        "q": "How long does the soak-off take?",
        "a": "Because our products are 100% soakable EMA and premium soft gel, removals usually take between 35 and 45 minutes."
      },
      {
        "q": "Can I get a new set immediately after a soak-off?",
        "a": "Yes! Many clients book a soak-off followed directly by a fresh Gel-X or acrylic full set for clean, flawless results."
      },
      {
        "q": "Will my nails feel thin after removing enhancements?",
        "a": "Nails may temporarily feel softer because they were shielded from air, but our gentle soak-off preserves your natural keratin thickness and finishes with a strengthening conditioner."
      }
    ],
    "relatedSlugs": [
      "acrylic-set",
      "gelx",
      "foreign-soak-off",
      "manicure"
    ],
    "imageUrl": "/services/catalog/soak-off-my-work.webp"
  },
  {
    "slug": "foreign-soak-off",
    "aliases": [
      "foreign-removal",
      "other-salon-soak-off"
    ],
    "id": "foreign-soak-off",
    "name": "Foreign Soak Off",
    "category": "nails",
    "categoryLabel": "Nail Services",
    "priceLabel": "From $50",
    "startingAtPrice": 50,
    "durationMins": 60,
    "seoTitle": "Foreign Nail Removal in San Marcos, CA | From $50",
    "seoDescription": "Safe removal of foreign acrylics, dip powder, or hard gel in San Marcos, CA from $50. Protect natural nail beds at Glitz & Glamour. Book online!",
    "targetKeywords": [
      "foreign nail removal san marcos ca",
      "soak off other salon san marcos",
      "acrylic removal san marcos ca",
      "nail fix san marcos",
      "foreign nail removal vista ca",
      "soak off other salon vista",
      "acrylic removal vista ca",
      "nail fix vista"
    ],
    "h1": "Foreign Nail Set Removal & Care in San Marcos, CA",
    "overview": [
      "If you have nail enhancements from another salon that are lifting, painful, or overdue for removal, come to Glitz & Glamour Studio in San Marcos, CA for our specialized foreign soak-off service. Many discount salons utilize stubborn dip powders, non-soakable hard builder gels, or hazardous MMA (methyl methacrylate) acrylics that take extra patience and care to remove safely.",
      "We treat every foreign set with diagnostic care. Jojo assesses the material, gently de-bulks the excess thickness with a professional e-file without touching your natural nail bed, and utilizes controlled soaking techniques to breakdown tough formulas without gouging your natural nails.",
      "Starting at $50+ for a dedicated 60-minute removal, we finish by smoothing, shaping, and rehydrating stressed nail plates so you can either rest naturally or start fresh with Gel-X ($60+) or BIAB ($40+). Our private suite near Twin Oaks Valley and Vista makes switching nail artists gentle and stress-free."
    ],
    "whoItsFor": [
      "Clients with acrylics, dip powder, or hard gel applied at another salon or nail bar",
      "Anyone suffering from painful lifting, thick bulk, or poorly applied foreign enhancements",
      "Clients transitioning to Glitz & Glamour Studio for their regular nail care",
      "Clients needing careful removal without chemical burns or damaged nail plates"
    ],
    "whatsIncluded": [
      "Inspection of product type (EMA acrylic, MMA acrylic, dip powder, or hard gel)",
      "Careful electronic filing to reduce bulk and seal-coat thickness",
      "Deep acetone immersion with thermal wraps for maximum softening",
      "Gentle non-abrasive removal of softened product layer by layer",
      "Natural nail shaping, smoothing, and recovery nail strengthener application",
      "Deep cuticle hydration therapy"
    ],
    "aftercare": [
      "Apply high-potency cuticle oil twice daily to rehydrate dehydrated nail beds",
      "Take a short 1–2 week breather or switch to lightweight Gel-X extensions",
      "Keep nails at a manageable length to prevent accidental bends while natural strength recovers",
      "Use non-acetone products for any home polish changes"
    ],
    "pricingDisclaimer": "Price accounts for the additional labor, safety precautions, and time needed to safely remove unknown polymers and hard gels from other salons.",
    "faqs": [
      {
        "q": "Why is foreign removal priced higher than standard soak-off?",
        "a": "Other salons often use hard gels, dense dip powders, or unverified MMA acrylics that take twice as long to soften and dissolve, requiring extra care and time."
      },
      {
        "q": "What if the nails were applied with hard gel that doesn't soak off?",
        "a": "Non-porous hard gels cannot be dissolved in acetone. In those cases, we safely and gently hand-file and e-file down the gel leaving a paper-thin protective layer that grows out naturally."
      },
      {
        "q": "Can I book a new full set at the same appointment?",
        "a": "Yes! You can book a Foreign Soak Off paired with a new Acrylic Set or Gel-X set. We will remove the old product and build your fresh set during the same session."
      },
      {
        "q": "What should I do if a foreign nail enhancement is painful or throbbing?",
        "a": "Book a removal promptly—throbbing usually signals mechanical lever stress, trapped moisture, or over-filing from a previous salon, and lifting the weight safely relieves pressure right away."
      }
    ],
    "relatedSlugs": [
      "acrylic-set",
      "gelx",
      "soak-off-my-work",
      "manicure"
    ],
    "imageUrl": "/services/catalog/foreign-soak-off.webp"
  },
  {
    "slug": "classic-foot-soak-detox",
    "aliases": [
      "classic-foot-soak",
      "foot-soak-detox",
      "classic-pedicure"
    ],
    "id": "classic-foot-soak-detox",
    "name": "Classic Foot Soak Detox",
    "category": "pedicures",
    "categoryLabel": "Pedicures",
    "priceLabel": "From $65",
    "startingAtPrice": 65,
    "durationMins": 60,
    "seoTitle": "Detox Spa Pedicure in San Marcos, CA | From $65 | Glitz",
    "seoDescription": "Private Classic Foot Soak Detox pedicure in San Marcos, CA from $65. Warm mineral soak, heel callus smoothing, sugar scrub & massage. Book online!",
    "targetKeywords": [
      "foot soak detox san marcos ca",
      "pedicure san marcos ca",
      "detox pedicure san marcos",
      "nail salon san marcos ca",
      "foot soak detox vista ca",
      "pedicure vista ca",
      "detox pedicure vista",
      "nail salon vista ca"
    ],
    "h1": "Classic Foot Soak Detox Pedicure in San Marcos, CA",
    "overview": [
      "Give tired, stressed feet restorative care with our Classic Foot Soak Detox pedicure in San Marcos, CA at Glitz & Glamour Studio, starting at $65+ for a full 60-minute session. In our quiet, private suite—never a noisy row of shared massage chairs—you sink into a warm bath infused with mineral-rich Epsom salts and purifying botanicals that soften rough skin and soothe aching joints.",
      "Following your warm detox soak, Jojo trims toenails straight across to prevent ingrowns, refines cuticles gently, and uses dual-grit smoothing files on heels and balls of the feet with hospital-grade disinfected tools and single-use buffers. A revitalizing sugar scrub removes dead skin cells before a hydrating balm massage and your choice of classic polish, high-shine buff, or optional gel polish / Acrylic Toes ($45+) pairing.",
      "Reserved by appointment only (no walk-ins) with 24-hour notice to transfer your retainer and Cash, Cash App, Venmo, Zelle or cards accepted, Suite 101 at 935 W San Marcos Blvd welcomes pedicure guests from CSUSM, Lake San Marcos, Vista, and Escondido with free front-door parking."
    ],
    "whoItsFor": [
      "Anyone standing on their feet all day, athletes, or busy professionals needing foot relief",
      "Clients with dry, rough heels looking for safe and gentle exfoliation",
      "Anyone preparing for sandals, beach vacations, or open-toe events in San Diego County",
      "Clients seeking private, hygienic foot care without noisy shared foot spas"
    ],
    "whatsIncluded": [
      "Warm mineral detox foot soak infused with revitalizing botanical salts",
      "Toenail trimming, precise straight-edge filing to prevent ingrown nails, and shaping",
      "Cuticle softening, gentle clean-up, and dead skin removal",
      "Heel smoothing and gentle callus refining treatment",
      "Exfoliating foot and lower-leg scrub followed by warm rinse towels",
      "Relaxing foot massage and high-shine polish or clean buff finish"
    ],
    "aftercare": [
      "Apply rich heel balm or foot cream daily after showering",
      "Wear open-toe flip-flops for at least 2 hours if you chose traditional polish",
      "Exfoliate feet gently in the shower once a week with a pumice stone",
      "Book your next pedicure within 4 to 6 weeks to maintain callus-free heels"
    ],
    "pricingDisclaimer": "Starting price includes classic polish. Long-lasting gel polish on toes or acrylic enhancements can be added to your booking for extended beach wear.",
    "faqs": [
      {
        "q": "How often should I get a pedicure?",
        "a": "We recommend a professional pedicure every 4 to 6 weeks to maintain smooth heels, healthy toenails, and prevent ingrowns."
      },
      {
        "q": "Can I add gel polish to this pedicure?",
        "a": "Yes! Gel polish on toes cures instantly, so there is zero smudge risk when putting shoes back on. You can select gel polish as an add-on."
      },
      {
        "q": "Are your pedicure foot baths sanitary?",
        "a": "Sanitation is our top priority. We use hospital-grade disinfectants between every client and clean single-use disposables wherever possible."
      },
      {
        "q": "How do you treat ingrown toenails?",
        "a": "We trim toenails straight across to prevent curved growth into sidewalls and gently relieve mild sidewall pressure during cuticle care. We recommend a maintenance pedicure every 4 to 6 weeks."
      }
    ],
    "relatedSlugs": [
      "jelly-hydrating-foot-detox",
      "acrylic-toes",
      "manicure"
    ],
    "imageUrl": "/services/catalog/classic-foot-soak-detox.webp"
  },
  {
    "slug": "jelly-hydrating-foot-detox",
    "aliases": [
      "jelly-hydrating-detox",
      "jelly-pedicure",
      "jelly-foot-detox"
    ],
    "id": "jelly-hydrating-foot-detox",
    "name": "Jelly Hydrating Foot Detox",
    "category": "pedicures",
    "categoryLabel": "Pedicures",
    "priceLabel": "From $75",
    "startingAtPrice": 75,
    "durationMins": 70,
    "seoTitle": "Jelly Pedicure & Foot Detox in San Marcos, CA | $75+",
    "seoDescription": "Luxury Jelly Hydrating Foot Detox pedicure in San Marcos, CA from $75. Warm thermal gel bath softens dry heels & deeply hydrates feet. Book online!",
    "targetKeywords": [
      "jelly pedicure san marcos ca",
      "hydrating foot detox san marcos",
      "spa pedicure san marcos ca",
      "best pedicure san marcos",
      "jelly pedicure vista ca",
      "hydrating foot detox vista",
      "spa pedicure vista ca",
      "best pedicure vista"
    ],
    "h1": "Jelly Hydrating Foot Detox Pedicure in San Marcos, CA",
    "overview": [
      "Upgrade your pedicure to an immersive thermal soak with our Jelly Hydrating Foot Detox in San Marcos, CA at Glitz & Glamour Studio, starting at $75+ for a 70-minute spa session. Warm water transforms into a translucent, cushioned gel infused with biodegradable plant extracts, essential oils, and concentrated humectants that hug every contour of your feet.",
      "Because dense thermal jelly retains heat up to four times longer than plain water, tight muscles relax while deep moisture softens cracked heels and dry stratum corneum calluses before filing. Once the mineral dissolver clears the basin, Jojo completes straight-edge toenail shaping, cuticle refinement, heel callus smoothing, sugar scrub exfoliation, and a rich hydration massage.",
      "Recommended every 4 to 6 weeks—especially after Twin Oaks Valley hikes or long shifts—you can pair your jelly soak with gel polish or Acrylic Toes ($45+) in one private visit off CA-78. Appointments require 24-hour notice for retainer transfers and accept Cash, Cash App, Venmo, Zelle and cards."
    ],
    "whoItsFor": [
      "Clients with severely dry, cracked heels or dehydrated foot skin",
      "Anyone who loves sensory spa treatments and deep muscle thermal relaxation",
      "Clients looking for the most luxurious self-care pedicure treatment in San Marcos",
      "Athletes and hikers needing restorative deep muscle and tendon heat therapy"
    ],
    "whatsIncluded": [
      "Warm gelatinous foot bath with aromatherapy botanical extracts",
      "Immersive jelly foot massage to soothe muscles and soften stubborn calluses",
      "Dissolving mineral soak and refreshing warm towel wraps",
      "Professional toenail contouring, length trimming, and gentle cuticle care",
      "Callus smoothing treatment and gentle exfoliating lower leg scrub",
      "Nutrient-rich massage lotion and flawless polish application"
    ],
    "aftercare": [
      "Sleep with cotton socks over a layer of hydrating foot butter for 3 nights post-pedicure",
      "Avoid walking barefoot on dry, rough concrete or sand to extend callus-free smoothness",
      "Keep toenails clean and apply cuticle drops daily",
      "Schedule regular jelly treatments every 4 to 6 weeks"
    ],
    "pricingDisclaimer": "Base price includes regular polish. Gel polish upgrade, nail art, or French tips are available upon request during booking.",
    "faqs": [
      {
        "q": "What exactly is the jelly made of?",
        "a": "The jelly is formulated from safe, biodegradable natural polymers combined with botanical oils and minerals that lock in moisture and heat."
      },
      {
        "q": "How does jelly help dry feet?",
        "a": "Because the jelly maintains high heat and contains concentrated humectants, it penetrates deep into the stratum corneum, softening tough calluses far more effectively than standard water baths."
      },
      {
        "q": "Will the jelly stain my skin or toenails?",
        "a": "No, the formula is gentle, non-staining, and dissolves cleanly into liquid before draining."
      },
      {
        "q": "Is the jelly treatment safe for pregnant women?",
        "a": "Yes! It is gentle, non-toxic, and provides soothing warmth and cushion for swollen, tired feet without harsh chemicals."
      }
    ],
    "relatedSlugs": [
      "classic-foot-soak-detox",
      "acrylic-toes",
      "manicure"
    ],
    "imageUrl": "/services/catalog/jelly-hydrating-foot-detox.webp"
  },
  {
    "slug": "acrylic-toes",
    "aliases": [
      "acrylic-toenails",
      "toenail-extensions",
      "acrylic-pedicure"
    ],
    "id": "acrylic-toes",
    "name": "Acrylic Toes",
    "category": "pedicures",
    "categoryLabel": "Pedicures",
    "priceLabel": "From $45",
    "startingAtPrice": 45,
    "durationMins": 60,
    "seoTitle": "Acrylic Toenails in San Marcos, CA | From $45 | Glitz",
    "seoDescription": "Sculpted acrylic toenails in San Marcos, CA from $45. Clean square shaping, broken-nail repair & chip-free durability at Glitz Studio. Book online!",
    "targetKeywords": [
      "acrylic toes san marcos ca",
      "acrylic toenails san marcos",
      "acrylic pedicure san marcos ca",
      "toenail extensions san marcos",
      "acrylic toes vista ca",
      "acrylic toenails vista",
      "acrylic pedicure vista ca",
      "toenail extensions vista"
    ],
    "h1": "Full Set Acrylic Toes in San Marcos, CA",
    "overview": [
      "Get ready for open-toe season with flawless acrylic toes in San Marcos, CA at Glitz & Glamour Studio. Whether you want to correct chipped, uneven, or damaged toenails, or you simply crave that pristine, squared-off French pedicure look that stays immaculate for weeks, acrylic toes provide unmatched beauty and symmetry.",
      "Jojo carefully cleanses and preps your toenails, then applies a thin, customized acrylic overlay across your big toes or all ten toes. The acrylic is sculpted to create a crisp, clean perimeter with balanced thickness, correcting crooked natural nail beds and eliminating ridge lines.",
      "Starting at $45+ for a 60-minute enhancement session, acrylic toes resist pool chlorine and beach sand for 5 to 6 weeks of crisp wear. Visit Suite 101 at 935 W San Marcos Blvd—just off CA-78 between Lake San Marcos and Vista—or combine acrylic toes with a Classic or Jelly Detox pedicure."
    ],
    "whoItsFor": [
      "Clients with chipped, cracked, or naturally uneven toenails seeking symmetry",
      "Anyone wanting the crisp, razor-clean French pedicure look with permanent square tips",
      "Vacationers and brides who want durable toes that will not chip or smudge",
      "Clients who have lost a toenail and want natural-looking cosmetic reconstruction"
    ],
    "whatsIncluded": [
      "Detailed dry toenail prep including cuticle clearing and oil dehydration",
      "Precision acrylic application sculpted thinly to prevent shoe friction or bulk",
      "Fine-grit e-file contouring to shape crisp straight edges and gentle rounded corners",
      "Gel base, rich gel color or classic French tip polish line",
      "LED-cured high-shine gel topcoat and soothing cuticle oil treatment"
    ],
    "aftercare": [
      "Keep toenails clean and dry thoroughly after swimming or bathing",
      "Do not attempt to clip or shorten acrylic toes with blunt clippers at home (use a gentle nail file)",
      "Wear comfortable shoes with ample toe box room to avoid unnecessary mechanical pressure",
      "Schedule maintenance or rebalance at 5 to 6 weeks"
    ],
    "pricingDisclaimer": "Price covers two big toes or full set overlay depending on service option selected. Complex french tip nail art or chrome finish is priced upon consultation.",
    "faqs": [
      {
        "q": "Will acrylic toes hurt in closed-toe shoes?",
        "a": "No! We apply the acrylic extremely thin and flush to your natural nail profile, ensuring zero discomfort or pressure inside running shoes or boots."
      },
      {
        "q": "How long do acrylic toes last?",
        "a": "Toenails grow at roughly half the speed of fingernails, so acrylic toes typically look fresh for 5 to 6 weeks before needing a touch-up."
      },
      {
        "q": "Can I fix just one broken toenail with acrylic?",
        "a": "Yes, we frequently reconstruct a single broken or cracked toenail to match the rest of your natural pedicure."
      },
      {
        "q": "Can I get french tips or nail art on my acrylic toes?",
        "a": "Yes, crisp white French tips, colored French tips, chrome glazes, and minimalist gems are very popular on acrylic toes and cure chip-free under LED gel topcoat."
      }
    ],
    "relatedSlugs": [
      "classic-foot-soak-detox",
      "jelly-hydrating-foot-detox",
      "acrylic-set"
    ],
    "imageUrl": "/services/catalog/acrylic-toes.webp"
  },
  {
    "slug": "solid-one-tone",
    "aliases": [
      "solid-color",
      "single-process-color",
      "all-over-color"
    ],
    "id": "solid-one-tone",
    "name": "Solid One Tone",
    "category": "haircolor",
    "categoryLabel": "Hair Color",
    "priceLabel": "From $120",
    "startingAtPrice": 120,
    "durationMins": 120,
    "seoTitle": "All-Over Hair Color & Roots in San Marcos, CA | $120+",
    "seoDescription": "Rich all-over solid hair color & gray-coverage root touch-ups in San Marcos, CA from $120. Custom gloss & blowout at Glitz & Glamour. Book online!",
    "targetKeywords": [
      "hair color san marcos ca",
      "solid hair color san marcos",
      "single process color san marcos ca",
      "root touch up san marcos",
      "hair color vista ca",
      "solid hair color vista",
      "single process color vista ca",
      "root touch up vista"
    ],
    "h1": "Solid One-Tone Hair Color in San Marcos, CA",
    "overview": [
      "Elevate your look with rich, radiant, and even all-over color at Glitz & Glamour Studio in San Marcos, CA. Our Solid One Tone hair color service delivers seamless single-process color from roots to ends, whether you are refreshing your signature brunette, going for a fiery copper, covering stubborn gray roots, or deepening to a glossy jet black.",
      "Jojo custom-blends salon-exclusive, conditioning hair color formulas enriched with nourishing lipids that impart deep mirror shine while safeguarding hair fiber integrity. We analyze your hair porosity, natural undertones, and past color history to ensure your shade looks vibrant, multidimensional, and never flat or inky.",
      "Starting at $120+ for a 120-minute appointment, your visit finishes with a color-locking wash, conditioning mask, and smooth blowout. Located at 935 W San Marcos Blvd, Suite 101 near Lake San Marcos and CA-78, our private one-chair studio serves guests across San Marcos, Vista, and Escondido with 48-hour retainer transfer notice on hair bookings."
    ],
    "whoItsFor": [
      "Clients seeking 100% gray coverage with natural, radiant blending",
      "Anyone wanting to shift to a rich, uniform single tone (espresso, chocolate, warm auburn, copper)",
      "Clients refreshing faded ends and evening out previous color discrepancies",
      "Clients wanting healthy, glossy single-step hair transformation"
    ],
    "whatsIncluded": [
      "Comprehensive color consultation, skin tone matching, and hair porosity assessment",
      "Custom-formulated professional salon color application root-to-ends or root touch-up",
      "Gentle scalp protection and timed color oxidation processing",
      "Color-locking post-treatment shampoo and deep conditioning moisture rinse",
      "Invigorating scalp massage and professional blowout style"
    ],
    "aftercare": [
      "Wait at least 48 hours after your appointment before washing hair to let the pigment fully oxidize",
      "Wash hair exclusively with sulfate-free, color-protecting shampoos in lukewarm or cool water",
      "Apply a leave-in thermal protectant before using curling irons or straighteners",
      "Schedule root touch-ups every 4 to 6 weeks to maintain seamless gray coverage"
    ],
    "pricingDisclaimer": "Starting price reflects standard root touch-up or short-to-medium length single process. Very long, dense hair, or corrective color shifts requiring multiple bowls of formula are priced accordingly upon consultation.",
    "faqs": [
      {
        "q": "Does this service cover 100% of gray hair?",
        "a": "Yes! Our custom permanent formulations are specifically calibrated to deliver complete, long-lasting gray coverage with natural shine."
      },
      {
        "q": "How often should I get my solid color touched up?",
        "a": "For gray maintenance or root regrowth, clients usually come in every 4 to 6 weeks. Gloss and end refreshes can be spaced every 8 to 12 weeks."
      },
      {
        "q": "Can solid color lighten previously dark dyed hair?",
        "a": "Hair color cannot lift existing artificial dark dye. If your hair is currently dark from artificial dye and you want to go lighter, you would need our Highlights, Balayage, or Color Correction services."
      },
      {
        "q": "Will coloring make my hair dry or brittle?",
        "a": "No, our salon formulations contain conditioning agents, oils, and restorative lipids that leave hair softer and shinier than before, and we ask guests to arrive with clean, dry hair for even saturation."
      }
    ],
    "relatedSlugs": [
      "gloss",
      "balayage",
      "highlights",
      "womens-haircut"
    ],
    "imageUrl": "/services/catalog/solid-one-tone.webp"
  },
  {
    "slug": "highlights",
    "aliases": [
      "hair-highlights",
      "foil-highlights",
      "partial-highlights"
    ],
    "id": "highlights",
    "name": "Highlights",
    "category": "haircolor",
    "categoryLabel": "Hair Color",
    "priceLabel": "From $380",
    "startingAtPrice": 380,
    "durationMins": 210,
    "seoTitle": "Dimensional Hair Highlights in San Marcos, CA | Glitz",
    "seoDescription": "Custom full & partial foil hair highlights in San Marcos, CA with bond-building lightener, custom gloss toner & blowout at Glitz. Book online today!",
    "targetKeywords": [
      "hair highlights san marcos ca",
      "highlights san marcos",
      "blonde highlights san marcos ca",
      "foil highlights san marcos",
      "hair highlights vista ca",
      "highlights vista",
      "blonde highlights vista ca",
      "foil highlights vista"
    ],
    "h1": "Dimensional Hair Highlights in San Marcos, CA",
    "overview": [
      "Bring luminous brightness and contrast to your hair with custom Highlights at Glitz & Glamour Studio in San Marcos, CA, starting at $380+ for a 3.5-to-4-hour private session. Whether you want bright platinum ribbons, delicate babylights, or honey-caramel dimension woven through brunette hair, Jojo maps foil density, weave width, and root feathering around your cut and face shape.",
      "Every highlight appointment uses bond-building lightener to protect cuticle elasticity during lift, followed by an acidic demi-permanent gloss and toner to neutralize brassiness into your exact target tone—from cool icy ash to champagne beige. Please arrive with clean, dry hair free of heavy oils or root sprays (strand tests are performed when prior box dye is present).",
      "With proper sulfate-free home care and a quick 6-to-8-week Gloss refresh ($65+), highlights stay bright without harsh grow-out lines. Hair bookings at 935 W San Marcos Blvd, Suite 101 (near CSUSM and CA-78) require 48-hour notice for retainer transfers and accept Cash, Cash App, Venmo, Zelle and cards."
    ],
    "whoItsFor": [
      "Clients wanting brightness concentrated from the root down to the ends",
      "Anyone looking to break up a solid base with multi-tonal dimensional ribbons",
      "Blondes wanting maximum lift and seamless platinum or baby-blonde results",
      "Brunettes wanting caramel, honey, or toffee dimension"
    ],
    "whatsIncluded": [
      "In-depth hair history evaluation and strand test (if indicated)",
      "Precision foil placement (full head, babylights, or dimensional contouring)",
      "Bond-building restorative lightener to protect hair cuticles during lifting",
      "Custom gloss/toner application to refine tone and infuse radiant gloss",
      "Shampoo, restorative mask, and signature salon blowout"
    ],
    "aftercare": [
      "Use a professional purple shampoo once every 7 to 10 days to neutralize warm yellow undertones",
      "Incorporate a weekly bond-building or deep protein repair hair mask",
      "Always apply a heat protectant prior to blowdrying or hot iron styling",
      "Book a quick 45-minute toner/gloss refresh at the 6 to 8 week mark"
    ],
    "pricingDisclaimer": "Starting price reflects full highlight service including lightener and custom gloss. Hair with extreme thickness, past dark dye buildup, or extra length requiring extra lightener will be quoted prior to starting.",
    "faqs": [
      {
        "q": "What is the difference between highlights and balayage?",
        "a": "Highlights use foils directly to the root for high-contrast, maximum lightness. Balayage is hand-painted lower on the hair shaft for a lived-in, low-maintenance grow-out."
      },
      {
        "q": "How long does a highlights appointment take?",
        "a": "Depending on your hair density, length, and desired lift, highlight appointments typically take between 3 and 4 hours to ensure gentle, careful processing."
      },
      {
        "q": "How do I keep my blonde highlights from turning brassy?",
        "a": "We recommend a sulfate-free color shampoo, a weekly purple/blue toning wash, and booking a quick gloss refresh every 6 to 8 weeks."
      },
      {
        "q": "Can I get highlights if I previously colored my hair with box dye?",
        "a": "Yes, just mention any box dye history in advance so we can perform a careful strand test first. Hair appointments require 48-hour notice to transfer your retainer and accept Cash, Cash App, Venmo, Zelle and cards."
      }
    ],
    "relatedSlugs": [
      "balayage",
      "gloss",
      "solid-one-tone",
      "womens-haircut"
    ],
    "imageUrl": "/services/catalog/highlights.webp"
  },
  {
    "slug": "balayage",
    "aliases": [
      "balayage-hair",
      "lived-in-color"
    ],
    "id": "balayage",
    "name": "Balayage",
    "category": "haircolor",
    "categoryLabel": "Hair Color",
    "priceLabel": "From $380",
    "startingAtPrice": 380,
    "durationMins": 240,
    "seoTitle": "Custom Lived-In Balayage in San Marcos, CA | Glitz",
    "seoDescription": "Hand-painted lived-in balayage in San Marcos, CA with seamless root melt, custom gloss toner & signature blowout at Glitz & Glamour. Book online!",
    "targetKeywords": [
      "balayage san marcos ca",
      "lived in hair color san marcos",
      "balayage specialist san marcos",
      "san diego balayage",
      "balayage vista ca",
      "lived in hair color vista",
      "balayage specialist vista"
    ],
    "h1": "Custom Lived-In Balayage in San Marcos, CA",
    "overview": [
      "Attain effortless, lived-in dimension with bespoke hand-painted Balayage at Glitz & Glamour Studio in San Marcos, CA, starting at $380+ for a 4-hour one-on-one session. Using open-air clay painting and teasy-light hybrid placement, Jojo sweeps bond-protected lightener through strategic ribbons so brightness melts naturally from a soft root shadow to sunlit ends.",
      "Because the transition is feathered smoothly below the root zone, clients enjoy 4 to 6 months of low-maintenance grow-out with zero harsh lines—refreshing shine at the 8-to-10-week mark with a quick 60-minute Gloss ($65+). Every package includes custom root melt, multi-tonal glossing, bond-repair conditioning, and a signature round-brush blowout.",
      "Please arrive with clean, dry hair free of heavy styling oils or root-concealer sprays so lightener lifts evenly. Situated off Highway 78 near Twin Oaks Valley and CSUSM at 935 W San Marcos Blvd, Suite 101, hair reservations require 48-hour notice to transfer your retainer and accept Cash, Cash App, Venmo, Zelle and cards."
    ],
    "whoItsFor": [
      "Clients seeking low-maintenance luxury that only needs refreshing 2–3 times a year",
      "Brunettes wanting honey, caramel, or hazelnut dimension without harsh roots",
      "Anyone wanting modern lived-in blonde, bronde, or mushroom-brown aesthetic",
      "Clients transitioning away from high-maintenance traditional foil roots"
    ],
    "whatsIncluded": [
      "Artistic color consultation assessing face framing, skin undertones, and movement",
      "Freehand clay-lightener painting or teasy-light hybrid foil placement",
      "Root melt/shadow to guarantee a silky, seamless transition from natural root",
      "Custom toner/glaze for maximum shine and customized tonal balance",
      "Bond-strengthening deep treatment and signature round-brush blowout style"
    ],
    "aftercare": [
      "Wash hair in cool or lukewarm water to preserve toner vibrancy",
      "Use color-safe, sulfate-free shampoos and hydrating leave-in conditioners",
      "Schedule a toner and gloss appointment around 8 to 10 weeks to refresh shine",
      "Apply heat protectant serum prior to hot tool styling"
    ],
    "pricingDisclaimer": "Starting price includes full balayage lightening, root shadow, custom toner, and blowout style. Corrective color, previous box dye lifting, or extra length/density formulas are priced transparently upon consultation.",
    "faqs": [
      {
        "q": "How often do I need to touch up a balayage?",
        "a": "One of the greatest benefits of balayage is longevity. Most clients only need a full balayage session every 4 to 6 months, coming in for a quick 45-minute toner/gloss refresh at the 8-week mark."
      },
      {
        "q": "Can dark hair or black hair get balayage?",
        "a": "Yes! Balayage looks stunning on dark hair when painted with warm toffee, rich mocha, or caramel tones. If platinum blonde is your goal, it may take 2 sessions to lift safely without damage."
      },
      {
        "q": "Does balayage damage hair more than highlights?",
        "a": "Balayage is actually gentler because it rarely touches the root, uses open-air or gentle clay formulas with lower developer strength, and preserves much of your natural hair underneath."
      },
      {
        "q": "What is a root melt or root shadow in balayage?",
        "a": "A root melt feathers a demi-permanent tone matching your natural root over the lightened transition area, eliminating harsh stripes and guaranteeing a soft grow-out for 4 to 6 months."
      }
    ],
    "relatedSlugs": [
      "highlights",
      "gloss",
      "solid-one-tone",
      "womens-haircut"
    ],
    "imageUrl": "/services/catalog/balayage.webp"
  },
  {
    "slug": "gloss",
    "aliases": [
      "hair-gloss",
      "hair-toner",
      "glaze"
    ],
    "id": "gloss",
    "name": "Gloss",
    "category": "haircolor",
    "categoryLabel": "Hair Color",
    "priceLabel": "From $65",
    "startingAtPrice": 65,
    "durationMins": 60,
    "seoTitle": "Hair Gloss & Toner Refresh in San Marcos, CA | From $65",
    "seoDescription": "Acidic hair gloss & brass-neutralizing toner in San Marcos, CA from $65. Restore mirror shine, seal cuticles & refresh blonde or brunette color!",
    "targetKeywords": [
      "hair gloss san marcos ca",
      "hair toner san marcos",
      "shine treatment san marcos ca",
      "brassiness fix san marcos",
      "hair gloss vista ca",
      "hair toner vista",
      "shine treatment vista ca",
      "brassiness fix vista"
    ],
    "h1": "Hair Gloss, Toner & Radiance Treatment in San Marcos, CA",
    "overview": [
      "Restore brilliant mirror-like shine, neutralize unwanted yellow or orange tones, and seal your hair cuticles with a professional hair gloss at Glitz & Glamour Studio in San Marcos, CA. An acidic demi-permanent gloss is the ultimate secret weapon for vibrant, expensive-looking hair without committing to permanent color change.",
      "Over time, sun exposure, hard tap water, and heat styling strip your hair of shine and reveal underlying warm brassiness in lightened or natural hair. Our gloss treatment deposits sheer, translucent pigments that tone blonde, brunette, or red hair back to perfection while lowering hair pH to lock cuticles tight.",
      "Even if you don't color your hair, a clear gloss works as a smoothing laminate that tames frizz and boosts reflectivity for 4 to 6 weeks, starting at $65+ for a 60-minute refresh. Many San Marcos, CSUSM, and Vista guests add a gloss to a Women's Haircut ($65+) inside our calm Suite 101 salon on West San Marcos Blvd."
    ],
    "whoItsFor": [
      "Blondes dealing with brassy, yellow, or dull highlights between color sessions",
      "Brunettes losing richness or seeing washed-out orange/red undertones",
      "Anyone wanting high-wattage shine, softness, and reduced frizz for an upcoming event",
      "Clients looking for low-commitment color refreshes with zero damage"
    ],
    "whatsIncluded": [
      "Color audit and tonal selection (ash, pearl, beige, gold, copper, or crystal clear)",
      "Shampoo cleanse to prep hair shaft for optimal pigment absorption",
      "Acidic gloss formulation application applied evenly at the shampoo basin",
      "15–20 minute gentle timed processing",
      "Conditioning rinse, scalp massage, and sleek blowout styling"
    ],
    "aftercare": [
      "Use sulfate-free shampoo to preserve the demi-permanent pigment seal",
      "Rinse with cool water to keep hair cuticles locked shut and reflect maximum light",
      "Limit swimming in chlorinated pools without wet pre-conditioning",
      "Re-book gloss refreshes every 4 to 6 weeks"
    ],
    "pricingDisclaimer": "Base price covers gloss application and wash. Upgrades for intensive bond repair treatments or haircut trims are available at checkout.",
    "faqs": [
      {
        "q": "How long does a hair gloss last?",
        "a": "A hair gloss typically lasts 4 to 6 weeks, washing out gradually without any noticeable regrowth line."
      },
      {
        "q": "Will a gloss lighten my natural hair?",
        "a": "No. Demi-permanent glosses do not contain ammonia or heavy lifting agents; they only deposit tone and shine on existing levels."
      },
      {
        "q": "Can I get a clear gloss if I like my current hair color?",
        "a": "Yes! Clear gloss adds immense glass-like shine and cuticle smoothing without altering your hair color shade at all."
      },
      {
        "q": "Can a gloss be added to a haircut appointment?",
        "a": "Yes, pairing a gloss refresh with a Women's Haircut is one of our most popular combos for instant shine and brass control."
      }
    ],
    "relatedSlugs": [
      "balayage",
      "highlights",
      "solid-one-tone",
      "womens-haircut"
    ],
    "imageUrl": "/services/catalog/gloss.webp"
  },
  {
    "slug": "vivids",
    "aliases": [
      "vivid-hair-color",
      "fantasy-hair-color"
    ],
    "id": "vivids",
    "name": "Vivids",
    "category": "haircolor",
    "categoryLabel": "Hair Color",
    "priceLabel": "From $380",
    "startingAtPrice": 380,
    "durationMins": 240,
    "seoTitle": "Vivid & Fashion Hair Color in San Marcos, CA | Glitz",
    "seoDescription": "Custom vivid & fantasy hair color in San Marcos, CA. Bond-protected pre-lightening, vibrant pinks, blues, purples & color-lock care. Book online!",
    "targetKeywords": [
      "vivid hair color san marcos ca",
      "fashion hair color san marcos",
      "colorful hair san marcos ca",
      "hair dye specialist san marcos",
      "vivid hair color vista ca",
      "fashion hair color vista",
      "colorful hair vista ca",
      "hair dye specialist vista"
    ],
    "h1": "Vivid & Creative Fashion Hair Color in San Marcos, CA",
    "overview": [
      "Express your individuality with statement-making vivid hair color in San Marcos, CA at Glitz & Glamour Studio. From pastel blush pink, lilac, and lavender to neon green, electric cobalt blue, and rich emerald, Jojo crafts head-turning fantasy colors that maintain their vibrancy and leave your hair feeling soft and resilient.",
      "Achieving high-impact vivid colors is a meticulous two-step process: first, the hair is pre-lightened to a pale, clean blonde canvas using protective bond-builders. Next, highly concentrated direct dye pigments are saturated into the hair shaft and sealed to create rich, saturated, long-lasting hue saturation.",
      "Starting at $380+ for a 4-hour double-process transformation, every session includes cold-water maintenance education so bright pigments stay saturated for 4 to 8 weeks. Visit our private Suite 101 studio off CA-78 in San Marcos (48-hour retainer transfer notice applies to hair appointments)."
    ],
    "whoItsFor": [
      "Clients seeking bold fantasy shades like rose gold, violet, magenta, teal, or rainbow",
      "Anyone wanting peekaboo panels, split-dye tones, or full-head vivid saturation",
      "Creative spirits ready for high-fashion, custom-designed hair art",
      "Clients willing to commit to cold-water care for long-lasting vibrancy"
    ],
    "whatsIncluded": [
      "In-depth design consultation to choose exact color formulas, placement, and canvas goals",
      "Step 1: Gentle lightening to achieve clean pale-yellow canvas with bond protector",
      "Step 2: Custom multi-pigment direct dye application and artistic blending",
      "Cool-water color lock rinse, acidic seal conditioning, and blowout style",
      "Customized aftercare regimen instructions for longevity"
    ],
    "aftercare": [
      "Wash hair exclusively in ice-cold or very cool water to prevent direct dyes from bleeding",
      "Wash as infrequently as possible (1 to 2 times a week max) using dry shampoo in between",
      "Use dark towels when drying hair after washes to prevent color transfer",
      "Avoid hot styling tools without a silicone-free heat protectant"
    ],
    "pricingDisclaimer": "Vivid coloring requires double-process lightening and custom pigment formulation. Exact quote depends on whether virgin, dark, or pre-colored hair is being transformed.",
    "faqs": [
      {
        "q": "Do I have to bleach my hair to get vivid color?",
        "a": "Yes, direct vivid pigments are semi-permanent stains that require a light blonde base to show up bright and true to tone."
      },
      {
        "q": "How long do vivid colors last?",
        "a": "With cold water washing and sulfate-free color care, vivids typically last 4 to 8 weeks. Pastels fade quicker (3–4 weeks), while deep purples and blues last longest."
      },
      {
        "q": "Can I do a hidden or peekaboo vivid color?",
        "a": "Definitely! Hidden peekaboo panels underneath the crown let you enjoy bright colors when styled up while maintaining a natural look when worn down."
      },
      {
        "q": "Will vivid dye stain my pillowcases or clothes?",
        "a": "For the first 2–3 washes, slight color transfer can occur if hair is wet, so always dry hair thoroughly before bed and use a dark towel."
      }
    ],
    "relatedSlugs": [
      "creative-color",
      "balayage",
      "highlights",
      "womens-haircut"
    ],
    "imageUrl": "/services/catalog/vivids.webp"
  },
  {
    "slug": "creative-color",
    "aliases": [
      "creative-hair-color",
      "color-melt"
    ],
    "id": "creative-color",
    "name": "Creative Color",
    "category": "haircolor",
    "categoryLabel": "Hair Color",
    "priceLabel": "From $150",
    "startingAtPrice": 150,
    "durationMins": 150,
    "seoTitle": "Creative Hair Color & Melts in San Marcos, CA | $150+",
    "seoDescription": "Custom creative hair color, color melting & split dye in San Marcos, CA from $150. Multi-tonal placement & blowout at Glitz & Glamour. Book online!",
    "targetKeywords": [
      "creative hair color san marcos ca",
      "color melt san marcos",
      "split dye san marcos ca",
      "hair color specialist san marcos",
      "creative hair color vista ca",
      "color melt vista",
      "split dye vista ca",
      "hair color specialist vista"
    ],
    "h1": "Creative Hair Color & Color Melting in San Marcos, CA",
    "overview": [
      "If you are looking for custom hair color that breaks the mold, our Creative Color service in San Marcos, CA at Glitz & Glamour Studio is designed for you. This service encompasses bespoke artistic techniques including color melting, split dye, halo color, money-piece color contrasts, and multi-shade gradient blends.",
      "Color melting seamlessly blurs two, three, or more tones together so that no visible starting or stopping line can be detected. You get liquid dimension that transitions naturally from dark roots through rich mids into contrasting vibrant or golden ends.",
      "Starting at $150+ for targeted melts and accent placement (with pre-lightening quoted before mixing if needed), Jojo tailors each multi-tonal design to your haircut and undertone. Our quiet Suite 101 salon near Lake San Marcos and Twin Oaks Valley gives creative color clients unhurried one-on-one attention."
    ],
    "whoItsFor": [
      "Clients wanting color melting, split dye, neon money pieces, or prism color placement",
      "Anyone wanting a high-fashion, customized look beyond traditional highlights or balayage",
      "Clients transitioning between contrasting color stories",
      "Clients wanting dimensional tones that look striking in braids and updos"
    ],
    "whatsIncluded": [
      "Detailed creative consultation and color mapping sketch",
      "Sectioning and multi-bowl color formulations (foils, open air, or direct melts)",
      "Strategic application with feathered transitional blending",
      "Post-color acidic seal treatment to preserve tonal boundaries",
      "Invigorating wash, deep conditioner, and professional salon blowout"
    ],
    "aftercare": [
      "Use separate section washing if maintaining high-contrast split colors",
      "Wash in cool water with color-safe sulfate-free cleansers",
      "Avoid swimming in salt water or chlorine pools without leave-in barrier cream",
      "Book refresh appointments every 6 to 8 weeks to maintain crisp boundaries"
    ],
    "pricingDisclaimer": "Starting price applies to targeted creative accent color or simple color melts on pre-lightened hair. Full-head complex transformations requiring pre-lightening are quoted prior to service.",
    "faqs": [
      {
        "q": "What is a color melt?",
        "a": "A color melt blends multiple shades together so smoothly that they melt into each other without any noticeable lines or bands of color."
      },
      {
        "q": "Can I combine natural tones with vivid accents?",
        "a": "Yes! Combining deep natural brunette roots with a melted copper, rose gold, or violet mid-to-ends is one of our most popular creative color requests."
      },
      {
        "q": "How should I prepare for a creative color appointment?",
        "a": "Come with clean, dry hair free of heavy root touch-up sprays, and bring several photos showing the colors and placement styles you love."
      },
      {
        "q": "How do you prevent contrasting colors from bleeding together?",
        "a": "We use specialized color viscosity controllers, targeted foil barriers, and rapid cool-water rinse techniques to preserve crisp tonal boundaries."
      }
    ],
    "relatedSlugs": [
      "vivids",
      "balayage",
      "highlights",
      "gloss"
    ],
    "imageUrl": "/services/catalog/creative-color.webp"
  },
  {
    "slug": "womens-haircut",
    "aliases": [
      "women-s-haircut",
      "women-haircut"
    ],
    "id": "women-s-haircut",
    "name": "Women's Haircut",
    "category": "haircuts",
    "categoryLabel": "Haircuts",
    "priceLabel": "From $65",
    "startingAtPrice": 65,
    "durationMins": 60,
    "seoTitle": "Women's Haircut & Blowout in San Marcos, CA | From $65",
    "seoDescription": "Precision women's haircut, shampoo & signature blowout in San Marcos, CA from $65. Layers, curtain bangs & textured bobs at Glitz. Book online!",
    "targetKeywords": [
      "womens haircut san marcos ca",
      "women haircut san marcos",
      "haircut san marcos ca",
      "best hair stylist san marcos",
      "womens haircut vista ca",
      "women haircut vista",
      "haircut vista ca",
      "best hair stylist vista"
    ],
    "h1": "Precision Women's Haircut & Blowout in San Marcos, CA",
    "overview": [
      "Discover the difference a truly customized women's haircut makes at Glitz & Glamour Studio in San Marcos, CA, starting at $65+ for a full 60-minute session. Whether you want a crisp split-end trim, butterfly layers, curtain bangs, a French bob, or a full restyle, Jojo shapes every cut around your bone structure, hair density, and natural growth whorls.",
      "Your appointment begins with a consultation and relaxing shampoo plus conditioning scalp massage, followed by precision wet cutting for structural symmetry. After a signature round-brush blowout, Jojo finishes with dry texturizing and weight debulking so layers fall seamlessly without fighting your daily styling routine.",
      "Recommended every 6 to 8 weeks for short bobs or 8 to 12 weeks for longer lengths—and easily paired with a 60-minute Gloss ($65+)—haircuts take place inside Suite 101 at 935 W San Marcos Blvd near CSUSM and CA-78. Hair bookings require 48-hour notice for retainer transfers and accept Cash, Cash App, Venmo, Zelle and cards."
    ],
    "whoItsFor": [
      "Women seeking precision cuts that grow out beautifully and style easily at home",
      "Clients wanting modern face-framing layers, curtain bangs, textured lobs, or bobs",
      "Anyone needing split-end removal while preserving maximum hair length",
      "Women desiring a relaxing scalp massage and salon-quality blowout"
    ],
    "whatsIncluded": [
      "One-on-one lifestyle, face-shape, and hair texture consultation",
      "Relaxing shampoo cleanse and hydrating conditioning treatment with scalp massage",
      "Precision wet cutting for structural symmetry and length definition",
      "Signature round-brush blowout styling",
      "Dry detailing, weight debulking, and micro-texturizing for effortless movement"
    ],
    "aftercare": [
      "Schedule maintenance trims every 6 to 8 weeks for short bobs, or 8 to 12 weeks for long hair",
      "Use heat protectant sprays prior to using flat irons or curling wands",
      "Incorporate a nourishing hair oil into the mid-lengths and ends daily",
      "Sleep on a satin or silk pillowcase to prevent sleep friction and frizz"
    ],
    "pricingDisclaimer": "Starting price covers standard cut and blowout. Restyling extra-long, dense hair or dramatic transformation cuts from waist to pixie may include an additional fee.",
    "faqs": [
      {
        "q": "How often should women get their hair cut?",
        "a": "To maintain shape and eliminate split ends before they travel up the hair shaft, we recommend trims every 6 to 8 weeks for shorter styles, and every 8 to 12 weeks for long hair."
      },
      {
        "q": "Can you cut curtain bangs or face-framing layers?",
        "a": "Yes! Curtain bangs and contouring face-framing layers are two of our most requested haircut details."
      },
      {
        "q": "Is a blowout included with my haircut?",
        "a": "Yes, every women's haircut includes a full shampoo wash, conditioning scalp massage, and professional blowout style."
      },
      {
        "q": "Can I bring inspiration photos for my haircut?",
        "a": "Yes! Photos help us understand the length, fringe, and volume you love, which Jojo adapts to your hair texture and growth pattern before cutting."
      }
    ],
    "relatedSlugs": [
      "balayage",
      "highlights",
      "solid-one-tone",
      "gloss"
    ],
    "imageUrl": "/services/catalog/womens-haircut.webp"
  },
  {
    "slug": "kids-haircut-girls",
    "aliases": [
      "kids-haircut--girls-",
      "kids-girls-haircut",
      "girls-haircut"
    ],
    "id": "kids-haircut--girls-",
    "name": "Kids Haircut (Girls)",
    "category": "haircuts",
    "categoryLabel": "Haircuts",
    "priceLabel": "From $35",
    "startingAtPrice": 35,
    "durationMins": 40,
    "seoTitle": "Girls' Haircut in San Marcos, CA | Gentle Cuts $35+",
    "seoDescription": "Patient, tear-free girls' haircuts (12 & under) in San Marcos, CA from $35. Gentle detangling, trims, bangs & light styling at Glitz. Book online!",
    "targetKeywords": [
      "kids haircut girls san marcos ca",
      "girls haircut san marcos",
      "children haircut san marcos ca",
      "kids salon san marcos",
      "kids haircut girls vista ca",
      "girls haircut vista",
      "children haircut vista ca",
      "kids salon vista"
    ],
    "h1": "Girls' Haircut & Gentle Styling in San Marcos, CA",
    "overview": [
      "Make haircut day a fun, gentle, and tear-free experience with our Girls' Haircut service at Glitz & Glamour Studio in San Marcos, CA. We specialize in creating a calm, encouraging environment where children feel relaxed, comfortable, and excited to get their hair styled.",
      "Whether your daughter needs a seasonal split-end trim, cute bangs, an adorable bob, or long textured layers, Jojo works with gentle patience. We take extra care with detangling, using kid-safe detangling sprays and wide-tooth brushes to ensure zero pain.",
      "Starting at $35+ for ages 12 and under, every 40-minute visit ends with a light blowdry, braid, or soft curls in a quiet, distraction-free room. San Marcos, Twin Oaks Valley, and Vista families appreciate our easy front-door parking at 935 W San Marcos Blvd, Suite 101."
    ],
    "whoItsFor": [
      "Young girls and pre-teens needing gentle, patient trims or stylish school cuts",
      "Children sensitive to loud, chaotic salon environments who benefit from a calm, private room",
      "Parents wanting high-quality, symmetrical cuts for their children's photos and events",
      "Little ones getting their very first salon haircut"
    ],
    "whatsIncluded": [
      "Painless detangling with gentle leave-in conditioning spray",
      "Consultation with child and parent on desired length and bang styles",
      "Precision wet or dry haircut tailored to young hair textures",
      "Light blowdry styling with cute optional braid or gentle curls",
      "Positive encouragement and a fun, calm studio experience"
    ],
    "aftercare": [
      "Brush hair daily with a gentle detangling brush starting from ends upward",
      "Use kid-friendly leave-in conditioner to prevent tangles after swimming",
      "Tie hair in loose braids before bedtime to prevent morning tangles",
      "Schedule trims every 8 to 12 weeks to keep young hair healthy and split-free"
    ],
    "pricingDisclaimer": "Price applies to children 12 and under. Extra-long or thick hair requiring intensive detangling may be adjusted with prior parent notification.",
    "faqs": [
      {
        "q": "What age range is this service for?",
        "a": "This service is specifically designed for girls aged 12 and under."
      },
      {
        "q": "What if my child is nervous about haircuts?",
        "a": "Our studio is private and peaceful with no crowds or loud buzzers. We take our time, show the tools, and make the experience fun and relaxing."
      },
      {
        "q": "Can you cut bangs for little girls?",
        "a": "Yes! We trim neat, even blunt bangs, wispy bangs, or side-swept fringe that keep hair comfortably out of your child's eyes."
      },
      {
        "q": "Can parents sit right beside their child?",
        "a": "Yes, parents sit comfortably right beside the styling chair throughout the entire 40-minute appointment in our private suite."
      }
    ],
    "relatedSlugs": [
      "kids-haircut-boys",
      "womens-haircut",
      "manicure"
    ],
    "imageUrl": "/services/catalog/kids-haircut-girls.webp"
  },
  {
    "slug": "kids-haircut-boys",
    "aliases": [
      "kids-haircut--boys-",
      "kids-boys-haircut",
      "boys-haircut"
    ],
    "id": "kids-haircut--boys-",
    "name": "Kids Haircut (Boys)",
    "category": "haircuts",
    "categoryLabel": "Haircuts",
    "priceLabel": "From $35",
    "startingAtPrice": 35,
    "durationMins": 35,
    "seoTitle": "Boys' Haircut in San Marcos, CA | Kids' Cuts $35+",
    "seoDescription": "Calm, patient boys' haircuts (12 & under) in San Marcos, CA from $35. Quiet clippers, scissor trims & clean tapers in a private San Marcos suite!",
    "targetKeywords": [
      "kids haircut boys san marcos ca",
      "boys haircut san marcos",
      "toddler haircut san marcos ca",
      "kids barber san marcos",
      "kids haircut boys vista ca",
      "boys haircut vista",
      "toddler haircut vista ca",
      "kids barber vista"
    ],
    "h1": "Boys' Haircut & Precision Grooming in San Marcos, CA",
    "overview": [
      "Keep your boy looking handsome, tidy, and stylish with our specialized Boys' Haircut service at Glitz & Glamour Studio in San Marcos, CA. From classic crew cuts and side parts to trendy fades, textured crops, and surfer scissor trims, we deliver clean cuts with genuine warmth and patience.",
      "Many young boys dislike clippers because of noise or ticklish vibrations. Jojo uses quiet, kid-friendly clippers and gentle scissor techniques, moving at a pace that keeps young clients at ease throughout the appointment.",
      "Starting at $35+ for ages 12 and under, our crowd-free Suite 101 studio off CA-78 lets boys enjoy calm, one-on-one grooming with zero noisy barbershop distractions—finished with a light styling cream for school or family photos."
    ],
    "whoItsFor": [
      "Toddlers, young boys, and pre-teens (aged 12 and under) needing school or picture-day haircuts",
      "Boys who dislike noisy, fast-paced barbershops and need a patient, gentle stylist",
      "Parents wanting stylish, well-blended cuts rather than rushed buzzes",
      "First-time haircutters needing an encouraging, comfortable chair"
    ],
    "whatsIncluded": [
      "Friendly consultation with parent and child on favorite style and neckline",
      "Gentle clipper and scissor haircutting using quiet equipment",
      "Soft brush-down and clean neck taper",
      "Styling with light, water-soluble styling pomade or texture cream"
    ],
    "aftercare": [
      "Wash hair with mild shampoo to remove loose clippings after returning home",
      "Use a dime-sized amount of water-soluble pomade for daily styling",
      "Book trims every 4 to 6 weeks to keep lines clean for school and sports",
      "Brush hair regularly to train growth direction"
    ],
    "pricingDisclaimer": "Service rate applies to children 12 and under. Walk away with a clean, comfortable cut ready for school, sports, or family photos.",
    "faqs": [
      {
        "q": "How do you handle squirmy or ticklish toddlers?",
        "a": "We have years of patient experience with young children. We talk them through each step, move gently, and make the chair feel comfortable and safe."
      },
      {
        "q": "Can you do a fade on a young boy?",
        "a": "Yes, we do clean low, mid, and high fades on boys just like adult cuts, adjusted for their comfort level."
      },
      {
        "q": "Do I need to wash my son's hair beforehand?",
        "a": "Clean, dry hair free of heavy gel or hats is ideal so we can get right to cutting comfortably."
      },
      {
        "q": "Do you do scissor-only cuts if my child hates clippers?",
        "a": "Yes! We gladly perform 100% scissor cuts for children sensitive to clipper vibrations or motor sounds."
      }
    ],
    "relatedSlugs": [
      "kids-haircut-girls",
      "womens-haircut"
    ],
    "imageUrl": "/services/catalog/kids-haircut-boys.webp"
  },
  {
    "slug": "waxing-services",
    "aliases": [
      "waxing-service",
      "wax-services",
      "waxing-services-for-women",
      "brazilian",
      "brazilian-wax",
      "bikini-wax"
    ],
    "id": "waxing-services",
    "name": "Waxing Services",
    "category": "waxing",
    "categoryLabel": "Waxing",
    "priceLabel": "From $60",
    "startingAtPrice": 60,
    "durationMins": 45,
    "seoTitle": "Female Brazilian & Bikini Wax in San Marcos, CA | Glitz",
    "seoDescription": "Private female Brazilian & bikini waxing in San Marcos, CA from $60, plus underarm & facial hard-wax care at 935 W San Marcos Blvd. Book online!",
    "targetKeywords": [
      "waxing san marcos ca",
      "brazilian wax san marcos ca",
      "bikini wax san marcos",
      "waxing services",
      "waxing services near me",
      "waxing services for women",
      "waxing hair removal services",
      "professional waxing services",
      "wax services near me",
      "waxing salon near me",
      "waxing studio near me",
      "face waxing near me",
      "places that do brazilian waxing near me",
      "bikini wax services",
      "waxing near me prices",
      "book wax appointment",
      "brazilian wax vista ca",
      "waxing vista ca"
    ],
    "h1": "Female Brazilian, Bikini & Body Waxing in San Marcos, CA",
    "overview": [
      "Looking for private waxing services in San Marcos, CA? Glitz & Glamour Studio offers discreet hair removal for women in a calm, one-on-one suite: Female Brazilian and Bikini waxing ($60+), Underarm waxing ($20+), Sideburns ($15+), Eyebrow Wax & Shaping ($12+), and Upper Lip waxing ($10+). Every visit is performed privately by Jojo—never rushed and never handed off.",
      "We use low-temperature elastic hard wax that shrink-wraps coarse and fine hair cleanly from the root without tugging delicate skin, paired with antibacterial pre-wax cleansing, soothing post-wax balm, medical gloves, disposable table barriers, and strict single-use spatulas (zero double-dipping). For cleanest grip, let hair grow to 1/4 inch (about 2–3 weeks after shaving), and note we cannot wax clients using Accutane or Retin-A.",
      "Rebooking every 4 to 5 weeks keeps regrowth noticeably finer and softer. Open Monday–Sunday from 9:00 AM to 7:00 PM by appointment only (no walk-ins) at 935 W San Marcos Blvd, Suite 101 near CSUSM and CA-78, waxing bookings require 24-hour notice for retainer transfers and accept Cash, Cash App, Venmo, Zelle and cards."
    ],
    "whoItsFor": [
      "Women looking for a professional, private waxing salon near San Marcos and Vista",
      "First-time waxers who want a respectful, reassuring practitioner and a discreet room",
      "Clients tired of razor bumps, stubble, and ingrown hairs who want weeks of smooth skin",
      "Brides, travelers, and swimmers who want reliable waxing hair removal before an event or trip"
    ],
    "whatsIncluded": [
      "Brazilian & bikini waxing from $60: full bare, landing strip, or triangle",
      "Underarm waxing from $20",
      "Face waxing: eyebrow wax from $12, upper lip from $10, and sideburns from $15",
      "Antibacterial skin prep, premium elastic hard wax, and a soothing post-wax balm on every service",
      "Combine services in one visit: add face waxing to a Brazilian or underarm appointment"
    ],
    "aftercare": [
      "Avoid hot baths, saunas, steam rooms, swimming pools, and tanning for 24 hours after waxing",
      "Skip heavy makeup, fragranced lotions, and harsh scrubs on freshly waxed skin for 24 hours",
      "Begin gentle exfoliation about 72 hours later to help prevent ingrown hairs",
      "Rebook every 4 to 5 weeks, once hair is about 1/4 inch long, for the smoothest and finest regrowth"
    ],
    "pricingDisclaimer": "Prices shown are starting prices for women's waxing and are confirmed before we begin. Hair should be about 1/4 inch long (roughly 2 to 3 weeks after shaving) for best results.",
    "faqs": [
      {
        "q": "What waxing services do you offer for women?",
        "a": "We offer Brazilian and bikini waxing, underarm waxing, and face waxing including eyebrows, upper lip, and sideburns. Each is performed privately, one-on-one, with premium elastic hard wax at our San Marcos studio."
      },
      {
        "q": "Is there a waxing salon near me in San Marcos or Vista?",
        "a": "Yes. Glitz & Glamour Studio is a private waxing studio at 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078, minutes from Vista, Carlsbad, Escondido, and Oceanside."
      },
      {
        "q": "How much do waxing services cost?",
        "a": "Waxing starts at $10 for an upper lip, $12 for eyebrows, $15 for sideburns, $20 for underarms, and $60 for a Brazilian. Pricing is confirmed before your service begins."
      },
      {
        "q": "Are you open on Sundays and evenings?",
        "a": "Yes. We are open Monday through Sunday from 9:00 AM to 7:00 PM, by appointment, so you can book a waxing appointment on weekdays, evenings, and weekends."
      },
      {
        "q": "Is Brazilian and bikini waxing private and hygienic?",
        "a": "Absolutely. Every wax takes place in a private, discreet room with gloves at all times, single-use spatulas with zero double-dipping, and disposable table barriers."
      },
      {
        "q": "How do I book a waxing appointment?",
        "a": "Book online in under a minute on our booking page and choose your waxing service. You can combine several waxing services in one visit."
      },
      {
        "q": "How do I prepare for my first wax?",
        "a": "Let hair grow to about 1/4 inch (2 to 3 weeks after shaving), exfoliate gently the day before, skip lotions that day, and wear loose, breathable clothing to your appointment."
      }
    ],
    "relatedSlugs": [
      "eyebrow-wax",
      "underarm",
      "upper-lip",
      "sideburns"
    ],
    "imageUrl": "/services/catalog/waxing-services.webp"
  },
  {
    "slug": "upper-lip",
    "aliases": [
      "upper-lip-wax",
      "lip-wax"
    ],
    "id": "upper-lip",
    "name": "Upper Lip",
    "category": "waxing",
    "categoryLabel": "Waxing",
    "priceLabel": "From $10",
    "startingAtPrice": 10,
    "durationMins": 15,
    "seoTitle": "Upper Lip Waxing in San Marcos, CA | From $10 | Glitz",
    "seoDescription": "Quick, gentle upper lip waxing in San Marcos, CA from $10. Sensitive-skin hard wax & soothing aloe care at Glitz & Glamour Studio. Book online!",
    "targetKeywords": [
      "upper lip wax san marcos ca",
      "lip waxing san marcos",
      "facial waxing san marcos ca",
      "waxing salon san marcos",
      "upper lip wax vista ca",
      "lip waxing vista",
      "facial waxing vista ca",
      "waxing salon vista"
    ],
    "h1": "Gentle Upper Lip Waxing in San Marcos, CA",
    "overview": [
      "Achieve smooth, silky, peach-fuzz-free skin with gentle upper lip waxing at Glitz & Glamour Studio in San Marcos, CA. Unwanted hair on the upper lip can cause makeup to cake and create shadows in bright light. Our quick, hygienic waxing service removes fine vellus hairs and coarser strands directly from the root for weeks of flawless smoothness.",
      "We use premium, low-temperature hard and soft waxes formulated specifically for sensitive facial skin. The wax adheres strictly to hair shafts rather than pulling on delicate skin layers, dramatically reducing redness, irritation, and discomfort.",
      "Starting at $10+ for a 15-minute visit, every session begins with antiseptic cleansing and finishes with cooling botanical aloe and chamomile lotion—making it easy to bundle with Eyebrow Wax ($12+) or Sideburns ($15+) at Suite 101 on West San Marcos Blvd."
    ],
    "whoItsFor": [
      "Anyone wanting to remove fine peach fuzz or dark hair from the upper lip area",
      "Clients looking for smoother foundation and lipstick application",
      "Anyone with sensitive facial skin seeking gentle, professional waxing",
      "Clients looking for a fast, affordable add-on during brow or facial sessions"
    ],
    "whatsIncluded": [
      "Pre-wax skin sanitization and gentle oil barrier application",
      "Application of gentle, low-temperature facial wax",
      "Quick, low-pain removal targeting hair straight from the follicle",
      "Soothing post-wax tea tree and aloe vera calming treatment"
    ],
    "aftercare": [
      "Avoid touching the freshly waxed area with unwashed hands to prevent pore congestion",
      "Skip heavy foundation, concealers, or powder on the upper lip for 12 to 24 hours",
      "Avoid active ingredients (retinol, AHAs, BHAs, vitamin C) for 48 hours post-wax",
      "Apply SPF 30+ to protect sensitive new skin from sun hyperpigmentation"
    ],
    "pricingDisclaimer": "Price covers complete upper lip area. Can easily be combined with Eyebrow Wax or Sideburn Wax for a complete facial refresh.",
    "faqs": [
      {
        "q": "Will waxing my upper lip make hair grow back thicker or darker?",
        "a": "No, that is a common myth. Waxing weakens the hair follicle over time, causing regrowth to become finer, softer, and sparser."
      },
      {
        "q": "How long does upper lip waxing last?",
        "a": "Most clients remain completely hair-free for 3 to 4 weeks depending on personal hair growth cycles."
      },
      {
        "q": "What should I avoid after an upper lip wax?",
        "a": "Avoid touching the area with unwashed hands, heavy makeup, and direct sun exposure or harsh retinoids for 24 hours."
      },
      {
        "q": "Can I get waxed if I am using retinol or Retin-A?",
        "a": "We cannot wax clients using Accutane, Retin-A, or other skin-thinning medications because waxing can lift sensitized skin. Please let Jojo know about any prescription skincare before your appointment at 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078."
      }
    ],
    "relatedSlugs": [
      "eyebrow-wax",
      "sideburns",
      "basic-facial",
      "mini-facial"
    ],
    "imageUrl": "/services/catalog/upper-lip.webp"
  },
  {
    "slug": "eyebrow-wax",
    "aliases": [
      "brow-wax",
      "eyebrow-shaping",
      "brow-waxing"
    ],
    "id": "eyebrow-wax",
    "name": "Eyebrow Wax",
    "category": "waxing",
    "categoryLabel": "Waxing",
    "priceLabel": "From $12",
    "startingAtPrice": 12,
    "durationMins": 20,
    "seoTitle": "Eyebrow Wax & Shaping in San Marcos, CA | From $12",
    "seoDescription": "Precision eyebrow waxing & custom arch mapping in San Marcos, CA from $12. Gentle sensitive-skin wax & tweezing at Glitz & Glamour. Book online!",
    "targetKeywords": [
      "eyebrow wax san marcos ca",
      "eyebrow shaping san marcos",
      "brow waxing san marcos ca",
      "waxing san marcos",
      "eyebrow wax vista ca",
      "eyebrow shaping vista",
      "brow waxing vista ca",
      "waxing vista"
    ],
    "h1": "Precision Eyebrow Waxing & Shaping in San Marcos, CA",
    "overview": [
      "Frame your eyes cleanly with precision eyebrow waxing and custom brow mapping at Glitz & Glamour Studio in San Marcos, CA, starting at $12+ for a dedicated 20-minute session. Every brow appointment starts with a face-to-face chat about whether you want a subtle tidy-up, balanced symmetry, or an arch-regrowth plan.",
      "Jojo maps your natural brow architecture—aligning the inner start point with your nasal bridge, positioning the arch peak over the outer iris, and tapering the tail cleanly—before applying sensitive-skin, low-temperature elastic hard wax with single-use applicators. Precision hand tweezing and micro-scissor trimming refine every stray hair so arches look natural, never over-thinned.",
      "Add Upper Lip ($10+) or Sideburns ($15+) in the same private visit at 935 W San Marcos Blvd, Suite 101 near CSUSM, Lake San Marcos, and CA-78. Please inform Jojo of any Retin-A, Accutane, or prescription retinoid use beforehand (tweezing is offered when wax is contraindicated); bookings require 24-hour notice for retainer transfers and accept Cash, Cash App, Venmo, Zelle and cards."
    ],
    "whoItsFor": [
      "Anyone needing clean-up of stray hairs and definition of their natural eyebrow arch",
      "Clients wanting facial brow-mapping symmetry tailored to their bone structure",
      "CSUSM students, locals, and North County guests seeking neat brow grooming in a private room",
      "Clients recovering over-plucked brows who want a guided regrowth outline"
    ],
    "whatsIncluded": [
      "Brow consultation and 3-point facial symmetry mapping (start, arch peak, and tail taper)",
      "Pre-wax skin cleanse and protective oil barrier for sensitive brow-bone skin",
      "Gentle low-temperature elastic hard wax along upper/lower perimeters and center bridge",
      "Fine-point hand tweezing and micro-scissor trimming to refine the agreed brow shape",
      "Cooling aloe/rosewater post-wax balm and brow brush-through finish"
    ],
    "aftercare": [
      "Avoid touching or scratching newly waxed brow skin for 12 hours",
      "Skip brow powders, pomades, or pencils until the following morning",
      "Refrain from sunbathing, tanning beds, or saunas for 24 hours",
      "Re-book your shaping appointment every 3 to 4 weeks to maintain clean contours"
    ],
    "pricingDisclaimer": "Price covers both eyebrows, brow mapping, shaping, tweezing, trimming, and soothing post-care.",
    "faqs": [
      {
        "q": "How does brow mapping work during my eyebrow wax?",
        "a": "Jojo measures your natural inner bridge start, outer-iris arch peak, and outer-corner tail angle before placing a drop of wax, ensuring both brows stay balanced without over-thinning."
      },
      {
        "q": "How often should I get my eyebrows waxed?",
        "a": "Every 3 to 4 weeks is the ideal interval to maintain clean contours without losing your defined arch."
      },
      {
        "q": "Can I get my eyebrows waxed if I use Retin-A or Accutane?",
        "a": "We cannot wax clients using Accutane, Retin-A, or other skin-thinning medications; tell Jojo beforehand so we can safely shape your brows with precision tweezing and trimming instead."
      },
      {
        "q": "Can I bundle eyebrow waxing with upper lip or facial appointments?",
        "a": "Yes! Eyebrow Wax ($12+) pairs easily with Upper Lip ($10+), Sideburns ($15+), or a Mini/Basic Facial. Appointments require 24-hour notice to transfer your retainer and accept Cash, Cash App, Venmo, Zelle and cards."
      }
    ],
    "relatedSlugs": [
      "upper-lip",
      "sideburns",
      "waxing-services",
      "mini-facial"
    ],
    "imageUrl": "/services/catalog/eyebrow-wax.webp"
  },
  {
    "slug": "underarm",
    "aliases": [
      "underarm-wax",
      "armpit-wax"
    ],
    "id": "underarm",
    "name": "Underarm",
    "category": "waxing",
    "categoryLabel": "Waxing",
    "priceLabel": "From $20",
    "startingAtPrice": 20,
    "durationMins": 20,
    "seoTitle": "Underarm Waxing in San Marcos, CA | From $20 | Glitz",
    "seoDescription": "Gentle hard-wax underarm waxing in San Marcos, CA from $20. Ditch razor bumps & dark shadow for 3–4 weeks of smooth skin at Glitz. Book online!",
    "targetKeywords": [
      "underarm wax san marcos ca",
      "armpit waxing san marcos",
      "body waxing san marcos ca",
      "waxing salon san marcos",
      "underarm wax vista ca",
      "armpit waxing vista",
      "body waxing vista ca",
      "waxing salon vista"
    ],
    "h1": "Gentle Underarm Waxing in San Marcos, CA",
    "overview": [
      "Ditch the daily razor burn, dark stubble shadows, and painful ingrown hairs with professional underarm waxing at Glitz & Glamour Studio in San Marcos, CA. Shaving cuts hair blunt at the surface, creating prickly regrowth within twenty-four hours. Waxing pulls the hair completely from the follicle, providing up to four weeks of silky smoothness.",
      "Because underarm hair grows in multiple swirling directions, shaving often causes irritation. Jojo uses premium blue hard wax that shrink-wraps the hairs without sticking to the delicate underarm skin, ensuring maximum comfort and 100% hair clearance.",
      "Starting at $20+ for a quick 20-minute visit, consistent waxing makes underarm regrowth noticeably finer while fading dark razor shadow. Easy to add onto a Brazilian or brow appointment inside Suite 101 at 935 W San Marcos Blvd near CSUSM and Lake San Marcos."
    ],
    "whoItsFor": [
      "Anyone frustrated by daily razor stubble, razor bumps, and underarm hyperpigmentation",
      "Active individuals, gym goers, and swimmers wanting long-lasting underarm hygiene",
      "Clients with sensitive underarm skin prone to shaving irritation",
      "Vacationers wanting hassle-free smooth underarms for weeks"
    ],
    "whatsIncluded": [
      "Cleansing and sanitizing pre-wax wipe to remove deodorant and natural oils",
      "Talc-free powder barrier to protect the moisture-sensitive underarm skin",
      "Application of flexible hard wax targeting multi-directional hair patterns",
      "Swift removal with gentle pressure to eliminate sensation",
      "Post-wax soothing antiseptic lotion to prevent bacteria and ingrowns"
    ],
    "aftercare": [
      "Avoid chemical antiperspirants or heavy deodorants for 24 hours (use soothing organic oils instead)",
      "Wear loose, breathable cotton tops to prevent fabric friction against underarms",
      "Avoid intense workouts, hot tubs, saunas, and steam rooms for 24 hours",
      "Gently exfoliate underarms 2–3 times a week starting on day 3 to prevent ingrowns"
    ],
    "pricingDisclaimer": "Base price covers both underarms. Hair should be at least grain-of-rice length (roughly 2 weeks of no shaving) for best results.",
    "faqs": [
      {
        "q": "How long does hair need to be for an underarm wax?",
        "a": "Hair should be approximately 1/4 inch long (about the length of a grain of rice), typically achieved with 10–14 days of no shaving."
      },
      {
        "q": "Can I wear deodorant after my underarm wax?",
        "a": "We recommend skipping deodorant or antiperspirant for 24 hours post-wax to keep pores clear and avoid stinging. A natural soothing oil can be used instead."
      },
      {
        "q": "Does underarm waxing hurt?",
        "a": "Because we use specialized hard wax that only grips the hair and not the skin, discomfort is minimal and lasts only a split second."
      },
      {
        "q": "Does waxing lighten dark underarms?",
        "a": "Yes! Waxing removes dead surface skin and eliminates the dark subsurface stubble shadow left behind by daily shaving."
      }
    ],
    "relatedSlugs": [
      "waxing-services",
      "eyebrow-wax",
      "upper-lip"
    ],
    "imageUrl": "/services/catalog/underarm.webp"
  },
  {
    "slug": "sideburns",
    "aliases": [
      "sideburns-wax",
      "sideburn-wax"
    ],
    "id": "sideburns",
    "name": "Sideburns",
    "category": "waxing",
    "categoryLabel": "Waxing",
    "priceLabel": "From $15",
    "startingAtPrice": 15,
    "durationMins": 15,
    "seoTitle": "Sideburn Facial Waxing in San Marcos, CA | From $15",
    "seoDescription": "Clean, gentle sideburn waxing in San Marcos, CA from $15. Smooth facial contours & soothing post-wax balm in a private San Marcos suite. Book now!",
    "targetKeywords": [
      "sideburns wax san marcos ca",
      "facial hair waxing san marcos",
      "hairline wax san marcos ca",
      "waxing san marcos",
      "sideburns wax vista ca",
      "facial hair waxing vista",
      "hairline wax vista ca",
      "waxing vista"
    ],
    "h1": "Clean Sideburns Waxing in San Marcos, CA",
    "overview": [
      "Define your facial profile and enjoy silky, hair-free skin with professional sideburn waxing at Glitz & Glamour Studio in San Marcos, CA. Coarse or dark sideburn hair can detract from updos, ponytails, and makeup application. Our quick waxing treatment creates a clean, natural contour along the jaw and hairline.",
      "Jojo customizes the wax application to blend seamlessly with your natural hairline, avoiding an artificial or sharp cut-off look. We use soothing, low-temperature strip or hard wax enriched with calming botanical agents to protect delicate facial skin.",
      "Starting at $15+ for a discreet 15-minute session, sideburn waxing leaves cheeks silky for blush and contour application—and pairs seamlessly with Eyebrow Wax ($12+) or Upper Lip ($10+) at our private West San Marcos Blvd studio."
    ],
    "whoItsFor": [
      "Clients with dark or noticeable sideburn hair wishing for a sleeker facial profile",
      "Anyone wearing updos, high ponytails, or short hairstyles desiring clean hairline boundaries",
      "Clients wanting smoother makeup blending across the cheekbones and jaw",
      "Women wanting a clean, feminine perimeter without daily shaving"
    ],
    "whatsIncluded": [
      "Hairline assessment to create a natural, flattering boundary",
      "Pre-wax cleansing to eliminate makeup and skin oils",
      "Precision hard wax application",
      "Gentle removal and soothing tea tree/aloe vera calm application"
    ],
    "aftercare": [
      "Keep hands off the freshly waxed sideburn area to prevent bacteria entry",
      "Avoid heavy contour creams or foundation on the temples for 24 hours",
      "Do not apply active acids or retinoids to the hairline for 48 hours",
      "Re-book every 3 to 5 weeks to maintain clean hairline contours"
    ],
    "pricingDisclaimer": "Price covers both sideburn areas. Can easily be combined with Upper Lip or Eyebrow Wax.",
    "faqs": [
      {
        "q": "Will sideburn waxing cause breakouts?",
        "a": "We use non-comedogenic pre- and post-wax products that cleanse and soothe pores. We advise keeping hands off the freshly waxed area for 24 hours to prevent bacteria transfer."
      },
      {
        "q": "How often should I wax my sideburns?",
        "a": "Every 3 to 5 weeks is standard for maintaining a smooth, blended hairline."
      },
      {
        "q": "Does it pull on the hair on my head?",
        "a": "No, we carefully clip and secure your head hair away, ensuring only the intended facial fuzz is waxed."
      },
      {
        "q": "Will sideburn hair grow back prickly like shaving?",
        "a": "No, waxing pulls hair from the root, so regrowth emerges with a soft, tapered tip rather than blunt razor stubble."
      }
    ],
    "relatedSlugs": [
      "upper-lip",
      "eyebrow-wax",
      "basic-facial",
      "mini-facial"
    ],
    "imageUrl": "/services/catalog/sideburns.webp"
  },
  {
    "slug": "mini-facial",
    "aliases": [
      "mini-facials",
      "express-facial"
    ],
    "id": "mini-facial",
    "name": "Mini Facial",
    "category": "facials",
    "categoryLabel": "Facials",
    "priceLabel": "From $30",
    "startingAtPrice": 30,
    "durationMins": 30,
    "seoTitle": "Express Mini Facial in San Marcos, CA | From $30 | Glitz",
    "seoDescription": "Refreshing 30-minute Express Mini Facial in San Marcos, CA from $30. Double cleanse, enzyme polish, custom mask & instant glow. Book online today!",
    "targetKeywords": [
      "mini facial san marcos ca",
      "express facial san marcos",
      "quick facial san marcos ca",
      "skin glow san marcos",
      "mini facial vista ca",
      "express facial vista",
      "quick facial vista ca",
      "skin glow vista"
    ],
    "h1": "Express Mini Facial & Skin Refresh in San Marcos, CA",
    "overview": [
      "Pressed for time but craving radiant, glowing skin? Our 30-minute Express Mini Facial at Glitz & Glamour Studio in San Marcos, CA is the perfect lunch-break skin reset. Designed to refresh dull, fatigued skin without downtime or post-treatment redness, this targeted facial delivers immediate hydration and luminosity.",
      "The session begins with a double cleanse to melt away makeup, SPF, and surface pollutants, followed by a gentle enzymatic or botanical scrub that buffs away flaky dead cells. A customized soothing treatment mask infuses active vitamins and hyaluronic acid deep into the epidermis.",
      "Starting at $30+ for a 30-minute refresh, we finish with antioxidant serum, eye cream, barrier moisturizer, and broad-spectrum SPF—ideal for CSUSM students and busy San Marcos commuters right off Highway 78 before dinner or events."
    ],
    "whoItsFor": [
      "Busy professionals needing quick, impactful skincare during lunch or between errands",
      "Clients wanting a luminous boost before a special dinner or event",
      "First-timers wanting a gentle introduction to professional facial treatments",
      "Teens or young adults establishing their first skincare routine"
    ],
    "whatsIncluded": [
      "Deep double cleanse with botanical facial cleansers",
      "Gentle exfoliating scrub to lift dull surface skin cells",
      "Custom treatment mask tailored to your skin type (hydrating, soothing, or clarifying)",
      "Warm aromatherapy steamed towel removal",
      "Serum infusion, eye hydration cream, and protective moisturizer with SPF"
    ],
    "aftercare": [
      "Drink plenty of water to support cellular hydration from within",
      "Avoid touching your face or applying heavy pore-clogging makeup for the rest of the day",
      "Reapply broad-spectrum sunscreen if spending time outdoors",
      "Book every 2 to 3 weeks for sustained radiant skin maintenance"
    ],
    "pricingDisclaimer": "Base price covers express 30-minute treatment. Does not include pore extractions (see our Deep Cleansing + Extraction Facial for pore clearing).",
    "faqs": [
      {
        "q": "Does the mini facial include extractions?",
        "a": "To keep the service within 30 minutes and avoid post-treatment redness, extractions are not included in the Mini Facial. If you need blackhead clearing, we recommend our Deep Cleansing + Extraction Facial."
      },
      {
        "q": "Can I wear makeup after a mini facial?",
        "a": "Yes! Because the mini facial is gentle and non-invasive, you can apply makeup immediately, though most clients love their natural dewy glow and go bare-faced."
      },
      {
        "q": "How often can I get a mini facial?",
        "a": "Because it is gentle and restorative, you can receive a mini facial every 2 to 3 weeks to maintain skin hydration and radiance."
      },
      {
        "q": "Is the mini facial good for all skin types?",
        "a": "Yes, we tailor the cleansers, scrubs, and masks whether your skin is dry, oily, sensitive, or combination, with zero downtime."
      }
    ],
    "relatedSlugs": [
      "basic-facial",
      "deep-cleansing-extraction-facial",
      "anti-aging-and-enzyme-facial",
      "eyebrow-wax"
    ],
    "imageUrl": "/services/catalog/mini-facial.webp"
  },
  {
    "slug": "basic-facial",
    "aliases": [
      "custom-facial",
      "signature-facial"
    ],
    "id": "basic-facial",
    "name": "Basic Facial",
    "category": "facials",
    "categoryLabel": "Facials",
    "priceLabel": "From $75",
    "startingAtPrice": 75,
    "durationMins": 60,
    "seoTitle": "Custom Classic Facial in San Marcos, CA | From $75",
    "seoDescription": "Personalized 60-minute Basic Facial in San Marcos, CA from $75. Warm steam, gentle exfoliation, lymphatic massage & custom mask. Book online today!",
    "targetKeywords": [
      "basic facial san marcos ca",
      "custom facial san marcos",
      "facial spa san marcos ca",
      "skincare san marcos ca",
      "basic facial vista ca",
      "custom facial vista",
      "facial spa vista ca",
      "skincare vista ca"
    ],
    "h1": "Custom Nourishing Facial in San Marcos, CA",
    "overview": [
      "Nourish your skin and melt away tension with our signature Custom Basic Facial at Glitz & Glamour Studio in San Marcos, CA. This comprehensive 60-minute facial is personalized to your skin's unique condition—whether you are dealing with dehydration, uneven texture, environmental sensitivity, or early fatigue.",
      "Jojo performs a comprehensive skin diagnostic, selecting tailored serums and botanicals. Warm facial steam softens the skin and opens pores while a gentle enzymatic exfoliation sweeps away dead keratin. A relaxing lymphatic facial massage stimulates circulation, drains puffiness, and oxygenates facial muscles.",
      "Starting at $75+ for 60 minutes of restorative care, your treatment mask pairs with a soothing neck and shoulder massage inside our peaceful Suite 101 treatment room near Lake San Marcos and Twin Oaks Valley—leaving you calm, hydrated, and glowing."
    ],
    "whoItsFor": [
      "Anyone wanting deep relaxation combined with clinical-level skin nourishment",
      "Clients with dry, dehydrated, dull, or combination skin needing balance",
      "Clients wanting regular monthly maintenance to keep their complexion clear and youthful",
      "Individuals with sensitive skin or rosacea needing soothing barrier repair"
    ],
    "whatsIncluded": [
      "Personalized skin analysis and lifestyle consultation",
      "Aromatherapy warm steam double cleanse",
      "Gentle enzymatic exfoliation and warm towel compress",
      "Relaxing lymphatic drainage face, neck, and decollete massage",
      "Targeted nutrient-rich mask (calming, brightening, or hydrating)",
      "Infusion of peptide serums, eye cream, rich moisturizer, and SPF"
    ],
    "aftercare": [
      "Skip heavy cardio, saunas, and hot tubs for 24 hours to keep active serums working",
      "Avoid harsh physical face scrubs or chemical peels for 5 to 7 days",
      "Apply SPF 30+ daily and moisturize morning and evening",
      "Schedule follow-up sessions every 4 to 6 weeks to support your skin's renewal cycle"
    ],
    "pricingDisclaimer": "Price covers full 60-minute customized facial. Focused pore extractions can be incorporated or upgraded to our Deep Cleansing Facial.",
    "faqs": [
      {
        "q": "How often should I get a custom facial?",
        "a": "A professional facial every 4 to 6 weeks matches your skin's natural 28-day cellular turnover cycle, ensuring consistently glowing, clear skin."
      },
      {
        "q": "Is this facial safe for sensitive skin or rosacea?",
        "a": "Yes! We formulate with gentle, fragrance-free, calming botanical ingredients like chamomile, green tea, and calendula to calm sensitive or reactive skin."
      },
      {
        "q": "What should I do after my facial?",
        "a": "Drink plenty of water, avoid heavy sweating or saunas for 24 hours, and enjoy your hydrated, glowing complexion."
      },
      {
        "q": "Does the basic facial include a massage?",
        "a": "Yes! It includes a relaxing lymphatic drainage massage across the face, neck, and décolleté while your custom mask works."
      }
    ],
    "relatedSlugs": [
      "mini-facial",
      "deep-cleansing-extraction-facial",
      "anti-aging-and-enzyme-facial",
      "eyebrow-wax"
    ],
    "imageUrl": "/services/catalog/basic-facial.webp"
  },
  {
    "slug": "deep-cleansing-extraction-facial",
    "aliases": [
      "deep-cleansing---extraction-facial",
      "deep-cleansing-facial",
      "acne-facial"
    ],
    "id": "deep-cleansing---extraction-facial",
    "name": "Deep Cleansing + Extraction Facial",
    "category": "facials",
    "categoryLabel": "Facials",
    "priceLabel": "From $85",
    "startingAtPrice": 85,
    "durationMins": 75,
    "seoTitle": "Deep Cleansing Extraction Facial San Marcos, CA | $85+",
    "seoDescription": "75-minute Deep Cleansing + Extraction Facial in San Marcos, CA from $85. Clear blackheads & clogged pores with ultrasonic & high-frequency care!",
    "targetKeywords": [
      "deep cleansing facial san marcos ca",
      "facial extractions san marcos",
      "acne facial san marcos ca",
      "pore cleansing san marcos",
      "deep cleansing facial vista ca",
      "facial extractions vista",
      "acne facial vista ca",
      "pore cleansing vista"
    ],
    "h1": "Deep Cleansing & Extraction Facial in San Marcos, CA",
    "overview": [
      "Purify congested skin and clear stubborn blackheads with our 75-minute Deep Cleansing + Extraction Facial at Glitz & Glamour Studio in San Marcos, CA, starting at $85+. Designed for breakout-prone, oily, and congested skin, this corrective facial combines a salicylic/glycolic double cleanse, warm herbal ozone steam, and ultrasonic skin scrubbing to loosen deep sebum impactions before extractions.",
      "Jojo performs careful, hygienic manual extractions using sterile tools and proper skin-tautening angles to clear clogged pores without bruising or scarring, followed immediately by antibacterial high-frequency ozone wand therapy to neutralize P. acnes bacteria and calm redness. A purifying clay or zinc mask and oil-free barrier serum finish the reset.",
      "For optimal clearing, pause Retin-A/retinoids, AHAs, and BHAs 3–5 days beforehand (certain active peels cannot be performed while taking Accutane) and rebook every 3 to 4 weeks until pores stay clear. Facial reservations at 935 W San Marcos Blvd, Suite 101 (near CSUSM and CA-78) are appointment-only, require 24-hour notice for retainer transfers, and accept Cash, Cash App, Venmo, Zelle and cards."
    ],
    "whoItsFor": [
      "Clients struggling with blackheads, clogged pores, acne congestion, or milia",
      "Oily or combination skin types prone to breakouts and excess shine",
      "Anyone wanting a thorough, clinical-grade pore purge and skin detox",
      "Teens and adults struggling with maskne or hormonal breakouts"
    ],
    "whatsIncluded": [
      "In-depth pore and skin condition audit",
      "Purifying salicylic/glycolic double cleanse under ozone steam",
      "Ultrasonic skin scrubber exfoliation to dislodge surface sebum",
      "Meticulous, hygienic manual extractions of blackheads and whiteheads",
      "High-frequency antibacterial ozone wand therapy to eliminate bacteria and reduce redness",
      "Cooling soothing mask, pore-minimizing toner, and oil-free hydrating barrier serum"
    ],
    "aftercare": [
      "Sleep on a fresh, clean pillowcase the night of your treatment",
      "Do not pick, squeeze, or touch treated pores with bare fingers",
      "Avoid makeup, intense sweating, or hot saunas for 24 hours",
      "Apply a gentle, non-comedogenic sunscreen and light oil-free moisturizer daily"
    ],
    "pricingDisclaimer": "Price covers full 75-minute treatment including comprehensive extractions and high-frequency therapy. No hidden fees.",
    "faqs": [
      {
        "q": "Do extractions leave marks or scars on my skin?",
        "a": "No. When performed professionally on properly softened skin, extractions are clean and safe. Our high-frequency wand speeds up healing and prevents scarring."
      },
      {
        "q": "Will my face be red after extractions?",
        "a": "Mild localized redness is normal for a few hours, but our cooling masks and high-frequency treatment quickly soothe inflammation so skin looks calm by evening."
      },
      {
        "q": "How often should I get a deep cleansing facial?",
        "a": "For acne-prone or congested skin, every 3 to 4 weeks until the skin clears is recommended, transitioning to monthly maintenance afterward."
      },
      {
        "q": "What is high-frequency wand therapy?",
        "a": "High-frequency utilizes a gentle electrical current to oxygenate the skin, destroying acne-causing bacteria and accelerating post-extraction healing."
      }
    ],
    "relatedSlugs": [
      "basic-facial",
      "anti-aging-and-enzyme-facial",
      "mini-facial"
    ],
    "imageUrl": "/services/catalog/deep-cleansing-extraction-facial.webp"
  },
  {
    "slug": "anti-aging-and-enzyme-facial",
    "aliases": [
      "anti-aging---enzyme-facial",
      "anti-aging-facial",
      "enzyme-facial"
    ],
    "id": "anti-aging---enzyme-facial",
    "name": "Anti-Aging & Enzyme Facial",
    "category": "facials",
    "categoryLabel": "Facials",
    "priceLabel": "From $100",
    "startingAtPrice": 100,
    "durationMins": 75,
    "seoTitle": "Anti-Aging & Enzyme Facial in San Marcos, CA | $100+",
    "seoDescription": "75-minute Anti-Aging & Enzyme Facial in San Marcos, CA from $100. Fruit enzyme resurfacing, firming peptides & red LED rejuvenation. Book online!",
    "targetKeywords": [
      "anti aging facial san marcos ca",
      "enzyme facial san marcos",
      "skin rejuvenation san marcos ca",
      "collagen facial san marcos",
      "anti aging facial vista ca",
      "enzyme facial vista",
      "skin rejuvenation vista ca",
      "collagen facial vista"
    ],
    "h1": "Anti-Aging & Enzyme Resurfacing Facial in San Marcos, CA",
    "overview": [
      "Turn back the clock and restore radiant, youthful elasticity with our Anti-Aging & Enzyme Facial at Glitz & Glamour Studio in San Marcos, CA. As we age, cellular renewal slows, leading to fine lines, loss of firmness, hyperpigmentation, and a lackluster complexion. This corrective treatment harnesses active fruit enzymes (papaya, pineapple, pumpkin) to dissolve dead surface protein bonds gently without harsh peeling.",
      "Following enzymatic resurfacing, we infuse the skin with potent peptide complexes, stable vitamin C, and multi-weight hyaluronic acid that penetrate deep into the dermal matrix. An invigorating lifting facial massage stimulates collagen synthesis and tones facial contours.",
      "Starting at $100+ for 75 minutes, the session concludes with a firming collagen mask and red-light LED therapy for visibly plumper, brighter skin with zero peeling downtime. Quietly tucked inside Suite 101 on West San Marcos Blvd near Lake San Marcos, appointments require 24-hour retainer notice and accept Cash, Cash App, Venmo, Zelle and cards."
    ],
    "whoItsFor": [
      "Clients noticing fine lines, sun damage, age spots, or loss of skin elasticity",
      "Anyone wanting powerful skin resurfacing without the peeling downtime of chemical peels",
      "Mature or sun-exposed skin seeking deep collagen hydration and firming",
      "Clients wanting youthful, lifted skin before weddings, galas, or family reunions"
    ],
    "whatsIncluded": [
      "Skin aging assessment and cellular barrier evaluation",
      "Nourishing antioxidant oil and milk double cleanse",
      "Active fruit enzyme exfoliation under warm steam to melt dull protein bonds",
      "Collagen-stimulating lift and contour facial massage",
      "Targeted firming peptide ampoule infusion with red-light photon therapy",
      "Anti-aging collagen biocellulose mask, rich restorative cream, and broad-spectrum protection"
    ],
    "aftercare": [
      "Wear broad-spectrum SPF 30+ daily without exception (enzymes leave new fresh cells exposed)",
      "Keep skin thoroughly hydrated with hyaluronic acid and ceramide creams morning and night",
      "Avoid tanning beds, aggressive retinoids, or exfoliating acids for 5 days post-treatment",
      "Schedule monthly enzyme sessions for cumulative wrinkle smoothing and collagen stimulation"
    ],
    "pricingDisclaimer": "Price covers full 75-minute treatment including enzyme peel and firming peptide infusion.",
    "faqs": [
      {
        "q": "How does an enzyme facial compare to a chemical peel?",
        "a": "Enzymes only digest dead keratin proteins on the surface without penetrating or burning live skin cells, providing intense glow and smoothing with zero peeling or downtime."
      },
      {
        "q": "Will this facial help smooth fine lines around eyes and mouth?",
        "a": "Yes! The combination of enzymatic smoothing, peptide saturation, and micro-circulation massage deeply plumps fine dehydration lines immediately."
      },
      {
        "q": "How many sessions do I need for best results?",
        "a": "You will notice an instant radiant glow after one session. For lasting collagen stimulation and wrinkle reduction, a series of 4 to 6 monthly sessions is ideal."
      },
      {
        "q": "What does red LED light therapy do for anti-aging?",
        "a": "Red LED wavelengths penetrate dermal layers to stimulate fibroblast cells, boosting natural collagen synthesis and calming redness with zero downtime."
      }
    ],
    "relatedSlugs": [
      "deep-cleansing-extraction-facial",
      "basic-facial",
      "mini-facial"
    ],
    "imageUrl": "/services/catalog/anti-aging-and-enzyme-facial.webp"
  }
];

export const ALL_CANONICAL_SLUGS: string[] = SERVICES_DETAILED.map(s => s.slug);

export function getDetailedServiceBySlug(slug: string): DetailedService | undefined {
  if (!slug) return undefined;
  const normalized = slug.toLowerCase().trim();
  return SERVICES_DETAILED.find(
    s => s.slug === normalized || s.aliases.some(a => a.toLowerCase() === normalized) || s.id === normalized
  );
}

export function getCanonicalSlug(slug: string): string {
  const svc = getDetailedServiceBySlug(slug);
  return svc ? svc.slug : slug;
}
