export interface PricingGuideData {
  eyebrow: string;
  title: string;
  description: string;
  influencersTitle: string;
  influencers: { title: string; desc: string }[];
  packagesTitle: string;
  packages: { badge: string; color: string; title: string; desc: string; quoteType: string }[];
  ctaTitle: string;
  ctaDesc: string;
}

export function getPricingGuide(slug: string, eventName: string): PricingGuideData {
  switch (slug) {
    case 'weddings-bridal':
      return {
        eyebrow: 'Transparent Bridal Investment',
        title: 'San Diego Wedding Hair and Makeup Prices & Custom Quote Guide',
        description:
          'At Glitz & Glamour Studio, we do not believe in rigid one-size-fits-all packages with hidden fees. Every bridal party size, venue timeline, and styling preference is unique. We provide transparent, itemized custom quotes so you only invest in the exact services you and your party require.',
        influencersTitle: 'What Determines Your Custom Wedding Hair and Makeup Quote?',
        influencers: [
          {
            title: '1. Party Scale & Headcount',
            desc: 'Individualized artistry for the bride plus streamlined per-person rates for bridesmaids, mothers, and flower girls.',
          },
          {
            title: '2. In-Studio Preview Trial',
            desc: 'A private 2-hour trial at our San Marcos salon to test veil placement, airbrush foundation, and custom hair architecture.',
          },
          {
            title: '3. On-Location Travel',
            desc: 'Mobile travel across North County, La Jolla, and Temecula wine country with timeline and artist coordination.',
          },
          {
            title: '4. Custom Enhancements',
            desc: 'Clip-in extension installation, Hollywood wave sculpting, waterproof HD finishes, and day-of touch-up kits.',
          },
        ],
        packagesTitle: 'Signature Custom Bridal Packages',
        packages: [
          {
            badge: 'Signature Bride',
            color: '#FF2D78',
            title: 'The Couture Bride',
            desc: 'In-studio trial session + Day-of luxury hair architecture + HD airbrush makeup + custom lash clusters + veil placement & touch-up kit.',
            quoteType: 'Custom Itemized Proposal',
          },
          {
            badge: 'Group Glam',
            color: '#E2C286',
            title: 'The Bridal Party Collection',
            desc: 'Coordinated hair styling (updos, waves, half-up) + camera-ready event makeup & lashes for bridesmaids, mothers, and attendees.',
            quoteType: 'Quoted Per Person',
          },
          {
            badge: 'VIP All-Day',
            color: '#FF2D78',
            title: 'Full-Day Wedding Concierge',
            desc: 'Morning bridal styling plus on-site artist accompaniment through ceremony photos, veil removal, and reception grand entrance.',
            quoteType: 'Full-Day Custom Retainer',
          },
        ],
        ctaTitle: 'Ready for Your Personalized Wedding Proposal?',
        ctaDesc: 'Submit your date, headcount, and venue for a fast, no-obligation custom quote.',
      };

    case 'on-location-hair-makeup':
      return {
        eyebrow: 'Transparent Mobile Beauty Investment',
        title: 'On-Location Hair and Makeup Prices & Mobile Glam Quote Guide',
        description:
          'We bring the luxury salon experience directly to your bridal suite, hotel, or private estate across San Diego County. Every quote is custom-tailored to your party size, timeline, and venue location with zero surprise setup or kit fees.',
        influencersTitle: 'What Determines Your On-Location Hair and Makeup Prices?',
        influencers: [
          {
            title: '1. Service Headcount & Party Size',
            desc: 'Solo VIP sessions or multi-artist glam squads for large wedding parties and celebration groups.',
          },
          {
            title: '2. Venue Location & Mileage',
            desc: 'Transparent travel rates calculated by round-trip mileage from our San Marcos studio to your venue.',
          },
          {
            title: '3. Hair Updos Cost & Complexity',
            desc: 'From effortless beach waves and blowouts to sculpted Hollywood waves, intricate pinned hair updos, and extensions.',
          },
          {
            title: '4. On-Set Concierge Presence',
            desc: 'Morning ready-by service only, or having a dedicated lead artist remain on-site for photography touch-ups.',
          },
        ],
        packagesTitle: 'Signature Mobile Event Packages',
        packages: [
          {
            badge: 'Mobile VIP',
            color: '#FF2D78',
            title: 'The Private Suite Experience',
            desc: 'Full-service mobile hair architecture and camera-ready HD makeup in your hotel room, bridal suite, or private residence.',
            quoteType: 'Tailored VIP Proposal',
          },
          {
            badge: 'Squad Mobile',
            color: '#E2C286',
            title: 'The Mobile Bridal Party Collective',
            desc: 'Synchronized on-location hair and makeup stations for bridesmaids, moms, and celebration groups with coordinated timelines.',
            quoteType: 'Quoted Per Person',
          },
          {
            badge: 'All-Day Concierge',
            color: '#FF2D78',
            title: 'The Full-Day Mobile Concierge',
            desc: 'Continuous on-location artist presence for touch-ups through ceremonies, wind, and reception look transformations.',
            quoteType: 'Full-Day Custom Retainer',
          },
        ],
        ctaTitle: 'Ready for Your Mobile Glam Proposal?',
        ctaDesc: 'Submit your event address, headcount, and ready-by time for an immediate custom quote.',
      };

    case 'bridal-showers-bachelorettes':
      return {
        eyebrow: 'Group Celebration Investment',
        title: 'Bridal Party & Bachelorette Hair and Makeup Prices Guide',
        description:
          'Celebrate the bride-to-be with cohesive, stress-free beauty. We offer flexible per-person rates for bridal party hair prices and bridesmaid makeup, whether hosting at our San Marcos salon or having our mobile team come to your Airbnb.',
        influencersTitle: 'What Determines Your Bridal Party Hair Prices & Glam Quote?',
        influencers: [
          {
            title: '1. Guest Count & Service Mix',
            desc: 'Guests can choose hair only, makeup only, or full glam—tailored to each individual attendant’s preference.',
          },
          {
            title: '2. Setting: In-Studio vs Mobile Rental',
            desc: 'Private salon takeover at our San Marcos studio with champagne vibe or on-location glam at your coastal rental.',
          },
          {
            title: '3. Hair Updos Cost & Styling Finish',
            desc: 'Effortless beach waves and blowouts vs voluminous formal updos and sculpted Hollywood glamour.',
          },
          {
            title: '4. Timeline & Artist Allocation',
            desc: 'Coordinated scheduling with dedicated artists to guarantee everyone finishes together for toasts and photos.',
          },
        ],
        packagesTitle: 'Signature Bridal Party & Bachelorette Packages',
        packages: [
          {
            badge: 'Bride of Honor',
            color: '#FF2D78',
            title: 'The Spotlight Bride Glam',
            desc: 'Elevated hair and makeup designed to ensure the bride stands out gorgeously at her shower or bachelorette.',
            quoteType: 'Spotlight Proposal',
          },
          {
            badge: 'Squad Collection',
            color: '#E2C286',
            title: 'The Bride Squad Beauty Bar',
            desc: 'Coordinated party waves, blowouts, and radiant soft glam with custom lashes for bridesmaids and besties.',
            quoteType: 'Quoted Per Person',
          },
          {
            badge: 'Studio Takeover',
            color: '#FF2D78',
            title: 'Private Salon Champagne VIP',
            desc: 'Exclusive multi-hour rental of our San Marcos salon with private stations, music, and dedicated stylists.',
            quoteType: 'Private Studio Buyout',
          },
        ],
        ctaTitle: 'Ready to Plan Your Squad’s Glam?',
        ctaDesc: 'Tell us your dates, guest count, and whether you prefer in-studio or mobile pampering.',
      };

    case 'quinceaneras':
      return {
        eyebrow: 'Quinceañera Milestone Investment',
        title: 'Quinceañera Hair and Makeup Prices & Court of Honor Package Guide',
        description:
          'Every quinceañera deserves to feel like royalty on her milestone celebration. We provide transparent package estimates covering the quinceañera, crown placement, and special group rates for her Damas court of honor.',
        influencersTitle: 'What Determines Your Quinceañera Hair and Makeup Quote?',
        influencers: [
          {
            title: '1. Crown & Tiara Anchoring',
            desc: 'Zero-slip anchor pinning for heavy tiaras, royal crowns, and hair jewelry to withstand hours of dancing.',
          },
          {
            title: '2. Hair Updos Cost & Volume Architecture',
            desc: 'Cascading Hollywood curls, textured formal updos, and clip-in extension blending for maximum drama.',
          },
          {
            title: '3. Damas Court Headcount',
            desc: 'Group rate packages for 4, 6, 8, or more damas and chambelanes grooming with synchronized timelines.',
          },
          {
            title: '4. In-Studio vs On-Location Banquet Hall',
            desc: 'Pampering in our spacious San Marcos salon or mobile artist stations at your home or reception hall.',
          },
        ],
        packagesTitle: 'Signature Quinceañera Packages',
        packages: [
          {
            badge: 'Quinceañera Queen',
            color: '#FF2D78',
            title: 'The Quinceañera Royal Crown Package',
            desc: 'Full HD camera-tested glam, lashes, tiara anchoring, high-volume curls or textured updo, plus preview trial.',
            quoteType: 'Royal Custom Proposal',
          },
          {
            badge: 'Damas Court',
            color: '#E2C286',
            title: 'The Court of Honor Collection',
            desc: 'Coordinated soft glam and elegant hairstyles for your damas, quoted per person with group savings.',
            quoteType: 'Quoted Per Dama',
          },
          {
            badge: 'Full Family Glam',
            color: '#FF2D78',
            title: 'The Royal Family Celebration',
            desc: 'Styling for the quinceañera, mom, sisters, and damas with dedicated on-location or in-studio team.',
            quoteType: 'Complete Family Proposal',
          },
        ],
        ctaTitle: 'Reserve Your Quinceañera Glam Team',
        ctaDesc: 'Submit your date, headcount, and venue for an immediate custom quote in English or Spanish.',
      };

    case 'prom-homecoming':
      return {
        eyebrow: 'Student Formal Investment',
        title: 'Prom & Homecoming Hair & Makeup Prices & Group Rates Guide',
        description:
          'Look like you just walked off the red carpet without the celebrity price tag. We offer transparent student pricing and group savings for high school formals across North County San Diego.',
        influencersTitle: 'What Determines Your Prom Hair and Makeup Prices?',
        influencers: [
          {
            title: '1. Hair Styling & Hair Updos Cost',
            desc: 'From effortless beach waves and sleek blowouts to sculpted Hollywood waves and intricate pinned updos.',
          },
          {
            title: '2. Makeup Finish: Soft Glam vs Full Beat',
            desc: 'Airbrush-effect dewy skin, clean-girl glow, or dramatic feline wings with fluttery false lashes.',
          },
          {
            title: '3. Group Booking Savings',
            desc: 'Book back-to-back or simultaneous time slots with your best friends for special group rates.',
          },
          {
            title: '4. Extension Placement & Accessories',
            desc: 'Blending clip-in extensions or pinning delicate hair jewelry and florals to complement your dress.',
          },
        ],
        packagesTitle: 'Signature Prom & Formal Dance Packages',
        packages: [
          {
            badge: 'Red Carpet Solo',
            color: '#FF2D78',
            title: 'The Prom Queen Full Glam',
            desc: 'Full HD complexion makeup, custom fluttery lashes, sculpted brows, and formal hair styling or updo.',
            quoteType: 'Student Solo Rate',
          },
          {
            badge: 'Besties Duo',
            color: '#E2C286',
            title: 'The Best Friends Glam Duo',
            desc: 'Back-to-back appointments in our San Marcos studio with photo-ready lighting and complimentary lash application.',
            quoteType: 'Duo Booking Rate',
          },
          {
            badge: 'Squad Package',
            color: '#FF2D78',
            title: 'The Formal Group Collection',
            desc: 'Coordinated hair and makeup appointments for 3 or more friends with group rate savings.',
            quoteType: 'Group Student Rate',
          },
        ],
        ctaTitle: 'Lock in Your Prom Glam Time Slot',
        ctaDesc: 'Prom dates fill quickly across North County. Inquire now to secure appointments for you and your friends.',
      };

    case 'corporate-gala':
      return {
        eyebrow: 'Executive & Black-Tie Investment',
        title: 'Corporate Gala Hair and Makeup Prices & Executive Retainer Guide',
        description:
          'Refined, commanding, and polished to stage-ready perfection. We provide transparent corporate packages, multi-attendee discounts, and commercial invoicing for award galas and executive summits.',
        influencersTitle: 'What Determines Your Corporate Hair and Makeup Prices?',
        influencers: [
          {
            title: '1. Attendee Count & Schedule Windows',
            desc: 'Individual executive appointments or synchronized corporate styling suites for entire leadership teams.',
          },
          {
            title: '2. Stage vs Gala Dinner Lighting',
            desc: 'Formulations designed to eliminate shine under continuous 4K stage spotlights or flattering candlelight.',
          },
          {
            title: '3. Hair Updos Cost & Styling Discipline',
            desc: 'From polished power blowouts and sleek chignons to formal gala Hollywood waves.',
          },
          {
            title: '4. Billing & Invoicing Needs',
            desc: 'Seamless corporate card processing, Net-30 invoicing, and itemized receipts for business expense reconciliation.',
          },
        ],
        packagesTitle: 'Signature Corporate & Gala Packages',
        packages: [
          {
            badge: 'Keynote Executive',
            color: '#FF2D78',
            title: 'The Stage & Podium Polish',
            desc: 'Anti-glare stage HD makeup, precision brow and hair grooming, and all-day setting techniques.',
            quoteType: 'Executive Proposal',
          },
          {
            badge: 'Gala Black-Tie',
            color: '#E2C286',
            title: 'The Red Carpet Gala Experience',
            desc: 'Formal evening hair updo or waves, radiant complexion, smoky eyes, and elegant lash enhancement.',
            quoteType: 'Gala Retainer',
          },
          {
            badge: 'Corporate Suite',
            color: '#FF2D78',
            title: 'The VIP On-Site Beauty Lounge',
            desc: 'Mobile styling stations and touch-up artists hosted directly at your conference or gala venue.',
            quoteType: 'Corporate Day Rate',
          },
        ],
        ctaTitle: 'Book Your Corporate Event Styling Team',
        ctaDesc: 'Submit your event schedule, venue, and attendee count for a prompt commercial proposal.',
      };

    case 'photo-video-shoots':
      return {
        eyebrow: 'Production & Commercial Investment',
        title: 'Photoshoot & Editorial Hair & Makeup Prices & Production Day Rates',
        description:
          'Camera-tested, high-definition artistry for commercial campaigns, branding sessions, and wedding photo shoots. Transparent half-day and full-day rates with on-set continuity.',
        influencersTitle: 'What Determines Your Photoshoot Hair and Makeup Prices?',
        influencers: [
          {
            title: '1. Talent Count & Number of Looks',
            desc: 'Single-subject branding headshots or multi-model editorial campaigns with wardrobe transitions.',
          },
          {
            title: '2. Booking Duration & Format',
            desc: 'In-studio prep at our San Marcos salon, half-day (up to 4 hrs), or full-day (up to 8 hrs) on-set presence.',
          },
          {
            title: '3. Lighting & Camera Sensor Calibration',
            desc: 'Zero-flashback pigments calibrated for 4K video, outdoor coastal sunlight, or high-output studio strobes.',
          },
          {
            title: '4. Hair Updos Cost & Continuity',
            desc: 'Maintaining windblown hair, resetting styles, and on-set monitor watching between takes.',
          },
        ],
        packagesTitle: 'Signature Shoot & Production Packages',
        packages: [
          {
            badge: 'Personal Branding',
            color: '#FF2D78',
            title: 'The Executive Headshot & Creator Prep',
            desc: '1-2 camera-ready hair and makeup looks in our San Marcos studio before your photo session.',
            quoteType: 'In-Studio Rate',
          },
          {
            badge: 'Half-Day Retainer',
            color: '#E2C286',
            title: 'The Half-Day On-Set Retainer (Up to 4 Hrs)',
            desc: 'On-set artist presence for touch-ups, flyaway control, and look refreshes between camera takes.',
            quoteType: 'Half-Day Day Rate',
          },
          {
            badge: 'Full-Day Editorial',
            color: '#FF2D78',
            title: 'The Full-Day Commercial Retainer (Up to 8 Hrs)',
            desc: 'Dedicated lead artist for commercial video shoots, multiple talent, and wardrobe styling resets.',
            quoteType: 'Full-Day Day Rate',
          },
        ],
        ctaTitle: 'Book Your On-Set Hair & Makeup Artist',
        ctaDesc: 'Share your call sheet, talent count, and location for an immediate production estimate.',
      };

    case 'marine-ball':
      return {
        eyebrow: 'Marine Ball Formal Investment',
        title: 'Marine Corps Ball Hair & Makeup Pricing Near Camp Pendleton',
        description:
          'Skip last-minute stress before ceremony and ball photos. Our dedicated Marine Ball / Formal Event Hair + Makeup studio service starts at $200, with custom quotes available from Jojo for groups or on-location requests.',
        influencersTitle: 'What Affects Final Formal Event Pricing?',
        influencers: [
          {
            title: '1. Dedicated Solo Studio Service ($200+)',
            desc: 'Full formal hairstyling + HD glam makeup together in one seamless San Marcos studio session.',
          },
          {
            title: '2. Hair Length & Extensions',
            desc: 'Extra-thick hair or custom clip-in extension placement and blending may adjust appointment time and final quote.',
          },
          {
            title: '3. Sleek Buns vs Intricate Updos',
            desc: 'Classic polished buns, textured twists, Hollywood curls, or architectural pins tailored to your dress or uniform.',
          },
          {
            title: '4. Group & On-Location Hotel Travel',
            desc: 'Preparing multiple ball dates or requesting hotel-suite styling near Camp Pendleton/Oceanside is quoted directly by Jojo.',
          },
        ],
        packagesTitle: 'Marine Ball Styling Options',
        packages: [
          {
            badge: 'Most Booked · From $200',
            color: '#FF2D78',
            title: 'Marine Ball / Formal Hair + Makeup',
            desc: 'Coordinated formal updo or curls + flash-proof HD makeup with custom lashes in our San Marcos studio.',
            quoteType: 'Book Direct Online ($200+)',
          },
          {
            badge: 'Ball Squads',
            color: '#E2C286',
            title: 'Coordinated Friend & Spouse Slots',
            desc: 'Back-to-back studio scheduling for roommates, spouses, and friend groups getting ready before Oceanside/Camp Pendleton formals.',
            quoteType: 'Custom Group Timeline',
          },
          {
            badge: 'Hotel Suites',
            color: '#FF2D78',
            title: 'On-Location Event Inquiry',
            desc: 'Available by request for groups prepping at Oceanside, Carlsbad, or San Diego hotels—details confirmed directly with Jojo.',
            quoteType: 'Custom Venue Quote',
          },
        ],
        ctaTitle: 'Lock In Your Marine Corps Ball Glam',
        ctaDesc: 'Book our dedicated $200+ Hair + Makeup service directly online, or send a quick inquiry for groups & hotel travel.',
      };

    default:
      return {
        eyebrow: 'Transparent Event Investment',
        title: `${eventName} Hair and Makeup Prices & Custom Quote Guide`,
        description:
          'At Glitz & Glamour Studio, we do not believe in rigid one-size-fits-all packages with hidden fees. Every event timeline and styling preference is unique. We provide transparent, itemized custom quotes so you only invest in the exact services you require.',
        influencersTitle: `What Determines Your ${eventName} Hair and Makeup Quote?`,
        influencers: [
          {
            title: '1. Guest Count & Service Selection',
            desc: 'Solo glam sessions or group appointments for celebration parties with friends and family.',
          },
          {
            title: '2. In-Studio vs Mobile Location',
            desc: 'Pampering in our San Marcos flagship studio or mobile on-location service across San Diego County.',
          },
          {
            title: '3. Hair Updos Cost & Complexity',
            desc: 'From curled blowouts and textured beach waves to intricate formal pinned hair updos and extensions.',
          },
          {
            title: '4. Custom Enhancements',
            desc: 'Airbrush-finish foundation, custom lash applications, and 12-hour setting longevity.',
          },
        ],
        packagesTitle: `Signature ${eventName} Packages`,
        packages: [
          {
            badge: 'Signature Glam',
            color: '#FF2D78',
            title: `The Signature ${eventName} Experience`,
            desc: 'Full camera-ready makeup with lashes and precision hair styling tailored to your event.',
            quoteType: 'Custom Itemized Proposal',
          },
          {
            badge: 'Group Celebration',
            color: '#E2C286',
            title: 'The Celebration Squad Package',
            desc: 'Coordinated hair and makeup appointments for you and your guests with group savings.',
            quoteType: 'Quoted Per Person',
          },
          {
            badge: 'Mobile VIP',
            color: '#FF2D78',
            title: 'The On-Location Experience',
            desc: 'Mobile glam squad traveling to your home, venue, or hotel suite with professional lighting.',
            quoteType: 'Mobile VIP Proposal',
          },
        ],
        ctaTitle: `Ready for Your ${eventName} Proposal?`,
        ctaDesc: 'Submit your date, headcount, and venue for a fast, no-obligation custom quote.',
      };
  }
}
