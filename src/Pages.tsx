import { pageImages, siteAssets } from "./siteAssets";
import { Actions, Badges, Banner, Gallery, Region, Reviews } from "./Marketing";
import { phone, quote, services } from "./business";

export function AboutPage() {
  const questions = [
    [
      "Can I get a free estimate?",
      "Yes. Describe the work in the quote form or call the crew to arrange an estimate.",
    ],
    [
      "Why choose T’s Trees?",
      "T’s Trees is locally owned and insured, with more than a decade of hands-on tree care in the Capital Region.",
    ],
    [
      "Which services are available?",
      "The crew offers tree removal, pruning, hedge trimming, stump grinding, lot clearing, hauling and aerial cat rescue.",
    ],
  ];
  return (
    <main className="tt-public">
      <section className="tt-about tt-story">
        <div>
          <h1>Why choose T’s Trees?</h1>
          <p>
            Our team has spent more than a decade caring for trees across the
            Capital Region. We work with homeowners on everything from
            preventive pruning to emergency removals.
          </p>
          <p>
            Every job starts with the tree, its surroundings and a plan to
            protect the property below.
          </p>
        </div>
        <img
          src={pageImages.about}
          alt="T’s Trees climber at work in the canopy"
        />
      </section>
      <section className="tt-faq">
        <h2>FAQ</h2>
        {questions.map(([q, a]) => (
          <article key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </article>
        ))}
      </section>
      <Reviews />
    </main>
  );
}

function PhotoTitle({
  title,
  image,
  subtitle,
  cta,
}: {
  title: string;
  image: string;
  subtitle: string;
  cta?: boolean;
}) {
  return (
    <div
      className="tt-photo-title"
      style={{
        backgroundImage:
          "linear-gradient(#151a16ab,#151a16ab),url(" + image + ")",
      }}
    >
      <h1>{title}</h1>
      <p>{subtitle}</p>
      {cta && (
        <a className="tt-button rust" href={quote}>
          Get a free quote today!
        </a>
      )}
    </div>
  );
}

export function GalleryPage() {
  return (
    <main className="tt-public tt-gallery-page">
      <PhotoTitle
        title="Our best work"
        image={pageImages.galleryHero}
        subtitle="A closer look at our crew’s work around the Capital Region."
        cta
      />
      <Gallery full images={pageImages.gallery} />
    </main>
  );
}

export function ServicesPage() {
  return (
    <main className="tt-public">
      <PhotoTitle
        title="Our services"
        image={pageImages.servicesHero}
        subtitle="Local tree care with safety at the center of every job."
      />
      <div className="tt-directory">
        {[6, 0, 1, 4, 5, 3, 2]
          .map((i) => services[i])
          .map((s) => (
            <article key={s.slug}>
              <img src={s.image} alt="" loading="lazy" />
              <div>
                <h2>{s.name}</h2>
                <p>{s.summary}</p>
                <a className="tt-button rust" href={"/services/" + s.slug}>
                  Learn more
                </a>
              </div>
            </article>
          ))}
      </div>
      <Region />
    </main>
  );
}

export function ServicePage({
  service,
}: {
  service: (typeof services)[number];
}) {
  const photos: readonly string[] =
    service.slug in pageImages.services
      ? pageImages.services[service.slug as keyof typeof pageImages.services]
      : [service.image];
  return (
    <main className="tt-public">
      <section className="tt-detail">
        <div>
          <h1>{service.name}</h1>
          <p>{service.summary}</p>
          <a className="tt-button rust" href={quote}>
            Get a free quote!
          </a>
        </div>
        <img src={photos[0]} alt={service.name + " work by T’s Trees"} />
      </section>
      <section className="tt-service-info">
        <p>
          For a {service.name.toLowerCase()} estimate, tell us where the work is
          needed, what you’ve noticed and how we can reach you. Our crew will
          review the details and discuss the next step.
        </p>
        {photos.length > 1 && <Gallery full images={photos.slice(1)} />}
      </section>
      <Banner />
    </main>
  );
}

export function ContactIntro() {
  return (
    <div className="tt-public">
      <section
        className="tt-contact"
        style={{
          backgroundImage:
            "linear-gradient(#423d3355,#423d3355),url(" +
            pageImages.contact +
            ")",
        }}
      >
        <div className="tt-contact-panel">
          <div>
            <h1>Contact Us Today!</h1>
            <p>
              Talk to T’s Trees about pruning, removal or emergency tree work in
              the Capital Region.
            </p>
            <p>Contact us for a free estimate.</p>
            <div className="tt-contact-details">
              <div>
                <h3>Phone</h3>
                <a href={phone}>(518) 221-5323</a>
              </div>
              <div>
                <h3>Email</h3>
                <a href="mailto:tstreesllc@gmail.com">tstreesllc@gmail.com</a>
              </div>
            </div>
            <h3>Follow us on socials!</h3>
            <div className="tt-social">
              <a href="https://www.facebook.com/SaveTheElm/">
                <img src={siteAssets.facebook} alt="Facebook" />
              </a>
              <a href="https://www.tiktok.com/@Tree_Toks">
                <img src={siteAssets.tiktok} alt="TikTok" />
              </a>
            </div>
          </div>
          <aside>
            {[0, 6, 3, 1, 5, 4].map((i) => (
              <a key={i} href={"/services/" + services[i].slug}>
                {services[i].name}
              </a>
            ))}
            <Actions light />
          </aside>
        </div>
      </section>
      <Badges />
    </div>
  );
}
