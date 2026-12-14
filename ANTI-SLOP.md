# Anti-slop rules for the Whoopers revamp

Checklist of things that make a site read as AI-generated or template-made. Check every section against it before shipping.

## Fonts to avoid (overused AI/template defaults)

| Font | Why it's a tell |
|---|---|
| **Inter** | The default of every AI-generated and shadcn site. The biggest tell. |
| **Poppins** | Default "friendly startup" font. The current Whoopers site already uses it. |
| **Montserrat** | Overused for wide uppercase headings. |
| **Roboto / Open Sans / Lato** | Look like an unstyled Google default. |
| **Plus Jakarta Sans, DM Sans, Manrope, Outfit, Sora, Urbanist** | The "2024 SaaS landing page" set. |
| **Space Grotesk** | The AI pick when it's trying to look "quirky/techy". |
| **Playfair Display / Cormorant** paired with a sans | The "luxury" AI pairing; the current hero serif reads like this. |
| **Geist** | Vercel's default; now everywhere. |
| **Gradient text in Clash Display / Satoshi** | Fine fonts, but used constantly by AI-generated "creative agency" sites. |

### Better directions for Whoopers (loud, backpacker, poster-like)
- **Display:** a condensed or chunky grotesk with character, e.g. *Anton*, *Bricolage Grotesque*, *Archivo Black / Archivo Expanded*, *Familjen Grotesk*, *Unbounded*, or a paid face (*GT Alpina*, *Druk*, *Monument Extended*, *PP Neue Machina*, *Migra*).
- **Body:** something readable that isn't Inter, e.g. *Instrument Sans*, *Hanken Grotesk*, *Schibsted Grotesk*, *Public Sans*, *Work Sans*.
- **Accent:** a hand or marker style for stickers and annotations, used sparingly (*Caveat Brush*, *Permanent Marker*), or a mono for small labels (*JetBrains Mono*, *IBM Plex Mono*).
- Use one display font and one body font. A third only for tiny accents.

## Visual tells

- **Purple-to-blue (or pink-to-orange) gradients** on backgrounds, buttons or text.
- **Gradient text on headings.**
- **Glassmorphism everywhere:** frosted cards, `backdrop-blur` on everything.
- **Blurry glowing blobs / orbs** in the background.
- **Every card is `rounded-2xl` with a soft shadow** and the same padding, in endless 3-column grids.
- **Icon-in-a-rounded-square + title + 2 lines** feature cards (the "Features" grid).
- **Lucide/Heroicons line icons** for everything, especially sparkles ✨, rockets 🚀, zaps ⚡, shields.
- **Emoji used as icons** in headings or bullets.
- **Pill badge above the hero:** "✨ New — Introducing X →".
- **Centered hero, huge headline, subtext, two buttons (primary + ghost), then a fake dashboard/mockup.**
- **Grid / dot pattern backgrounds** with a radial fade.
- **Bento grids** used just because they're trendy.
- **Dark mode with neon accent borders** (`border-white/10`, glowing hover).
- **Fake stats** ("10,000+ happy customers", "99.9% uptime") with no source.
- **Fake testimonials** with stock avatars, 5 stars and generic praise.
- **Logo cloud of fake or irrelevant brands** in greyscale.
- **Perfectly symmetric layouts.** Nothing overlaps, breaks the grid or bleeds off the edge.
- **Stock photos of smiling people at laptops**, or AI-generated images (waxy skin, wrong hands, warped text).
- **Same section rhythm repeated:** heading + subheading + grid, over and over.
- **Uniform spacing everywhere** (`py-24` on every section), with no tension or rhythm.
- **Fade-up-on-scroll for every single element.**
- **Hover-scale 1.05 on every card.**
- **Marquee of logos** that does nothing.
- **FAQ accordion + CTA banner + 4-column footer** as the automatic ending.
- **shadcn/ui components left unstyled.** Recognisable instantly.

## Copy tells

- Words: *elevate, unlock, seamless, unleash, empower, revolutionize, effortless, cutting-edge, game-changer, next-level, supercharge, harness, delve, curated, tailored, journey, embark, vibrant, nestled, hidden gem, tapestry, immersive, unforgettable, discover the magic of.*
- "**Your journey starts here.**" / "**Experience X like never before.**" / "**Where X meets Y.**"
- **Triplets:** "Explore. Connect. Unwind." (The current "DREAM. TRAVEL. WHOOPERS" is in this territory.)
- **Em-dash heavy** sentences — like this — everywhere.
- **"Not just X, it's Y."**
- Headlines that could fit any company. Swap the brand name and it still works = slop.
- Every section starts with a 2–3 word eyebrow label in caps ("OUR STORY", "WHY CHOOSE US").
- "**Why choose us?**" sections with 3–4 generic benefits.
- Overly polished, no slang, no opinions, no humour.

## Interaction / build tells

- Cursor-follow glow, spotlight effects, sparkle cursors.
- Typing / text-scramble animation in the hero.
- Number count-up animations on stats.
- Sticky navbar with blur that looks exactly like every Next.js template.
- Big "Get Started" buttons that lead nowhere.
- Dark/light toggle nobody asked for.
- Lighthouse-killing animation libraries for effects CSS can do.

## What to do instead (for Whoopers specifically)

- **Real photos only:** the property, the bonfires, the themed rooms, real guests. Grainy and candid beats polished.
- **Lean into the brand:** that sunny yellow, black, the crane. Use them flat and bold, poster/zine style, not gradients.
- **Texture and imperfection:** stickers, tape, stamps, hand-drawn arrows, polaroid crops, ticket/boarding-pass shapes, rotated elements, things that overlap.
- **Specific copy in a real voice:** "₹599 a bed, bonfire included", "Jibhi: 2,100 m, no network, zero regrets", "The Central Perk couch is real. Yes, you can sit on it."
- **Real numbers and real reviews** (Google / Hostelworld), with source and name.
- **Vary the layouts:** not every section a centered grid. Mix full-bleed, offset, asymmetric, horizontal scroll.
- **Restrained motion:** one or two meaningful animations, not fade-up on everything.
- **Mobile-first:** backpackers book on phones.
