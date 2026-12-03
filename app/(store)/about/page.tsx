import Link from 'next/link';
import Image from 'next/image';
import {
  FiHeart,
  FiShield,
  FiTruck,
  FiAward,
  FiArrowRight,
  FiMapPin,
  FiClock,
  FiPhone,
  FiMail,
  FiExternalLink,
  FiUsers,
  FiCheckCircle,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

export const metadata = {
  title: 'About Us',
  description:
    'Learn about Shapla Fashion — celebrating authentic Bangladeshi handloom heritage, artisan crafts, and visit our Dhaka store location.',
};

const GOOGLE_MAPS_SHARE_URL = 'https://maps.app.goo.gl/U75x8UPCt5PhY5L29';
const GOOGLE_MAPS_EMBED_URL =
  'https://maps.google.com/maps?q=23.771479,90.392048&hl=en&z=16&output=embed';

export default function AboutPage() {
  const businessPhone = process.env.NEXT_PUBLIC_BUSINESS_PHONE || '+880 1700-000000';
  const businessEmail = process.env.NEXT_PUBLIC_BUSINESS_EMAIL || 'support@shapla-fashion.com';
  const businessAddress =
    process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || 'Dhaka, Bangladesh (Showroom & Dispatch Hub)';
  const waNumber = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE_NUMBER || '+8801700000000').replace(
    /[^0-9]/g,
    ''
  );

  return (
    <div className="bg-gray-50 min-h-screen py-10 md:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden grid grid-cols-1 md:grid-cols-2">
          <div className="p-7 sm:p-10 flex flex-col justify-center space-y-4">
            <span className="inline-block w-fit px-3 py-1 rounded-full bg-primary-50 text-primary-600 text-xs font-bold uppercase tracking-wider">
              Our Heritage Story
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
              Crafting Authentic Bangladeshi Elegance
            </h1>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed font-secondary">
              Founded in Dhaka with a deep love for Bengali craftsmanship,{' '}
              <strong className="text-gray-900 font-semibold">Shapla Fashion</strong> brings
              timeless handloom sarees from Tangail, fine muslin Panjabis, natural block-printed
              Kurtis, and handmade eco-crafts directly from rural artisans to your doorstep.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed font-secondary">
              Every thread and handcrafted detail preserves generations of artistic heritage while
              ensuring fair livelihoods for weaving and craft families across Bangladesh.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm transition-all shadow-md"
              >
                <span>Explore Collections</span>
                <FiArrowRight />
              </Link>
              <a
                href={GOOGLE_MAPS_SHARE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-gray-200 hover:border-primary-300 hover:bg-primary-50 text-gray-800 font-bold text-sm transition-all"
              >
                <FiMapPin className="text-primary-600" />
                <span>Visit Store Map</span>
              </a>
            </div>
          </div>

          <div className="relative min-h-[290px] md:min-h-full bg-rose-50">
            <Image
              src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=90"
              alt="Authentic Bangladeshi Handloom Heritage"
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Store Highlights / Demo Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-xs text-center">
            <span className="text-2xl sm:text-3xl font-black text-primary-600 block">5,000+</span>
            <span className="text-xs font-bold text-gray-900 mt-1 block">Happy Customers</span>
            <p className="text-[11px] text-gray-500 mt-0.5 font-secondary">
              Across all 64 districts
            </p>
          </div>
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-xs text-center">
            <span className="text-2xl sm:text-3xl font-black text-amber-600 block">120+</span>
            <span className="text-xs font-bold text-gray-900 mt-1 block">Artisan Families</span>
            <p className="text-[11px] text-gray-500 mt-0.5 font-secondary">
              Tangail, Jessore &amp; Sylhet
            </p>
          </div>
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-xs text-center">
            <span className="text-2xl sm:text-3xl font-black text-emerald-600 block">100%</span>
            <span className="text-xs font-bold text-gray-900 mt-1 block">Authentic Weaves</span>
            <p className="text-[11px] text-gray-500 mt-0.5 font-secondary">
              Quality checked before dispatch
            </p>
          </div>
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-xs text-center">
            <span className="text-2xl sm:text-3xl font-black text-blue-600 block">24–48h</span>
            <span className="text-xs font-bold text-gray-900 mt-1 block">Fast Dhaka Delivery</span>
            <p className="text-[11px] text-gray-500 mt-0.5 font-secondary">
              Express COD nationwide
            </p>
          </div>
        </div>

        {/* Brand Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs space-y-2">
            <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
              <FiAward size={20} />
            </div>
            <h2 className="font-bold text-gray-900 text-base">Pure Handloom</h2>
            <p className="text-xs text-gray-600 leading-relaxed font-secondary">
              Hand-picked Jamdani, muslin, and block-print garments sourced directly from heritage
              weaving clusters.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs space-y-2">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <FiHeart size={20} />
            </div>
            <h2 className="font-bold text-gray-900 text-base">Empowering Artisans</h2>
            <p className="text-xs text-gray-600 leading-relaxed font-secondary">
              Every jute tote, terracotta vase, and Nakshi Kantha directly supports rural artisan
              households.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs space-y-2">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FiShield size={20} />
            </div>
            <h2 className="font-bold text-gray-900 text-base">Quality Assured</h2>
            <p className="text-xs text-gray-600 leading-relaxed font-secondary">
              Strict multi-step inspection and hassle-free 7-day exchange guarantee on every item.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs space-y-2">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FiTruck size={20} />
            </div>
            <h2 className="font-bold text-gray-900 text-base">Nationwide Reach</h2>
            <p className="text-xs text-gray-600 leading-relaxed font-secondary">
              Reliable doorstep shipping with Cash on Delivery, bKash, Nagad, and card payments.
            </p>
          </div>
        </div>

        {/* What Makes Shapla Fashion Special + Shop Promise */}
        <div className="bg-white rounded-3xl p-7 sm:p-10 border border-gray-100 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-600">
              <FiUsers /> Inside Shapla Fashion
            </span>
            <h2 className="text-2xl font-extrabold text-gray-900">
              From Local Looms &amp; Craft Villages to Your Wardrobe
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed font-secondary">
              At Shapla Fashion, we believe Bangladeshi heritage clothing and crafts deserve modern
              e-commerce convenience without compromising authenticity. Our team curates limited-batch
              collections for Eid, Pohela Boishakh, weddings, and everyday comfort.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-gray-700 font-secondary">
              <li className="flex items-start gap-2">
                <FiCheckCircle className="text-emerald-600 mt-0.5 shrink-0" />
                <span>Direct sourcing with zero middlemen — authentic quality at honest prices.</span>
              </li>
              <li className="flex items-start gap-2">
                <FiCheckCircle className="text-emerald-600 mt-0.5 shrink-0" />
                <span>Natural vegetable dyes, breathable combed cotton, and eco-friendly jute.</span>
              </li>
              <li className="flex items-start gap-2">
                <FiCheckCircle className="text-emerald-600 mt-0.5 shrink-0" />
                <span>Shapla Rewards points on every purchase &amp; 1-click WhatsApp order support.</span>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gray-100 shadow-xs">
              <Image
                src="https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=800&q=85"
                alt="Traditional Panjabi Craftsmanship"
                fill
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gray-100 shadow-xs mt-6">
              <Image
                src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=85"
                alt="Handmade Eco Jute Crafts"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* Store Location & Interactive Google Map */}
        <section
          aria-label="Store Location and Google Map"
          className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Store Details Left Column */}
            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between space-y-6 bg-gradient-to-br from-rose-50/60 via-white to-amber-50/40">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 text-primary-600 text-xs font-bold uppercase tracking-wider">
                  <FiMapPin /> Find Our Store
                </span>
                <h2 className="text-2xl font-extrabold text-gray-900">
                  Visit Shapla Fashion in Dhaka
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-secondary">
                  Drop by our Dhaka showroom &amp; dispatch center to experience handloom textures
                  firsthand, pick up online orders, or consult with our styling team.
                </p>

                <div className="space-y-3.5 pt-2 text-xs sm:text-sm text-gray-700 font-secondary">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center shrink-0 mt-0.5">
                      <FiMapPin size={15} />
                    </div>
                    <div>
                      <span className="font-bold text-gray-900 font-sans block">Store Location</span>
                      <span>{businessAddress}</span>
                      <span className="block text-[11px] font-mono text-gray-400 mt-0.5">
                        Coordinates: 23.771479, 90.392048
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                      <FiClock size={15} />
                    </div>
                    <div>
                      <span className="font-bold text-gray-900 font-sans block">Opening Hours</span>
                      <span>Sat – Thu: 10:00 AM – 8:30 PM</span>
                      <span className="block text-gray-500">Friday: 3:00 PM – 9:00 PM</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                      <FiPhone size={15} />
                    </div>
                    <div>
                      <span className="font-bold text-gray-900 font-sans block">Phone &amp; Support</span>
                      <a href={`tel:${businessPhone}`} className="hover:text-primary-600 block">
                        {businessPhone}
                      </a>
                      <a href={`mailto:${businessEmail}`} className="hover:text-primary-600 flex items-center gap-1 text-gray-500 mt-0.5">
                        <FiMail size={12} /> {businessEmail}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={GOOGLE_MAPS_SHARE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md transition-all"
                >
                  <FiExternalLink size={15} />
                  <span>Open in Google Maps</span>
                </a>

                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
                >
                  <FaWhatsapp size={15} />
                  <span>Chat Support</span>
                </a>
              </div>
            </div>

            {/* Embedded Google Map Right Column */}
            <div className="lg:col-span-7 min-h-[340px] sm:min-h-[420px] relative bg-gray-100">
              <iframe
                title="Shapla Fashion Google Maps Location"
                src={GOOGLE_MAPS_EMBED_URL}
                className="w-full h-full min-h-[340px] sm:min-h-[420px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
