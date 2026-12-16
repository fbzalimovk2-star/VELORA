"use client";
import { useState, useSyncExternalStore, useContext } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowLeft, ArrowUpRight } from "lucide-react";
import { LazyMotion, domAnimation, m } from "motion/react";
import { Grid, catalog, categoryLink, editLink } from "./storefront";
import { Context } from "./customer-store";
import { brandLink, edits, detail } from "./products";
const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(update: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
export function Home() {
  const { products, brands, categories } = useContext(Context);
  const [slide, set] = useState(0);
  const [loaded, setLoaded] = useState([0]);
  const [previous, setPrevious] = useState(0);
  const displayed = loaded.includes(slide) ? slide : previous;
  function advance(delta: number) {
    setPrevious(displayed);
    set((slide + delta + edits.length) % edits.length);
  }
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const reveal = {
    initial: reduced ? false : { opacity: 0.95, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.5 },
  };
  const scent = products.find(
    (p) => p.id === 5 && p.name === "Ambre 04" && p.brand === "Atelier Bois",
  );
  const categoryPicks = [1, 0, 2, 3, 5].flatMap((id) =>
    products.filter((p) => p.id === id),
  );
  const trending = [0, 4, 2, 1].flatMap((id) =>
    products.filter((p) => p.id === id),
  );
  const featured = [
    ...trending,
    ...products.filter((p) => !trending.includes(p)),
  ].slice(0, 4);
  return (
    <LazyMotion features={domAnimation}>
      <section
        className="hero"
        aria-label="Featured collections"
        aria-roledescription="carousel"
      >
        {edits.map((edit, i) => (
          <m.div
            key={edit}
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: displayed === i ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : 0.65 }}
          >
            {(slide === i || loaded.includes(i)) && (
              <Image
                onLoad={() => {
                  if (i !== 0)
                    setLoaded((ids) => (ids.includes(i) ? ids : [...ids, i]));
                }}
                src={"/hero" + i + ".webp"}
                alt=""
                fill
                preload={i === 0}
                loading={i === 0 ? undefined : "eager"}
                sizes="(max-width: 767px) 900px, 100vw"
              />
            )}
          </m.div>
        ))}
        <div className="copy relative" aria-live="polite">
          <m.div
            key={slide}

            initial={reduced || slide === 0 ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.4 }}
          >
            <h1>
              {["The Autumn", "Golden", "Quiet"][slide]}
              <br />
              <i>{["Edit", "Details", "Living"][slide]}</i>
            </h1>
            <p>
              {
                [
                  "Soft knits, burnished leather and the season’s richest shades.",

                  "Sculpted gold and polished finishes that catch the light.",

                  "Warm light and tactile ceramics for a slower evening.",
                ][slide]
              }
            </p>
          </m.div>
          <Link className="btn light" href={editLink(slide)}>
            Shop the collection <ArrowRight />
          </Link>
        </div>
        <div className="controls flex items-center gap-4">
          <button aria-label="Previous collection" onClick={() => advance(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Next collection" onClick={() => advance(1)}>
            <ArrowRight />
          </button>
        </div>
        <div className="counter flex items-center gap-4">
          0{slide + 1}
          <span>
            <b style={{ width: ((slide + 1) * 100) / 3 + "%" }} />
          </span>
          03
        </div>
      </section>
      {!products.length ? (
        <section className="wrap empty-results">
          <h2>No products available</h2>
          <p>Check back for new arrivals.</p>
        </section>
      ) : (
        <>
          <section className="wrap" id="categories">
            <div className="heading">
              <h2>Shop by category</h2>
              <Link href={catalog}>
                View all <ArrowRight />
              </Link>
            </div>
            <div className="cats grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                ...new Set([
                  ...categoryPicks.map((p) => p.category),
                  ...categories,
                ]),
              ].map((category) => {
                const p =
                  categoryPicks.find((p) => p.category === category) ??
                  products.find((p) => p.category === category);
                if (!p) return null;
                return (
                  <Link
                    className="tile"
                    key={category}
                    href={categoryLink(p.category)}
                  >
                    <div className="photo">
                      <Image
                        src={p.detailSrc}
                        sizes="(max-width: 767px) 46vw, 18vw"
                        width={480}
                        height={480}
                        alt=""
                      />
                    </div>
                    <h3 className="flex items-center justify-between">
                      {p.category}
                      <ArrowUpRight />
                    </h3>
                  </Link>
                );
              })}
            </div>
          </section>
          <section className="wrap">
            <div className="heading">
              <h2>Trending now</h2>
              <Link href={catalog}>
                Shop all <ArrowRight />
              </Link>
            </div>
            <Grid quick items={featured} />
          </section>
          {scent && (
            <m.section {...reveal} className="story">
              <Image
                className="story-shot"
                sizes="(max-width: 767px) 90vw, 42vw"
                src={scent.detailSrc}
                width={650}
                height={650}
                alt="Light catching the amber glass of Ambre 04"
              />
              <div>
                <small>In focus &nbsp; / &nbsp; Atelier Bois</small>
                <h2>
                  After <i>dusk</i>
                </h2>
                <p>
                  Amber and cedar settle into soft musk in Ambre 04, an intimate
                  fragrance from Atelier Bois.
                </p>
                <Link className="text-link" href={detail(scent)}>
                  Discover Ambre 04 <ArrowRight />
                </Link>
              </div>
              <Image
                className="bottle"
                sizes="(max-width: 950px) 1px, 17vw"
                src={scent.src}
                alt=""
                width={260}
                height={260}
              />
            </m.section>
          )}
          <m.section {...reveal} className="wrap" id="new">
            <div className="heading">
              <h2>New arrivals</h2>
              <Link href={catalog + "?sort=new"}>
                View all <ArrowRight />
              </Link>
            </div>
            <Grid quick items={products.slice(-4).reverse()} />
          </m.section>
          <m.section {...reveal} className="wrap" id="collections">
            <h2>Collections</h2>
            <div className="campaigns">
              {[1, 2].map((i) => (
                <Link key={i} href={editLink(i)} className="campaign tile">
                  <div className="photo">
                    <Image
                      src={"/hero" + i + ".webp"}
                      sizes="(max-width: 767px) 90vw, 50vw"
                      width={1024}
                      height={500}
                      alt=""
                    />
                  </div>
                  <div>
                    <h3>{edits[i]}</h3>
                    <span className="text-link">
                      Explore collection <ArrowRight />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </m.section>
          <m.section {...reveal} className="wrap brands" id="brands">
            <h2>Discover brands</h2>
            <div>
              {brands.map((b) => (
                <Link key={b} href={brandLink(b)}>
                  {b}
                </Link>
              ))}
            </div>
          </m.section>
        </>
      )}
      <Newsletter />
    </LazyMotion>
  );
}
function Newsletter() {
  const [done, setDone] = useState(false);
  return (
    <section className="letter">
      <div>
        <h2>Letters from Velora</h2>
        <p>New designers, seasonal edits and first looks.</p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setDone(true);
          e.currentTarget.reset();
        }}
      >
        <div>
          <input
            aria-label="Email address"
            type="email"
            autoComplete="email"
            placeholder="Email address"
            required
            pattern=".+@.+[.].+"
            onChange={() => setDone(false)}
          />
          <button>
            Subscribe <ArrowRight />
          </button>
        </div>
        <p role="status">
          {done
            ? "Thank you. Demo complete — no email was saved."
            : "Demo only. No emails will be sent."}
        </p>
      </form>
    </section>
  );
}
