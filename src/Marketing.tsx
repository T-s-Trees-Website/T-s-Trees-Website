import { useEffect, useRef, useState } from "react";
import { siteAssets as art } from "./siteAssets";

import {
  services,
  navServices,
  phone,
  quote,
  reviewsUrl,
  areas,
  countyText,
} from "./business";

function Actions({ light = false }: { light?: boolean }) {
  return (
    <div className="tt-actions">
      <a className={"tt-button " + (light ? "sand" : "rust")} href={phone}>
        Call us now!
      </a>
      <a className={"tt-button " + (light ? "rust" : "olive")} href={quote}>
        Get a free quote
      </a>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState(false);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setSub(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);
  return (
    <header
      className="tt-head"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setSub(false);
          setOpen(false);
        }
      }}
    >
      <div className="tt-head-inner">
        <a href="/" aria-label="T’s Trees home">
          <img src={art.logo} alt="T’s Trees" />
        </a>
        <button
          className="tt-menu"
          aria-controls="tt-nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          Menu {open ? "×" : "☰"}
        </button>
        <nav
          ref={nav}
          id="tt-nav"
          className={open ? "visible" : ""}
          aria-label="Main navigation"
        >
          <a href="/">Home</a>
          <div className="tt-sub">
            <button aria-expanded={sub} onClick={() => setSub(!sub)}>
              Services
            </button>
            {sub && (
              <div className="tt-sub-links">
                <a href="/services">All services</a>
                {navServices.map((s) => (
                  <a key={s.slug} href={"/services/" + s.slug}>
                    {s.name}
                  </a>
                ))}
              </div>
            )}
          </div>
          <a href="/about">About</a>
          <a href="/gallery">Gallery</a>
          <a href="/contact">Contact</a>
        </nav>
        <Actions />
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="tt-foot">
      <div className="tt-foot-inner">
        <div className="tt-foot-brand">
          <a href="/">
            <img src={art.footerLogo} alt="T’s Trees" />
          </a>
          <p>
            <a href="mailto:tstreesllc@gmail.com">tstreesllc@gmail.com</a> | 
            <a href={phone}>(518) 221-5323</a>
          </p>
          <div className="tt-actions">
            <a className="tt-button rust" href={quote}>
              Request a Quote
            </a>
            <a href="https://www.facebook.com/SaveTheElm/">
              <img src={art.facebook} alt="Facebook" />
            </a>
            <a href="https://www.tiktok.com/@Tree_Toks">
              <img src={art.tiktok} alt="TikTok" />
            </a>
          </div>
        </div>
        <div>
          <h2>Navigate</h2>
          {["Home", "Services", "About", "Gallery", "Contact", "Blog"].map(
            (label) => (
              <a
                key={label}
                href={
                  label === "Home"
                    ? "/"
                    : label === "Blog"
                      ? "https://www.tstreesny.com/blog"
                      : "/" + label.toLowerCase()
                }
              >
                {label}
              </a>
            ),
          )}
          <a href="/#owner">Owner dashboard</a>
        </div>
        <div>
          <h2>Our services</h2>
          {navServices.map((s) => (
            <a key={s.slug} href={"/services/" + s.slug}>
              {s.name}
            </a>
          ))}
        </div>
        <div>
          <h2>Service areas</h2>
          {areas.map((a) => (
            <span key={a}>{a}, NY</span>
          ))}
        </div>
      </div>
    </footer>
  );
}

const badges = [
  ["insured", "Fully insured"],
  ["experience", "Years of experience"],
  ["emergency", "Emergency services"],
  ["local", "Locally owned"],
  ["estimates", "Free estimates"],
];
export function Badges() {
  return (
    <ul className="tt-badges">
      {badges.map(([icon, label]) => (
        <li key={icon}>
          <img loading="lazy" src={"/trees/badge-" + icon + ".svg"} alt="" />
          {label}
        </li>
      ))}
    </ul>
  );
}

function AboutBlock() {
  return (
    <section className="tt-about">
      <div>
        <h2>About Us</h2>
        <p>
          For over a decade, homeowners across New York’s Capital Region have
          called T’s Trees for pruning, removals and emergency tree work.
        </p>
        <p>
          From a single overhanging limb to a storm-damaged tree, our insured
          crew takes care of the climbing, cutting and cleanup.
        </p>
        <div className="tt-actions">
          <a className="tt-button rust" href={phone}>
            Call us now!
          </a>
          <a className="tt-button sand" href={quote}>
            Get a free quote
          </a>
        </div>
      </div>
      <img
        src={art.about}
        alt="T’s Trees work truck on the job"
        loading="lazy"
      />
    </section>
  );
}

function ServiceCards({ grid = false }: { grid?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  function scroll(direction: number) {
    const el = track.current;
    if (!el) return;
    const step =
      (el.firstElementChild?.getBoundingClientRect().width ?? 260) + 10;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    const left =
      direction === 1 && atEnd
        ? 0
        : direction === -1 && el.scrollLeft < 2
          ? el.scrollWidth
          : el.scrollLeft + step * direction;
    el.scrollTo({ left, behavior: "smooth" });
  }
  return (
    <section className="tt-services">
      <h2>Our Services</h2>
      <p>Tree care for a healthier landscape and a safer property.</p>
      <div className="tt-slider">
        {!grid && (
          <button aria-label="Previous services" onClick={() => scroll(-1)}>
            ‹
          </button>
        )}
        <div className={"tt-service-list" + (grid ? " grid" : "")} ref={track}>
          {services.map((s) => (
            <a
              className="tt-service-card"
              key={s.slug}
              href={"/services/" + s.slug}
            >
              <img src={s.image} alt="" loading="lazy" />
              <div>
                <h3>{s.name}</h3>
                <p>{s.summary}</p>
              </div>
            </a>
          ))}
        </div>
        {!grid && (
          <button aria-label="Next services" onClick={() => scroll(1)}>
            ›
          </button>
        )}
      </div>
    </section>
  );
}

export function Banner() {
  return (
    <section
      className="tt-banner"
      style={{
        backgroundImage:
          "linear-gradient(#30342ac7,#30342ac7),url(" + art.banner + ")",
      }}
    >
      <h2>Ready to get started?</h2>
      <p>Tell us about your project and request a free estimate.</p>
      <Actions light />
    </section>
  );
}

const reviews = [
  [
    "James Wehrenberg",
    "109500209295701568773",
    "August 20, 2026",
    "They met me at the site and gave me a reasonable quote.",
  ],
  [
    "Michael Clark",
    "114703906365034065532",
    "August 20, 2026",
    "Thomas is an expert experienced climber and the tree was dropped perfectly.",
  ],
  [
    "Aimee R",
    "114107336611230687543",
    "July 31, 2026",
    "Professional, on time, and didn’t leave a branch behind!",
  ],
  [
    "Donna",
    "107633811556760834608",
    "July 30, 2026",
    "Tom did a fantastic job for an emergency call-out for our neighborhood.",
  ],
  [
    "Kenneth Blodgett",
    "117280091381253043625",
    "July 28, 2026",
    "What a great Crew!",
  ],
];
export function Reviews() {
  const [offset, setOffset] = useState(0);
  return (
    <section className="tt-reviews" id="reviews">
      <h2>Why Neighbors Recommend T’s Trees</h2>
      <div className="tt-review-row">
        <a className="tt-rating" href={reviewsUrl}>
          T’s Trees LLC
          <br />
          <span>★★★★★</span>
          <small>Google Reviews</small>
        </a>
        <div className="tt-review-list">
          {Array.from(
            { length: 3 },
            (_, i) => reviews[(offset + i) % reviews.length],
          ).map(([name, id, date, excerpt]) => (
            <a
              key={id}
              className="tt-review"
              href={
                "https://www.google.com/maps/contrib/" +
                id +
                "/place/ChIJF6PGVdDBs04RnLep_gjcwRA"
              }
            >
              <strong>{name}</strong>
              <small>{date}</small>
              <span aria-label="5 stars">★★★★★</span>
              <p>“{excerpt}”</p>
            </a>
          ))}
        </div>
        <button
          aria-label="Next reviews"
          onClick={() => setOffset((offset + 1) % reviews.length)}
        >
          ›
        </button>
      </div>
    </section>
  );
}

export function Gallery({
  full = false,
  images = art.gallery,
}: {
  full?: boolean;
  images?: readonly string[];
}) {
  const [expanded, setExpanded] = useState(full);
  const [active, setActive] = useState<number | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  function close() {
    modal.current?.close();
    setActive(null);
  }
  function step(delta: number) {
    setActive((i) => ((i ?? 0) + images.length + delta) % images.length);
  }
  return (
    <section className="tt-gallery" aria-label="Project gallery">
      <div className={expanded ? "" : "tt-gallery-preview"}>
        <div className={"tt-mosaic" + (expanded ? " expanded" : "")}>
          {images.slice(0, expanded ? images.length : 10).map((image, i) => (
            <button
              key={image}
              aria-label={"Open project photo " + (i + 1)}
              onClick={() => {
                setActive(i);
                modal.current?.showModal();
              }}
            >
              <img
                src={image}
                alt={"Tree care project " + (i + 1)}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      </div>
      {!full && (
        <button
          className="tt-button brown"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "See less" : "See more"}
        </button>
      )}
      <dialog
        ref={modal}
        className="tt-lightbox"
        onClose={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
      >
        <button autoFocus aria-label="Close photo" onClick={close}>
          ×
        </button>
        {active !== null && (
          <>
            <img
              src={images[active]}
              alt={"Tree care project " + (active + 1)}
            />
            <div>
              <button aria-label="Previous photo" onClick={() => step(-1)}>
                ‹
              </button>
              <span>
                {active + 1} / {images.length}
              </span>
              <button aria-label="Next photo" onClick={() => step(1)}>
                ›
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}

export function Region() {
  return (
    <section className="tt-region">
      <h2>Expert Tree Care Across the Capital Region</h2>
      <ul>
        {[
          "10+ years of experience",
          "Insured & safety focused",
          "Locally owned",
          "Emergency services",
        ].map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p>Get in touch for a free, no-obligation estimate.</p>
      <Actions light />
      <h3>{countyText}</h3>
      <iframe
        title="Map of the Capital Region service area"
        src="https://maps.google.com/maps?q=Colonie%2C%20NY&z=9&output=embed"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  );
}

export function Home() {
  return (
    <main className="tt-public">
      <section
        className="tt-hero"
        style={{
          backgroundImage:
            "linear-gradient(#10100e99,#10100e99),url(" + art.hero + ")",
        }}
      >
        <div>
          <h1>Don’t Spread Disease, Call T’s Trees!</h1>
          <p>
            Professional tree care for New York’s Capital Region.
            <br />
            Our crew handles tree removal, pruning and seasonal maintenance,
            from the first assessment through cleanup.
          </p>
          <p>
            Locally owned and fully insured, with over 10 years in tree care.
            <br />
            Serving Albany, Troy, Schenectady, Saratoga Springs and nearby
            communities.
          </p>
          <a className="tt-button rust" href={quote}>
            Get a free quote today!
          </a>
        </div>
      </section>
      <Badges />
      <AboutBlock />
      <ServiceCards />
      <Banner />
      <Reviews />
      <Gallery />
      <Region />
    </main>
  );
}
export { Actions };
export function ReviewBadge() {
  const [expanded, setExpanded] = useState(true);
  return (
    <aside className="tt-review-badge" aria-label="Google reviews">
      <a href={reviewsUrl} aria-label="Read reviews of T’s Trees on Google">
        <b aria-hidden="true">G</b>
        {expanded && (
          <span>
            <strong>5.0 ★★★★★</strong>
            <small>Google reviews</small>
          </span>
        )}
      </a>
      <button
        aria-label={expanded ? "Minimize review badge" : "Expand review badge"}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "−" : "+"}
      </button>
    </aside>
  );
}
