'use client';
import { useState } from 'react';
import { Phone } from 'lucide-react';
import { DESTS } from '@/lib/destinations';
import { HOSTED, RATINGS } from '@/lib/trust';
import { SearchCapsule } from './SearchCapsule';
import { Print } from './Print';
import { Birds, CraneMark } from './art';
import { Ambience } from './Ambience';

export function Hero() {
  const [id, setId] = useState('tosh');
  const [flights, setFlights] = useState(0); // remounting <Birds> replays the take-off
  const dest = DESTS.find((d) => d.id === id)!;

  return (
    <main className="hero">
      <nav className="nav">
        <a href="#" className="brand" aria-label="Whoopers home">
          <CraneMark />
          Whoopers
        </a>
        <div className="links glass-yellow">
          {['Hostels', 'Trips', 'Workations', 'Store'].map((l, i) => (
            <a key={l} href="#" aria-current={i === 0 ? 'page' : undefined}>
              {l}
            </a>
          ))}
        </div>
        <a href="tel:+918929056612" className="cta">
          <span>
            <b>Enquire</b>
            <small>+91 89290 56612</small>
          </span>
          <i aria-hidden>
            <Phone size={15} strokeWidth={2.2} />
          </i>
        </a>
      </nav>

      <div className="copy">
        <h1>
          <span className="solo">Check in solo.</span>
          <br />
          Check out with a{' '}
          <em onMouseEnter={() => setFlights((f) => f + 1)}>
            flock.
            <Birds key={flights} delay={flights ? 0 : 2} />
          </em>
        </h1>
        <p className="sub">
          Six themed hostels across Himachal and South Goa. Bunk beds, bonfires, and a common room that never quite empties.
        </p>
        <SearchCapsule dest={id} onDest={setId} />
        <p className="proof">
          {RATINGS.map((r) => (
            <span key={r.source}>
              <b>★ {r.score}</b> on {r.source}
            </span>
          ))}
          <span>
            <b>{HOSTED.guests}</b> backpackers since {HOSTED.since}
          </span>
        </p>
      </div>

      <Print className="print" src={dest.img} focus={dest.focus} cuts={dest.cuts} label={`${dest.name}, ${dest.region}`} />
      <Ambience />
    </main>
  );
}
