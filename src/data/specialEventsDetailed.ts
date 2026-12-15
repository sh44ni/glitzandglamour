/**
 * Special Events Detailed Data & SEO Knowledge Base
 * Authoritative static dataset for high-speed SSG, Google Rich Snippets, and Local SEO
 * Locations targeted: San Marcos, CA (Headquarters), Vista (Previous home & ongoing clientele),
 * Carlsbad, Escondido, Oceanside, Encinitas, San Elijo Hills, Lake San Marcos, and all San Diego County.
 */

import type { ContentText } from '../lib/seo/contentText';

export type DetailedSpecialEvent = {
  slug: string;
  aliases: string[];
  name: string;
  tag: string;
  badge: string;
  heroImage: string;
  pills: string[];
  seoTitle: string;
  seoDescription: string;
  targetKeywords: string[];
  h1: string;
  shortDesc: string;
  overview: ContentText[];
  servicesOffered: { title: string; desc: string }[];
  whatsIncluded: string[];
  timelineGuide: { step: string; title: string; desc: ContentText }[];
  serviceAreas: {
    primary: string;
    cities: string[];
    venues: string[];
  };
  pricingNote: string;
  faqs: { q: string; a: ContentText }[];
  relatedSlugs: string[];
};

export const SPECIAL_EVENTS_DETAILED: DetailedSpecialEvent[] = [
  {
    slug: 'weddings-bridal',
    aliases: ['wedding-hair-and-makeup', 'bridal-glam', 'bridal-makeup'],
    name: 'Weddings & Bridal Hair & Makeup',
    tag: 'Most Popular',
    badge: '#FF2D78',
    heroImage: '/special-events/ev-weddings.webp',
    pills: ['Bridal Hair', 'HD Makeup', 'Lash Application', 'Bridal Trial', 'On-Location Available'],
    seoTitle: 'Bridal Hair & Makeup in San Marcos & San Diego | Glitz',
    seoDescription: 'Luxury bridal hair & HD makeup artist in San Marcos & San Diego. In-studio trials & mobile wedding party styling. Request a custom quote today!',
    targetKeywords: [
      'wedding hair makeup artist',
      'bridal hair and makeup san diego',
      'wedding hair and makeup san diego',
      'bridal makeup and hair stylist',
      'professional wedding makeup artist',
      'wedding day makeup artist',
      'bridal hair makeup artist',
      'hmua wedding',
      'stylist wedding',
      'stylist for weddings',
      'stylist for wedding',
      'makeup artist for bridesmaids',
      'wedding makeup artist san diego',
      'hair and makeup wedding san diego',
      'bridal hair makeup san diego',
      'bridal hair and makeup san diego ca',
      'wedding hairstyles in san diego',
      'wedding hair and makeup prices',
      'wedding party hair prices',
      'bridal party hair prices',
      'bridal hair prices',
      'wedding hair makeup prices',
      'wedding makeup and hair prices',
      'wedding trial hair prices',
      'bridal hair and makeup san marcos ca',
      'wedding makeup artist san marcos',
      'twin oaks house and gardens wedding hair and makeup',
      'lake san marcos wedding makeup',
    ],
    h1: 'Bridal Hair and Makeup San Diego & North County Luxury Wedding Artists',
    shortDesc: 'Full wedding day glam tailored for the bride, bridesmaids, and wedding party. In-studio trials at our San Marcos salon or luxury on-location styling across Southern California.',
    overview: [
      'Your wedding day is one of the most photographed moments of your life. At Glitz & Glamour Studio, our team of professional wedding makeup artists and bridal hair stylists creates timeless, radiant bridal beauty that reflects your personal aesthetic. Whether you envision effortless romantic soft glam, modern boho textures, or a show-stopping full beat with sculpted Hollywood waves, we specialize in high-definition, camera-ready bridal makeup and long-lasting hair architecture designed to stay flawless from your morning first look through the final dance.',
      'Our flagship studio is located at 935 W San Marcos Blvd (Suite 101, San Marcos, CA 92078). Honoring our proud heritage and ongoing clientele from Vista, we serve brides across all of North County San Diego and beyond—including Carlsbad, Oceanside, Escondido, Encinitas, Del Mar, and La Jolla. For brides wanting the ultimate luxury and convenience on their wedding morning, our mobile beauty team travels on-location to your private estate, bridal suite, or resort venue throughout Southern California and Temecula wine country.',
      'We work frequently with brides celebrating at iconic Southern California wedding venues, including Twin Oaks House & Gardens, The Lakehouse Resort at Lake San Marcos, Green Gables Estate, The Vistonian in Vista, Leo Carrillo Ranch and Cape Rey in Carlsbad, Bandy Canyon Ranch in Escondido, and luxury beachfront settings like Darlington House and Scripps Seaside Forum in La Jolla. We understand venue lighting, outdoor ceremony elements, and coastal temperature variations, ensuring your bridal hair and makeup withstand humidity, happy tears, and high-definition photography.',
      ['Every bridal experience begins with a comprehensive consultation and optional in-studio preview trials where we experiment with hair accessories, veil placement, custom lash weights, and lip shades. For complete wedding-week prep, brides also visit our San Marcos studio for ', { text: 'wedding-ready manicures and Gel-X sets', href: '/services/nails' }, ', ', { text: 'dimensional balayage and gloss refreshes', href: '/services/hair' }, ', and ', { text: 'hydrating pre-wedding facials', href: '/services/facials' }, '.'],
      'We price transparently around your real wedding scope: single formal hair + makeup packages start at $200+ in-studio, while full bridal day-of artistry, trials, and multi-artist bridal party dispatches are custom-quoted per headcount, hair complexity, and venue travel so you never pay for rigid package bloat.',
    ],
    servicesOffered: [
      {
        title: 'Bridal Preview & Trial Session',
        desc: 'A dedicated 2-hour preview session in our San Marcos studio to experiment with hair styles, airbrush-finish makeup, lash weights, and veil placement before your big day.',
      },
      {
        title: 'Day-Of Bridal Hair & Makeup',
        desc: 'Full-service luxury glam on your wedding day with high-end luxury cosmetics, waterproof eye makeup, customized faux mink lashes, and all-day setting techniques.',
      },
      {
        title: 'Dedicated Makeup Artist for Bridesmaids & Wedding Party',
        desc: 'Coordinated hair and makeup styling for bridesmaids, maid of honor, mothers, and grandmothers to create a cohesive, camera-ready wedding party aesthetic.',
      },
      {
        title: 'On-Location Touch-Up & Reception Veil Removal',
        desc: 'Artist accompaniment for post-ceremony photography touch-ups, veil removal, and an evening hair or lip refresh before your grand entrance.',
      },
      {
        title: 'Groom & Groomsmen Grooming',
        desc: 'Discreet camera-ready shine control, light skin prep, beard grooming, and hair styling for the groom to look crisp in professional wedding photography.',
      },
    ],
    whatsIncluded: [
      'Comprehensive aesthetic consultation and digital mood board styling',
      'Skin prep with luxury hydrating serums, under-eye masks, and lip conditioning',
      'Long-wear HD waterproof foundation tailored to your skin type and tone',
      'Custom luxury false lashes (strip or individual flare clusters)',
      'High-hold hair styling with thermal protection and humidity-resistant locking sprays',
      'Veil and bridal hair accessory placement with reinforced pinning',
      'Bridal touch-up kit including matching lip color sample, blotting sheets, and pins',
    ],
    timelineGuide: [
      { step: 'Step 1', title: 'Inquiry & Availability Check', desc: 'Submit your wedding date, venue location, and party size through our online questionnaire. We confirm availability and send a custom proposal within 24 to 48 hours.' },
      { step: 'Step 2', title: 'Pre-Wedding Trial & Studio Prep', desc: ['Book your 2-hour bridal preview trial 6 to 12 weeks prior at our San Marcos studio, and schedule ', {text:'wedding-week nails',href:'/services/nails'}, ', ', {text:'hair color or glossing',href:'/services/hair'}, ', and ', {text:'glow facials',href:'/services/facials'}, '.'] },
      { step: 'Step 3', title: 'Realistic Morning Schedule', desc: 'We map your getting-ready morning backward from your photographer’s first-look call time—allocating 45 minutes per bridesmaid service, 90–120 minutes for the bride, and a 30-minute dress-and-veil touch-up buffer.' },
      { step: 'Step 4', title: 'Wedding Day Dispatch', desc: 'Our mobile team arrives 15 minutes early at your suite or venue with daylight LED lighting and full kits so every guest finishes calmly and on schedule.' },
    ],
    serviceAreas: {
      primary: 'San Marcos, CA (935 W San Marcos Blvd, Suite 101)',
      cities: ['San Marcos', 'Vista', 'Carlsbad', 'Escondido', 'Oceanside', 'Encinitas', 'La Jolla', 'San Elijo Hills', 'Rancho Santa Fe', 'Del Mar', 'Fallbrook', 'Temecula'],
      venues: ['Twin Oaks House & Gardens', 'The Lakehouse Resort', 'Green Gables Estate', 'The Vistonian', 'Leo Carrillo Ranch', 'Cape Rey Carlsbad', 'Darlington House La Jolla', 'Scripps Seaside Forum', 'Bandy Canyon Ranch', 'Shadowridge Golf Club'],
    },
    pricingNote: 'Single formal hair + makeup starts at $200+ in-studio; bridal trials, day-of couture bridal glam, and multi-artist bridal parties receive itemized custom proposals tailored to headcount, extensions, and venue mileage with zero surprise fees.',
    faqs: [
      {
        q: 'How much does wedding hair and makeup cost in San Diego?',
        a: 'While single formal hair + makeup appointments start at $200+ in our San Marcos studio, full bridal hair and makeup investments are custom-quoted based on bridal party headcount, whether an in-studio trial is included, clip-in extension blending, and on-location travel distance. We send itemized proposals within 24 to 48 hours with zero surprise add-ons.',
      },
      {
        q: 'How do you structure a realistic wedding morning hair and makeup timeline?',
        a: 'We build your morning timeline backward from your photographer’s first-look or dress-on time. Each attendant hair or makeup service is scheduled at 40–45 minutes, the bride receives 90–120 minutes total, plus a built-in 30-minute touch-up and veil buffer—and for parties of 6+, we dispatch multiple lead artists so nobody starts at 4:30 AM.',
      },
      {
        q: 'Do you charge per person for wedding party hair prices and bridesmaid makeup?',
        a: 'Yes. Bridal party hair and makeup prices are quoted on an itemized per-person basis. This allows brides to select hair-only, makeup-only, or full-glam packages for each bridesmaid, mother of the bride/groom, and attendee according to individual preferences.',
      },
      {
        q: 'Is a bridal trial included, and can I bundle pre-wedding nails, hair color, and facials?',
        a: ['In-studio bridal preview trials can be bundled into your wedding proposal or booked separately at our San Marcos salon (935 W San Marcos Blvd). Many brides also schedule ', {text:'wedding Gel-X nails',href:'/services/nails'}, ', ', {text:'dimensional balayage or gloss',href:'/services/hair'}, ', and ', {text:'hydrating facials',href:'/services/facials'}, ' at the same studio during wedding month.'],
      },
      {
        q: 'Do you travel on-location for wedding day hair and makeup across San Diego?',
        a: 'Yes! Our mobile bridal team travels on-location to bridal suites, private estates, and wedding venues throughout San Marcos, Vista, Carlsbad, Escondido, Oceanside, Encinitas, La Jolla, and greater San Diego County. Travel fees are calculated transparently based on venue mileage.',
      },
      {
        q: 'How far in advance should I book my wedding hair makeup artist?',
        a: 'We recommend reserving your date 6 to 12 months in advance, especially for peak Southern California wedding dates (spring through autumn). Weekends book quickly.',
      },
      {
        q: 'Can you accommodate large bridal parties of 8 or more people?',
        a: 'Yes, absolutely. For large bridal parties, we coordinate multiple professional artists and stylists to ensure everyone receives unhurried, luxury service and finishes ahead of photo schedules.',
      },
    ],
    relatedSlugs: ['on-location-hair-makeup', 'quinceaneras', 'marine-ball', 'sweet-16-birthdays'],
  },
  {
    slug: 'quinceaneras',
    aliases: ['quinceanera-makeup', 'quinceanera-hair-and-makeup', 'quince-glam'],
    name: 'Quinceañeras Hair & Makeup',
    tag: 'Celebration',
    badge: '#E2C286',
    heroImage: '/special-events/ev-quinceaneras.webp',
    pills: ['Tiara Styling', 'Full Glam', 'Updo & Curls', 'Damas Packages', 'Waterproof Setting'],
    seoTitle: 'Quinceañera Hair & Makeup San Marcos & San Diego | Glitz',
    seoDescription: 'Quinceañera hair & makeup in San Marcos & North County San Diego. Secure tiara styling, waterproof glam & damas packages. Request a custom quote!',
    targetKeywords: [
      'quinceanera makeup artist san marcos ca',
      'quinceanera hair and makeup vista ca',
      'peinados y maquillaje para quinceanera san diego',
      'quinceanera makeup north county san diego',
      'tiara hair styling quinceanera san marcos',
      'escondido quinceanera hair and makeup',
      'quinceanera court of honor damas hair',
      'hair and makeup prices',
      'hairstyles for weddings',
      'makeup artist san diego',
      'hair and makeup san diego',
      'makeup artist in san diego ca',
      'san marcos quinceanera beauty salon',
    ],
    h1: 'Quinceañera Hair & Makeup in San Marcos, CA & North County',
    shortDesc: 'Celebrate her 15th milestone with royalty-worthy curls, tiara styling, and flawless camera-ready makeup designed to last all day and through every waltz.',
    overview: [
      'A Quinceañera is a once-in-a-lifetime milestone celebration marking the transition into young adulthood. At Glitz & Glamour Studio, we treat every quinceañera like royalty. From dramatic cascading Hollywood curls that hold their bounce through the valse and surprise dance, to high-definition makeup that highlights natural beauty while looking extraordinary under church and ballroom lighting, our artistry is second to none.',
      'Now based in our modern studio at 935 W San Marcos Blvd in San Marcos, CA, we are centrally located to serve quinceañeras from Vista, Escondido, San Marcos, Oceanside, Fallbrook, and throughout North County San Diego. Whether you prefer to bring your court to our salon for a fun, private getting-ready party or have our team travel to your home or banquet hall, our makeup artist San Diego professionals ensure the morning is celebratory and seamless.',
      'Quinceañera hair architecture often rivals the structural hold and elegance seen in luxury hairstyles for weddings. We specialize in secure crown and tiara placement—anchoring heavy metal headpieces and veils with specialized cross-pinning techniques so you can dance, spin, and embrace family without worry. Our makeup application uses smudge-proof, sweat-resistant setting sprays and foundations that photograph flawlessly in both church portraits and energetic party video clips.',
      'We also offer coordinated styling for your Court of Honor (Damas), Chambelanes grooming, and glam for the mother of the quinceañera. Hablamos español y entendemos la importancia cultural y familiar de este gran día.',
    ],
    servicesOffered: [
      {
        title: 'The Quinceañera Royal Package',
        desc: 'Full HD glam makeup, false lashes, crown and tiara placement, high-volume curls or textured updo, and an emergency touch-up kit.',
      },
      {
        title: 'Quinceañera Trial Run',
        desc: 'In-studio preview in San Marcos where we test your hairstyle with your actual tiara and create your preferred makeup look with your dress color palette.',
      },
      {
        title: 'Court of Honor (Damas) Packages',
        desc: 'Coordinated hair and soft glam makeup for your damas so your entire court looks visually harmonious and photogenic.',
      },
      {
        title: 'Mom of the Quinceañera Styling',
        desc: 'Elegant, ageless hair styling and radiant makeup for the proud mother of the birthday girl.',
      },
    ],
    whatsIncluded: [
      'Personalized consultation matching glam to dress style and color theme',
      'Skin priming with pore-refining and oil-controlling serums for dancing longevity',
      'Full coverage or soft glam HD foundation that resists flash flashback',
      'Crown, tiara, and hair jewelry placement with reinforced zero-slip pinning',
      'Curling and styling using high-grade ceramic irons and heat protectors',
      'Faux mink lashes tailored to your eye shape',
      'Setting sprays tested to withstand 12+ hours of wear',
    ],
    timelineGuide: [
      { step: 'Step 1', title: 'Check Your Date', desc: 'Quinceañeras frequently fall on Saturdays. Submit our inquiry form 2 to 4 months in advance to reserve our team.' },
      { step: 'Step 2', title: 'Bring Your Tiara to Trial', desc: 'Schedule your trial at our San Marcos salon. Bring your crown, photos of your dress, and makeup inspiration.' },
      { step: 'Step 3', title: 'Coordinate the Damas', desc: 'We help you schedule time slots for yourself, your mom, and all damas so everyone is ready before church photo calls.' },
      { step: 'Step 4', title: 'Celebration Day', desc: 'Get ready at our studio or on-location. Step into your dress feeling confident, radiant, and ready to shine.' },
    ],
    serviceAreas: {
      primary: 'San Marcos, CA (935 W San Marcos Blvd, Suite 101)',
      cities: ['San Marcos', 'Vista', 'Escondido', 'Carlsbad', 'Oceanside', 'Valley Center', 'Fallbrook', 'Poway', 'San Diego'],
      venues: ['California Center for the Arts Escondido', 'Lakehouse Resort', 'Williams’ Barn', 'Bheau View Ranch', 'Local North County Banquet Halls'],
    },
    pricingNote: 'Custom quinceañera packages are designed according to party size. Damas group discounts apply when booking 4 or more attendants.',
    faqs: [
      {
        q: 'Will my tiara stay secure during dances and hugs?',
        a: 'Yes! We use specialized anchor braiding and interlocking bobby-pin techniques built into your hair structure so your tiara remains completely secure throughout the entire celebration.',
      },
      {
        q: 'What do quinceañera hair updos cost and how are hair and makeup prices calculated?',
        a: 'Quinceañera hair and makeup prices are custom-tailored rather than standard rigid rates. Factors influencing the investment include tiara and crown anchoring, hair updos cost (considering hair density and extension work), whether services take place in our San Marcos studio or on-location, and group rates for your Damas court of honor. Submit our quick inquiry form for an itemized, transparent quote.',
      },
      {
        q: 'Are quinceañera hairstyles similar in durability to hairstyles for weddings?',
        a: 'Yes! In fact, quinceañeras often require even greater structural stamina due to hours of energetic choreographed waltzes and surprise dances. We employ the same salon-grade heat sealants, anti-humidity shields, and interlocking bobby-pin architecture used for bridal hairstyles for weddings, ensuring your tiara and curls remain pristine from morning church mass to midnight.',
      },
      {
        q: 'Do you speak Spanish?',
        a: '¡Sí, hablamos español! We are delighted to communicate in either English or Spanish with the quinceañera, parents, and family members to ensure everyone feels comfortable and understood.',
      },
      {
        q: 'Can our damas get their hair and makeup done too?',
        a: 'Yes, we frequently style entire Courts of Honor. We establish a clear timeline so all damas are styled efficiently and look cohesive in group portraits.',
      },
      {
        q: 'How long does hair and makeup take for the quinceañera?',
        a: 'We allocate 1.5 to 2 hours for the quinceañera to ensure perfection on every hair curl, lash placement, and skin finish, with extra time for crown placement and dress reveal.',
      },
    ],
    relatedSlugs: ['sweet-16-birthdays', 'weddings-bridal', 'on-location-hair-makeup', 'marine-ball'],
  },
  {
    slug: 'on-location-hair-makeup',
    aliases: ['mobile-hair-and-makeup', 'on-location-glam', 'traveling-makeup-artist'],
    name: 'On-Location & Mobile Event Glamour',
    tag: 'VIP Service',
    badge: '#E2C286',
    heroImage: '/special-events/photo_5.webp',
    pills: ['We Come to You', 'Venues & Hotels', 'San Diego County', 'Multi-Artist Teams', 'Full Kit Setup'],
    seoTitle: 'On-Location Hair & Makeup San Diego | Mobile Glam | Glitz',
    seoDescription: 'Mobile wedding & event hair and makeup across San Diego County & North County. Full lighting & kit setup at hotels, venues & homes. Get a quote!',
    targetKeywords: [
      'wedding hair and makeup san diego',
      'bridal hair and makeup san diego',
      'hair and makeup san diego',
      'makeup artist san diego',
      'makeup artist in san diego ca',
      'makeup artists san diego ca',
      'professional wedding makeup artist',
      'wedding day makeup artist',
      'wedding makeup artist san diego',
      'hair and makeup wedding san diego',
      'bridal hair makeup san diego',
      'bridal hair and makeup san diego ca',
      'wedding hairstyles in san diego',
      'hmua wedding',
      'hair and makeup prices',
      'hair updos cost',
      'la jolla hair and makeup salon',
      'mobile hair and makeup san marcos ca',
      'on location makeup artist north county san diego',
      'traveling wedding hair and makeup san diego',
      'on site event beauty services vista carlsbad',
      'hotel venue mobile hair stylist san diego county',
      'mobile bridal hair and makeup carlsbad ca',
      'mobile glam squad san diego',
    ],
    h1: 'On-Location Wedding Hair and Makeup San Diego & Mobile Beauty Artists',
    shortDesc: 'Experience luxury beauty without leaving your bridal suite, hotel, or home. Our mobile wedding hair and makeup artists travel with professional lighting and chairs throughout San Diego County.',
    overview: [
      'There is nothing more relaxing on a busy event morning than having the beauty salon come to you. At Glitz & Glamour Studio, our On-Location Mobile Event Team provides white-glove beauty service directly at your wedding venue, resort suite, private residence, or Airbnb anywhere in San Marcos, North County, and greater San Diego County.',
      'Eliminate the stress of driving in traffic, coordinating carpools, or hunting for parking on your special day. Our team arrives fully prepared with professional dimmable ring lights, director styling chairs, sanitation supplies, and an extensive kit of luxury cosmetics and professional hair tools.',
      'Headquartered at 935 W San Marcos Blvd in San Marcos, CA (having expanded from our original location in Vista), we frequently travel to premier destinations across Southern California. As an elite traveling alternative to visiting a crowded La Jolla hair and makeup salon on your wedding morning, our team brings the luxury salon experience straight to your doorstep—whether you are getting ready at The Lodge at Torrey Pines, an oceanfront villa in Del Mar, The Lakehouse Resort at Lake San Marcos, or an estate in Rancho Santa Fe, Fallbrook, or Temecula wine country.',
      'As a premier wedding makeup artist San Diego team and dedicated HMUA wedding collective, we craft signature wedding hairstyles in San Diego ranging from sculpted Hollywood waves to textured boho updos. We accommodate solo VIP clients as well as large parties of 10+ requiring synchronized timelines, allocating custom schedules so your entire party is camera-ready with plenty of buffer time before first-look photography.',
    ],
    servicesOffered: [
      {
        title: 'Mobile Wedding Hair & Makeup San Diego',
        desc: 'On-site bridal glam set up directly in your venue dressing room or bridal suite with professional lighting, thermal styling tools, and sanitized kits.',
      },
      {
        title: 'Hotel & Resort Luxury Suites Glam',
        desc: 'In-room pampering at San Diego luxury hotels and coastal resorts, perfect for destination weddings, bridal parties, and black-tie galas.',
      },
      {
        title: 'Private Home & Estate Bookings',
        desc: 'Transform your master suite or Airbnb living room into a high-end beauty lounge with zero mess and zero cleanup required on your part.',
      },
      {
        title: 'Full-Day On-Set Touch-Up Concierge',
        desc: 'Have a professional wedding day makeup artist remain on-site for mid-day look transformations, veil removal, and touch-ups through photography sessions.',
      },
    ],
    whatsIncluded: [
      'Travel to your specified address, hotel, or venue across San Diego County',
      'Complete portable station setup: professional studio lighting, styling tools, and sanitized kits',
      'Precision hair styling and camera-ready HD makeup application',
      'Comprehensive timeline management to keep your day stress-free and punctual',
      'Full cleanup of our styling area before departure',
    ],
    timelineGuide: [
      { step: 'Step 1', title: 'Location & Party Inquiry', desc: 'Provide your event location address, ready-by time, and headcount. We confirm artist availability and mileage.' },
      { step: 'Step 2', title: 'Schedule Planning', desc: 'We build an optimized schedule allocating 35 to 45 minutes per service, prioritizing the guest of honor.' },
      { step: 'Step 3', title: 'Setup 15 Minutes Early', desc: 'Our mobile team arrives 15 minutes prior to start time to set up stations, lighting, and layout.' },
      { step: 'Step 4', title: 'Flawless Departure', desc: 'Final touch-ups, lip applications, and veil checks completed with plenty of buffer time for your photographer.' },
    ],
    serviceAreas: {
      primary: 'San Marcos, CA & Surrounding Cities (Travel radius across Southern California)',
      cities: ['San Marcos', 'Vista', 'Carlsbad', 'Oceanside', 'Escondido', 'Encinitas', 'Rancho Santa Fe', 'Del Mar', 'La Jolla', 'Solana Beach', 'Poway', 'Temecula'],
      venues: ['Lakehouse Resort', 'Twin Oaks House & Gardens', 'Omni La Costa Resort', 'Park Hyatt Aviara', 'The Vistonian', 'Rancho Bernardo Inn', 'The Lodge at Torrey Pines', 'Darlington House La Jolla'],
    },
    pricingNote: 'Transparent custom quotes tailored to party size and travel mileage. No hidden kit fees—every proposal itemizes mobile artist travel, hair updos cost, and makeup services clearly.',
    faqs: [
      {
        q: 'How are on-location hair and makeup prices determined across San Diego?',
        a: 'Because every wedding and special event has unique logistics, we provide transparent, itemized custom quotes rather than inflated flat packages. On-location hair and makeup prices are determined by total headcount, desired styling complexity (such as Hollywood waves or extension placement), preview trials, and round-trip travel from our San Marcos studio. There are never hidden setup or kit fees.',
      },
      {
        q: 'What does on-site wedding hair updos cost for bridal parties?',
        a: 'The cost for on-site wedding hair updos varies depending on hair length, texture, and whether clip-in extensions are integrated. Bridesmaids, mothers, and junior attendants enjoy streamlined per-person group rates. Every updo includes professional texturizing, structural pinning, and humidity-resistant finishing spray.',
      },
      {
        q: 'Can a professional wedding makeup artist travel to luxury venues in La Jolla, Del Mar, or Carlsbad?',
        a: 'Yes! While our headquarters is located in San Marcos, CA (having relocated from Vista), our mobile wedding day makeup artist team travels to premier venues, resorts, and private estates throughout La Jolla, Del Mar, Rancho Santa Fe, Carlsbad, and downtown San Diego. We bring the luxury of a premier La Jolla hair and makeup salon directly into your bridal suite.',
      },
      {
        q: 'What are the space and power requirements for on-location service?',
        a: 'We only need a clean table or counter space, a standard electrical outlet within 10–15 feet, and good access to natural light if possible. We bring our own studio lighting, extension cords, and styling chairs.',
      },
      {
        q: 'How far do you travel for special events?',
        a: 'We travel throughout all of San Diego County, Orange County, Riverside County, and Temecula wine country. Destination weddings outside Southern California are also accommodated upon request.',
      },
      {
        q: 'Is there a minimum number of people required for on-location bookings?',
        a: 'For Saturday peak wedding dates, we typically have a service minimum of 3 to 4 services, or an equivalent package rate. Weekdays and Sundays offer greater flexibility.',
      },
      {
        q: 'Do you charge travel fees per artist or per vehicle?',
        a: 'Travel fees are quoted transparently based on round-trip mileage from our San Marcos studio (935 W San Marcos Blvd) and are clearly itemized in your quote.',
      },
    ],
    relatedSlugs: ['weddings-bridal', 'quinceaneras', 'marine-ball', 'sweet-16-birthdays'],
  },
  {
    slug: 'sweet-16-birthdays',
    aliases: ['sweet-16-makeup', 'birthday-hair-and-makeup', 'milestone-birthday-glam'],
    name: 'Sweet 16 & Milestone Birthdays',
    tag: 'Sweet',
    badge: '#FF2D78',
    heroImage: '/special-events/ev-sweet16.webp',
    pills: ['Birthday Queen', 'Age-Appropriate Glam', 'Custom Curls', 'Nails & Lashes', 'Photo-Ready'],
    seoTitle: 'Sweet 16 & Birthday Hair & Makeup San Marcos, CA | Glitz',
    seoDescription: 'Celebrate with Sweet 16 & milestone birthday hair and makeup in San Marcos & San Diego. Custom curls, soft glam & squad sessions. Inquire online!',
    targetKeywords: [
      'sweet 16 makeup artist san marcos ca',
      'birthday hair and makeup san marcos',
      'milestone birthday glam north county san diego',
      'birthday party makeup vista ca',
      'sweet 16 hair styling north county',
      'birthday glam squad san diego',
      '21st birthday hair and makeup san marcos',
    ],
    h1: 'Sweet 16 & Birthday Hair & Makeup in San Marcos, CA',
    shortDesc: 'Celebrate your special year in style. Age-appropriate glam, show-stopping hairstyles, and birthday queen beauty in our San Marcos studio or on-location.',
    overview: [
      'Whether you are celebrating your milestone Sweet 16, turning 21, or marking a monumental 30th, 40th, or 50th birthday, you deserve to feel celebrated, pampered, and stunning. At Glitz & Glamour Studio in San Marcos, CA, we tailor birthday beauty to your exact personality—from fresh, youthful, age-appropriate radiance for Sweet 16s to glamorous, red-carpet transformations for major milestone years.',
      'Located at 935 W San Marcos Blvd in San Marcos (conveniently serving Vista, Carlsbad, Escondido, and all North County), our studio is equipped for both private birthday pampering and fun squad appointments. If you are hosting a grand party at a banquet hall or local restaurant, our mobile team can also come straight to your location.',
      'For Sweet 16 celebrations, our artists strike the ideal balance of elevated glam that enhances youthful beauty without looking heavy or overdone. For adult milestone celebrations, we craft sophisticated eye makeup, flawless skin contouring, and signature hair styling that holds its luster through cocktails, dining, and dancing.',
      'Make your birthday entrance unforgettable with hair and makeup crafted by artists who care about every detail.',
    ],
    servicesOffered: [
      {
        title: 'Sweet 16 "Birthday Royalty" Glam',
        desc: 'Age-appropriate glowing complexion, soft shimmering eye makeup, custom lashes, and bouncy curls or chic updo styling.',
      },
      {
        title: 'Milestone 21st, 30th, 40th & 50th Glam',
        desc: 'Full-service red carpet makeup and elevated hair styling tailored to your outfit and party venue.',
      },
      {
        title: 'Birthday Squad Mini-Sessions',
        desc: 'Coordinated hair and makeup appointments for your friends or family members attending the party.',
      },
      {
        title: 'Full Glam & Nails Combination',
        desc: 'Pair your special event styling with our signature manicure or acrylic nail art in our San Marcos salon.',
      },
    ],
    whatsIncluded: [
      'Style consultation matching your birthday outfit, color scheme, and lighting',
      'Skincare prep with hydration balance for camera-ready perfection',
      'Custom lash application (natural clusters or full strip lashes)',
      'Precision thermal styling (curls, waves, sleek blowouts, or updos)',
      'Long-wear setting spray that keeps you glowing all night',
    ],
    timelineGuide: [
      { step: 'Step 1', title: 'Pick Your Look', desc: 'Gather your outfit photos and makeup inspiration. Inquire 3 to 6 weeks before your birthday.' },
      { step: 'Step 2', title: 'Get Styled', desc: 'Relax in our San Marcos studio with our team, or welcome us to your venue.' },
      { step: 'Step 3', title: 'Celebrate Your Year', desc: 'Snap your birthday photos with complete confidence and make lasting memories.' },
    ],
    serviceAreas: {
      primary: 'San Marcos, CA (935 W San Marcos Blvd, Suite 101)',
      cities: ['San Marcos', 'Vista', 'Carlsbad', 'Escondido', 'Oceanside', 'Encinitas', 'San Elijo Hills'],
      venues: ['Lakehouse Resort', 'Local North County Restaurants & Event Spaces', 'Private Home Venues'],
    },
    pricingNote: 'Custom birthday pricing based on look complexity and party size. Inquire online for immediate availability.',
    faqs: [
      {
        q: 'Is the Sweet 16 makeup too heavy for a 16-year-old?',
        a: 'Not at all. We specialize in enhancing youthful beauty with fresh skin, soft blush, and flattering eyes, ensuring you look like the best version of yourself, never over-mature.',
      },
      {
        q: 'Can I get my nails done at the same appointment?',
        a: 'Yes! As a full-service beauty studio, we can coordinate your nail appointment (Gel-X, Acrylics, or Manicure) with your hair and makeup on the same day.',
      },
      {
        q: 'Do you offer touch-up lip products for the party?',
        a: 'Yes, we provide sample touch-up containers of your lip color so you can reapply after eating and drinking throughout your party.',
      },
    ],
    relatedSlugs: ['quinceaneras', 'weddings-bridal', 'on-location-hair-makeup', 'marine-ball'],
  },
  {
    slug: 'marine-ball',
    aliases: [
      'marine-corps-ball',
      'marine-corps-ball-hair-and-makeup',
      'camp-pendleton-marine-ball',
    ],
    name: 'Marine Corps Ball Hair & Makeup',
    tag: 'Oct–Dec Season',
    badge: '#E2C286',
    heroImage: '/special-events/ev-marine-ball.webp',
    pills: [
      'Starting at $200',
      'Near Camp Pendleton',
      'Flash-Proof HD Makeup',
      'Updos & Hollywood Waves',
      'Studio & Group Slots',
    ],
    seoTitle: 'Marine Corps Ball Hair & Makeup Near Camp Pendleton | Glitz',
    seoDescription:
      'Marine Corps Ball hair and makeup near Camp Pendleton & Oceanside. Flash-proof formal glam & updos from $200 at our San Marcos studio. Book online!',
    targetKeywords: [
      'marine corps ball hair and makeup',
      'camp pendleton hair and makeup',
      'marine ball makeup artist oceanside',
      'marine corps ball updo san marcos ca',
      'formal hair and makeup camp pendleton',
      'military ball hair and makeup north county san diego',
      'marine ball',
      'updo',
      'glam',
      'hair and makeup',
    ],
    h1: 'Marine Corps Ball Hair & Makeup Near Camp Pendleton, CA',
    shortDesc:
      'Long-wear formal hair and flash-proof HD makeup crafted for Marines, spouses, and guests attending the Marine Corps Birthday Ball near Camp Pendleton—starting at $200 in our San Marcos studio, or custom-quoted for hotel suites and groups.',
    overview: [
      'Celebrate the Marine Corps Birthday Ball looking effortlessly poised from cocktail hour and formal ceremony portraits through the last dance. Located just 20 to 25 minutes from Camp Pendleton’s Oceanside and San Luis Rey gates via CA-76 and CA-78, Glitz & Glamour Studio (935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078) specializes in formal evening glam for female Marines, spouses, dates, and ball guests across North County San Diego.',
      'Dress blues, evening gowns, indoor ballroom spotlights, and flash photography call for far more staying power than an everyday salon appointment. Our artists build humidity-resistant, zero-flashback HD complexions paired with tear-proof eye definition, tailored false lashes, and structured updos or Hollywood waves anchored to hold comfortably past midnight.',
      'Book our dedicated Marine Ball / Formal Event Hair + Makeup appointment online starting at $200 for one-on-one in-studio styling, or request a custom quote for back-to-back friend slots or hotel-suite team travel near Camp Pendleton, Oceanside, Vista, and Carlsbad.',
    ],
    servicesOffered: [
      {
        title: 'Formal HD Ball Makeup',
        desc: 'Zero-flashback complexion, soft-matte or dimensional glow finish, custom eye look, waterproof liner, and false lashes matched to your gown and uniform photos.',
      },
      {
        title: 'Structured Updos & Formal Waves',
        desc: 'Architectural low buns, classic chignons, sculpted twists, sleek blowouts, and Hollywood curls pinned for all-night movement.',
      },
      {
        title: 'Dedicated Hair + Makeup Package (From $200)',
        desc: 'Complete coordinated formal hair and HD glam makeup in our San Marcos studio—one focused appointment synced to your ball timeline.',
      },
      {
        title: 'Squad Slots & On-Location Requests',
        desc: 'Coordinated studio blocks for friends preparing together or hotel-suite artist inquiries near Camp Pendleton and Oceanside—confirmed directly with Jojo.',
      },
    ],
    whatsIncluded: [
      'Consultation tailored to gown neckline, hair density, and ceremonial lighting',
      'Light skincare prep for smooth, long-wear foundation performance',
      'Complimentary false lash application sized to your eye shape',
      'Heat-protected thermal styling and interlocking pins for zero-slip updo hold',
      'Setting mist built to resist ballroom heat, dancing, and outdoor coastal humidity',
    ],
    timelineGuide: [
      {
        step: 'Step 1',
        title: 'Lock Your Oct–Dec Spot Early',
        desc: 'Camp Pendleton Marine Corps Ball weekends fill quickly across October, November, and December—book 3 to 6 weeks ahead for prime afternoon slots.',
      },
      {
        step: 'Step 2',
        title: 'Prep Hair & Save Inspo',
        desc: 'Arrive with completely dry hair (washed the night before works best for hold), a clean moisturized face, and 2–3 inspiration photos plus your gown color.',
      },
      {
        step: 'Step 3',
        title: 'Easy Gate-to-Studio Drive',
        desc: 'Wear a button-down or zip-up top to protect your hair and makeup before changing for ball photos near Camp Pendleton or Oceanside resorts.',
      },
    ],
    serviceAreas: {
      primary: 'San Marcos, CA (935 W San Marcos Blvd, Suite 101) — ~20–25 min from Camp Pendleton',
      cities: [
        'Camp Pendleton',
        'Oceanside',
        'San Marcos',
        'Vista',
        'Carlsbad',
        'Escondido',
        'Fallbrook',
        'Encinitas',
        'San Diego',
      ],
      venues: [
        'MCB Camp Pendleton',
        'Pacific Views Event Center',
        'South Mesa Staff NCO Club',
        'The Seabird Ocean Resort (Oceanside)',
        'Omni La Costa Resort (Carlsbad)',
        'Westin Carlsbad Resort & Spa',
        'Cape Rey Carlsbad',
        'Downtown San Diego Waterfront Hotels',
      ],
    },
    pricingNote:
      'Dedicated in-studio Marine Ball / Formal Event Hair + Makeup starts at $200. Final quotes for clip-in extensions, intricate updo complexity, group appointments, or on-location travel are confirmed directly by Jojo at (760) 290-5910.',
    faqs: [
      {
        q: 'How much is Marine Corps Ball hair and makeup?',
        a: 'Our dedicated Marine Ball / Formal Event Hair + Makeup appointment starts at $200 in our San Marcos studio. Final pricing for extra hair length, clip-in extension blending, intricate pinned updos, group bookings, or on-location requests is confirmed directly by Jojo at (760) 290-5910.',
      },
      {
        q: 'How close is Glitz & Glamour Studio to Camp Pendleton?',
        a: 'Our studio is at 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078—about a 20 to 25-minute drive from Camp Pendleton’s Oceanside / Main Gate and nearby Oceanside oceanfront hotels via CA-76 and CA-78.',
      },
      {
        q: 'Can you do sleek regulation-neat buns or formal updos that last all night?',
        a: 'Yes! We specialize in crisp sleek chignons, textured low buns, Hollywood curls, and complex updos engineered with heat sealants and interlocking bobby-pin anchors so your hair holds comfortably through ceremony, dinner, and dancing.',
      },
      {
        q: 'Will my makeup create white flashback in evening ball photography?',
        a: 'Never. We select camera-tested, zero-flashback setting powders and waterproof eye formulas designed specifically for warm ballroom spotlights, coastal humidity, and flash photos.',
      },
      {
        q: 'Can friends book together or request hotel getting-ready service near Oceanside?',
        a: 'Yes. Friends can book back-to-back studio slots online or submit a quick inquiry for coordinated group scheduling and on-location hotel requests, which Jojo confirms based on date, headcount, and location.',
      },
      {
        q: 'When should I reserve my Oct–Dec Marine Ball appointment?',
        a: 'Marine Corps Ball season creates heavy Friday and Saturday demand from October through December. Booking 3 to 6 weeks ahead gives you the best choice of afternoon appointment windows.',
      },
    ],
    relatedSlugs: ['on-location-hair-makeup', 'weddings-bridal', 'quinceaneras', 'sweet-16-birthdays'],
  },
];

/**
 * Slugs list for static path generation
 */
export const ALL_SPECIAL_EVENT_SLUGS = SPECIAL_EVENTS_DETAILED.map(e => e.slug);

/**
 * Retrieve special event detailed record by slug or alias
 */
export function getSpecialEventBySlug(slug: string): DetailedSpecialEvent | undefined {
  const clean = slug.toLowerCase().trim();
  return SPECIAL_EVENTS_DETAILED.find(
    e => e.slug.toLowerCase() === clean || e.aliases.some(a => a.toLowerCase() === clean)
  );
}
