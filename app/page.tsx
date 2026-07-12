import Link from "next/link";
import Image from "next/image";
import { HiArrowRight, HiOutlineTruck, HiOutlineSparkles, HiOutlineGlobeAlt } from "react-icons/hi";
import { GiWoodBeam } from "react-icons/gi";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import ProductCard from "@/components/ProductCard";
import { getFeaturedProducts } from "@/lib/products";
import { getCollections } from "@/lib/collections";
import { getGalleryItems } from "@/lib/gallery";
import WhatsAppOrderButton from "@/components/WhatsAppOrderButton";

export default async function HomePage() {
  const [featured, collections, galleryItems] = await Promise.all([
    getFeaturedProducts(),
    getCollections(),
    getGalleryItems(),
  ]);

  return (
    <>
      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-end overflow-hidden border-b border-line">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=2000&auto=format&fit=crop"
            alt="Hand-carved teak furniture in a sunlit workshop"
            fill
            priority
            className="object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/70 to-canvas/20" />
        </div>

        <div className="container-content relative pb-20 pt-40">
          <p className="eyebrow mb-5 animate-fadeUp" style={{ animationDelay: "0.1s", opacity: 0 }}>
            Est. 1988 · Jepara, Central Java
          </p>
          <h1 className="font-display text-[13vw] leading-[0.95] sm:text-6xl md:text-7xl lg:text-8xl text-ivory max-w-4xl animate-fadeUp" style={{ animationDelay: "0.2s", opacity: 0 }}>
            Furniture carved to <span className="italic text-brass">outlive</span> the century.
          </h1>
          <p className="mt-6 text-muted text-base sm:text-lg max-w-lg animate-fadeUp" style={{ animationDelay: "0.35s", opacity: 0 }}>
            Every piece in our catalog is hand-built by artisan workshops in
            Central Java, using joinery techniques passed down through three
            generations.
          </p>
          <div className="mt-9 flex flex-wrap gap-4 animate-fadeUp" style={{ animationDelay: "0.5s", opacity: 0 }}>
            <Link href="/products" className="btn-primary">
              Browse the Catalog <HiArrowRight />
            </Link>
            <Link href="/collections" className="btn-outline">
              View Collections
            </Link>
          </div>
        </div>
      </section>

      {/* ABOUT BRAND */}
      <section className="container-content py-24 sm:py-32 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        <Reveal className="relative aspect-[4/5] label-frame overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1400&auto=format&fit=crop"
            alt="Artisan hand-carving a wooden panel"
            fill
            className="object-cover"
          />
        </Reveal>
        <div>
          <p className="eyebrow mb-3">Our Story</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-ivory leading-tight">
            Three generations of one workshop family.
          </h2>
          <p className="mt-6 text-muted leading-relaxed">
            Rizal Heritage began as a single carving bench in a Jepara
            courtyard. Today the same family oversees a network of artisan
            workshops producing furniture, decor, and textile pieces —
            still using hand tools, still refusing shortcuts. Nothing we
            make is mass-produced, and no two pieces are ever quite alike.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-6 border-t border-line pt-8">
            <div>
              <p className="font-display text-3xl text-brass">36+</p>
              <p className="text-xs text-muted mt-1 tracking-wide">Years of craft</p>
            </div>
            <div>
              <p className="font-display text-3xl text-brass">120+</p>
              <p className="text-xs text-muted mt-1 tracking-wide">Artisans</p>
            </div>
            <div>
              <p className="font-display text-3xl text-brass">18</p>
              <p className="text-xs text-muted mt-1 tracking-wide">Countries shipped</p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED COLLECTIONS */}
      <section className="py-24 sm:py-32 bg-surface border-y border-line">
        <div className="container-content">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-12">
            <SectionHeading
              eyebrow="Curated Lines"
              title="Featured Collections"
              description="Five lines, each rooted in a different craft tradition of Central Java."
            />
            <Link
              href="/collections"
              className="hidden sm:inline-flex items-center gap-2 text-sm text-brass hover:text-ivory transition-colors"
            >
              View all collections <HiArrowRight />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.slice(0, 3).map((c, i) => (
              <Reveal key={c.slug} delay={i * 0.08}>
                <Link href={`/collections/${c.slug}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden label-frame">
                    <Image
                      src={c.image}
                      alt={c.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-canvas/90 via-canvas/10 to-transparent" />
                    <div className="absolute bottom-0 p-6">
                      <h3 className="font-display text-2xl text-ivory">{c.name}</h3>
                      <p className="text-sm text-muted mt-1">{c.tagline}</p>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="container-content py-24 sm:py-32">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-12">
          <SectionHeading
            eyebrow="From the Catalog"
            title="Featured Pieces"
          />
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center gap-2 text-sm text-brass hover:text-ivory transition-colors"
          >
            Browse full catalog <HiArrowRight />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-12">
          {featured.map((p, i) => (
            <ProductCard product={p} key={p.id} index={i} />
          ))}
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      <section className="py-24 sm:py-32 bg-surface border-y border-line">
        <div className="container-content">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-12">
            <SectionHeading eyebrow="Behind the Craft" title="From the Gallery" />
            <Link
              href="/gallery"
              className="hidden sm:inline-flex items-center gap-2 text-sm text-brass hover:text-ivory transition-colors"
            >
              View gallery <HiArrowRight />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {galleryItems.slice(0, 4).map((g, i) => (
              <Reveal key={g.id} delay={i * 0.06} className="relative aspect-square overflow-hidden">
                <Image
                  src={g.image}
                  alt={g.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="container-content py-24 sm:py-32">
        <SectionHeading
          eyebrow="Why Rizal Heritage"
          title="Made slow, on purpose."
          align="center"
        />
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {[
            { icon: GiWoodBeam, title: "Solid Timber Only", body: "No veneer, no particleboard — every piece is solid teak, mahogany, or reclaimed hardwood." },
            { icon: HiOutlineSparkles, title: "Hand-Finished", body: "Carving, joinery, and finishing done entirely by hand in small workshop batches." },
            { icon: HiOutlineGlobeAlt, title: "Shipped Worldwide", body: "Carefully crated and shipped to 18 countries, with tracked delivery on every order." },
            { icon: HiOutlineTruck, title: "Direct From Workshop", body: "No middlemen — you order directly from the workshop that makes your piece." },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08} className="text-center sm:text-left">
              <item.icon className="text-3xl text-brass mx-auto sm:mx-0" />
              <h3 className="font-display text-xl text-ivory mt-4">{item.title}</h3>
              <p className="text-sm text-muted mt-2 leading-relaxed">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-content pb-24 sm:pb-32">
        <Reveal>
          <div className="label-frame bg-surface px-8 py-16 sm:py-20 text-center flex flex-col items-center">
            <p className="eyebrow mb-4">Ready to Order?</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-ivory max-w-2xl">
              Chat with our workshop directly on WhatsApp.
            </h2>
            <p className="text-muted mt-4 max-w-md">
              Ask about customization, lead time, or shipping to your
              country — our team replies within a day.
            </p>
            <div className="mt-8">
              <WhatsAppOrderButton />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
