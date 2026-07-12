import type { Metadata } from "next";
import {
  HiOutlineTruck,
  HiOutlineGlobeAlt,
  HiOutlineClock,
  HiOutlineCube,
} from "react-icons/hi";
import Breadcrumb from "@/components/Breadcrumb";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Shipping & Delivery",
  description:
    "Shipping methods, delivery coverage, estimated delivery times, and packaging details for Rizal Heritage orders.",
};

const CARDS = [
  {
    icon: HiOutlineTruck,
    title: "Shipping Methods",
    body: "Domestic orders ship via trusted freight partners (JNE, Deliveree) for furniture, and standard courier for small decor items. International orders ship via sea freight or air cargo depending on size.",
  },
  {
    icon: HiOutlineGlobeAlt,
    title: "Delivery Coverage",
    body: "We deliver across all of Indonesia and to 18 countries internationally, including Singapore, Australia, the US, and the EU. Contact us to confirm coverage for your location.",
  },
  {
    icon: HiOutlineClock,
    title: "Estimated Delivery",
    body: "Domestic (Java): 3–7 business days. Domestic (outer islands): 7–14 business days. International: 3–8 weeks by sea, 1–2 weeks by air, depending on customs.",
  },
  {
    icon: HiOutlineCube,
    title: "Packaging",
    body: "Furniture is wrapped in protective foam, blanket-wrapped, and crated in custom wooden frames for freight. Small items are packed in reinforced boxes with corner protection.",
  },
];

const FAQ = [
  {
    q: "Do you ship internationally?",
    a: "Yes, we regularly ship to Singapore, Malaysia, Australia, the US, and across Europe. Freight cost depends on volume and destination — send us a message on WhatsApp with your city for a quote.",
  },
  {
    q: "Can I track my order?",
    a: "Yes. Once your order ships, we'll send a tracking number through WhatsApp or email, along with the courier's tracking link.",
  },
  {
    q: "What if a piece is made to order?",
    a: "Most furniture pieces are made to order and take 3–4 weeks to complete before shipping begins. We'll confirm the exact lead time when you order.",
  },
  {
    q: "Is assembly required on arrival?",
    a: "Larger pieces such as dining tables and daybeds may arrive partially disassembled for safe transport, with simple reassembly instructions included.",
  },
];

export default function ShippingPage() {
  return (
    <div className="container-content pt-32 pb-24">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Shipping & Delivery" }]} />

      <div className="mb-16 max-w-2xl">
        <p className="eyebrow mb-3">Getting Your Order</p>
        <h1 className="font-display text-4xl sm:text-5xl text-ivory">
          Shipping & Delivery
        </h1>
        <p className="text-muted mt-4">
          Everything you need to know about how we pack, ship, and deliver
          each piece — from our workshop in Jepara to your door.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-24">
        {CARDS.map((c, i) => (
          <Reveal key={c.title} delay={i * 0.07} className="label-frame bg-surface p-8">
            <c.icon className="text-3xl text-brass" />
            <h2 className="font-display text-xl text-ivory mt-4">{c.title}</h2>
            <p className="text-sm text-muted mt-3 leading-relaxed">{c.body}</p>
          </Reveal>
        ))}
      </div>

      <SectionHeading eyebrow="Common Questions" title="Frequently Asked" />
      <div className="mt-10 divide-y divide-line border-t border-line max-w-3xl">
        {FAQ.map((item) => (
          <details key={item.q} className="group py-6">
            <summary className="flex items-center justify-between cursor-pointer list-none">
              <span className="font-display text-lg text-ivory">{item.q}</span>
              <span className="text-brass text-xl group-open:rotate-45 transition-transform">
                +
              </span>
            </summary>
            <p className="text-muted mt-3 leading-relaxed">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
