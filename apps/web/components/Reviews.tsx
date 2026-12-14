import { Check } from 'lucide-react';
import { DESTS } from '@/lib/destinations';
import { PARTNERS, POLICIES, REVIEWS } from '@/lib/trust';

// What guests say, as postcards sent from the hostel they stayed at: their words on the left
// in the hand-drawn face, a stamp of the place and a postmark on the right, their name on the
// address lines. Then the promises for booking direct, and the partners.
export function Reviews() {
  return (
    <section className="voices" aria-labelledby="voices-title">
      <header>
        <h2 id="voices-title">
          Notes from the
          <br />
          <span>common room.</span>
        </h2>
      </header>

      <div className="postcards">
        {REVIEWS.map((r) => {
          const d = DESTS.find((x) => x.name === r.stay)!;
          return (
            <div key={r.name} className="postcard">
              <figure>
              <blockquote>{r.quote}</blockquote>
              <div className="back">
                <div className="stamp" aria-hidden>
                  <div>
                    <span style={{ backgroundImage: `url(${d.img})`, backgroundPosition: `50% ${d.focus * 100}%` }} />
                  </div>
                </div>
                <Postmark place={d.name} region={d.region} />
                <figcaption>
                  <span>{r.name}</span>
                  <span>{r.from}</span>
                  <small>★★★★★ on {r.source}</small>
                </figcaption>
              </div>
              </figure>
            </div>
          );
        })}
      </div>

      <ul className="promises">
        {POLICIES.map((p) => (
          <li key={p}>
            <i aria-hidden>
              <Check size={14} strokeWidth={2.5} />
            </i>
            {p}
          </li>
        ))}
      </ul>

      <div className="partners">
        <p>
          <b>Our partners</b>
          The brands and press we work with.
        </p>
        <ul>
          {PARTNERS.map((p) => (
            <li key={p.name}>
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.logo} alt={p.name} width={150} height={80} loading="lazy" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// A round cancellation mark: the place round the rim, the year in the middle, wavy lines trailing off.
function Postmark({ place, region }: { place: string; region: string }) {
  const id = `rim-${place}`;
  return (
    <svg className="postmark" viewBox="0 0 150 80" aria-hidden>
      <defs>
        <path id={id} d="M 40 40 m -27 0 a 27 27 0 1 1 54 0 a 27 27 0 1 1 -54 0" />
      </defs>
      <circle cx="40" cy="40" r="35" />
      <circle cx="40" cy="40" r="20" />
      <text>
        <textPath href={`#${id}`} startOffset="2%">
          {`${place} · ${region} ·`.toUpperCase()}
        </textPath>
      </text>
      <text x="40" y="44" textAnchor="middle" className="year">
        2026
      </text>
      {[28, 40, 52].map((y) => (
        <path key={y} d={`M 78 ${y} q 9 -6 18 0 t 18 0 t 18 0 t 18 0`} />
      ))}
    </svg>
  );
}
