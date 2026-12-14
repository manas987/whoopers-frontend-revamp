'use client';
import { useState } from 'react';
import { Phone } from 'lucide-react';
import { DESTS } from '@/lib/destinations';
import { CraneMark } from './art';
import { Print } from './Print';

// ponytail: partners are typeset names, not logos. Swap in monochrome logo SVGs when we have them.
const PARTNERS = ['Curly Tales', 'Hindustan Times', 'LBB', 'Radio City', 'Tripoto', 'SO Delhi'];
const COLS: [string, string[]][] = [
  ['Hostels', DESTS.map((d) => d.name)],
  ['Company', ['About us', 'Contact us', 'Workations', 'Blogs']],
  ['Useful links', ['Terms & conditions', 'Privacy policy', 'Our store', 'Join us']],
  ['Follow', ['Instagram', 'YouTube', 'Facebook', 'X']],
];
const beach = DESTS.find((d) => d.id === 'palolem')!;

export function Footer() {
  const [joined, setJoined] = useState(false);

  return (
    <footer className="foot">
      <div className="foot-top">
        <div>
          <h2>
            Questions before you pack?
            <br />
            <span>Just ask.</span>
          </h2>
          <div className="reach">
            <a href="tel:+918929056612" className="glass-yellow">
              <Phone size={15} strokeWidth={2.2} aria-hidden />
              +91 89290 56612
            </a>
            <a href="mailto:info@whoopers.in">info@whoopers.in</a>
          </div>
        </div>

        <form
          className="news"
          onSubmit={(e) => {
            e.preventDefault();
            // ponytail: no mailing list backend yet, so this only thanks them.
            setJoined(true);
          }}
        >
          <label htmlFor="news-email">
            <b>Postcards from the road</b>
            New hostels, trips and offers. Once a month at most.
          </label>
          <div className="news-row">
            <input id="news-email" type="email" required placeholder="you@example.com" autoComplete="email" disabled={joined} />
            <button type="submit" disabled={joined}>
              {joined ? "You're in" : 'Sign up'}
              <i aria-hidden>{joined ? '✓' : '→'}</i>
            </button>
          </div>
        </form>
      </div>

      <div className="foot-grid">
        <div className="foot-brand">
          <a href="#" className="brand" aria-label="Whoopers home">
            <CraneMark />
            Whoopers
          </a>
          <p>Six themed hostels for backpackers, from the Parvati valley to the beaches of South Goa.</p>
        </div>
        {COLS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h3>{title}</h3>
            {links.map((l) => (
              <a key={l} href="#">
                {l}
              </a>
            ))}
          </nav>
        ))}
      </div>

      {/* The page opens on the mountains and closes on the beach, with the credits printed over it. */}
      <div className="foot-end">
        <Print still className="print foot-print" src={beach.img} focus={beach.focus} cuts={beach.cuts} label={`${beach.name}, ${beach.region}`} />
        <div className="press">
          <span>As seen in</span>
          <ul>
            {PARTNERS.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        <p className="legal">
          <span>© {new Date().getFullYear()} Whoopers. All rights reserved.</span>
          <span>From the mountains to the sea</span>
        </p>
      </div>
    </footer>
  );
}
