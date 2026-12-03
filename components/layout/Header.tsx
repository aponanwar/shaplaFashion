'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  FiShoppingCart,
  FiHeart,
  FiUser,
  FiMenu,
  FiTruck,
  FiChevronDown,
} from 'react-icons/fi';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import SearchBar from './SearchBar';
import MobileMenu from './MobileMenu';
import CartDrawer from '@/components/cart/CartDrawer';

/* ─── Navigation data ─── */
const NAV_ITEMS = [
  {
    label: 'Categories',
    key: 'categories',
    megaMenu: [
      {
        groupLabel: 'Clothes',
        links: [
          { label: 'Handloom Sarees', href: '/products?category=sarees', emoji: '🥻' },
          { label: 'Men’s Panjabi', href: '/products?category=panjabi', emoji: '👘' },
          { label: 'Women’s Kurti', href: '/products?category=kurti', emoji: '👗' },
          { label: 'Salwar Kameez', href: '/products?category=salwar-kameez', emoji: '👚' },
          { label: 'Party Dresses', href: '/products?category=dresses', emoji: '👗' },
        ],
      },
      {
        groupLabel: 'Crafts & Decor',
        links: [
          { label: 'Jute Bags & Crafts', href: '/products?category=jute-crafts', emoji: '🧺' },
          { label: 'Clay Pottery', href: '/products?category=pottery', emoji: '🏺' },
          { label: 'Nakshi Kantha', href: '/products?category=nakshi-kantha', emoji: '🪡' },
          { label: 'Bamboo Crafts', href: '/products?category=bamboo-crafts', emoji: '🎋' },
          { label: 'Folk Wall Art', href: '/products?category=wall-art', emoji: '🖼️' },
        ],
      },
    ],
  },
  { label: 'Sale', key: 'sale', href: '/products?tag=flash-sale', badge: 'HOT', badgeColor: 'bg-primary-600' },
  { label: 'New Arrivals', key: 'new-arrivals', href: '/products?sort=newest', badge: 'NEW', badgeColor: 'bg-amber-500' },
  { label: 'Track Order', key: 'track-order', href: '/track-order', badge: 'LIVE', badgeColor: 'bg-blue-600' },
];

/* ─── Shapla Flower Logo SVG ─── */
function ShaplaSVG({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className="shrink-0">
      <ellipse cx="20" cy="8" rx="5" ry="8" fill="#C41E3A" opacity="0.9" transform="rotate(0 20 20)" />
      <ellipse cx="20" cy="8" rx="5" ry="8" fill="#C41E3A" opacity="0.9" transform="rotate(60 20 20)" />
      <ellipse cx="20" cy="8" rx="5" ry="8" fill="#C41E3A" opacity="0.9" transform="rotate(120 20 20)" />
      <ellipse cx="20" cy="8" rx="5" ry="8" fill="#a01530" opacity="0.75" transform="rotate(180 20 20)" />
      <ellipse cx="20" cy="8" rx="5" ry="8" fill="#a01530" opacity="0.75" transform="rotate(240 20 20)" />
      <ellipse cx="20" cy="8" rx="5" ry="8" fill="#a01530" opacity="0.75" transform="rotate(300 20 20)" />
      <circle cx="20" cy="20" r="6" fill="#D4A017" />
      <circle cx="20" cy="20" r="3" fill="#fff" opacity="0.6" />
    </svg>
  );
}

/* ─── Announcement marquee ─── */
function AnnouncementBar() {
  const announcements = [
    'Free delivery within Dhaka on orders over ৳999',
    '🛍️ Authentic handloom sarees & homemade crafts — crafted with love',
    '📦 Cash on Delivery available across Bangladesh · bKash · Nagad accepted',
    '🎁 1-Click WhatsApp Quick Order available on all products!',
  ];
  const text = announcements.join('   ✦   ');

  return (
    <div className="bg-primary-600 text-white text-xs py-1.5 overflow-hidden relative border-b border-primary-700/50">
      <div className="flex items-center gap-2 px-4">
        <FiTruck className="w-3.5 h-3.5 shrink-0 opacity-90" />
        <div className="overflow-hidden flex-1">
          <p className="whitespace-nowrap animate-[marquee_30s_linear_infinite]">{text}&nbsp;&nbsp;&nbsp;✦&nbsp;&nbsp;&nbsp;{text}</p>
        </div>
      </div>
      <style jsx>{`
        @keyframes marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

/* ─── Icon badge button ─── */
function IconBadge({
  icon,
  label,
  count,
  onClick,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  count?: number;
  onClick?: () => void;
  href?: string;
}) {
  const inner = (
    <span className="relative inline-flex items-center justify-center p-2 rounded-xl text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors">
      {icon}
      {count !== undefined && count > 0 && (
        <span
          suppressHydrationWarning
          className="absolute -top-1 -right-1 bg-primary-600 text-white text-[9px] font-bold rounded-full min-w-[17px] h-[17px] flex items-center justify-center px-1 leading-none shadow-sm"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} aria-label={label} className="flex flex-col items-center gap-0.5 group">
        {inner}
        <span className="hidden xl:block text-[10px] font-medium text-gray-500 group-hover:text-primary-600 transition-colors leading-none">
          {label}
        </span>
      </Link>
    );
  }

  return (
    <button onClick={onClick} aria-label={label} className="flex flex-col items-center gap-0.5 group">
      {inner}
      <span className="hidden xl:block text-[10px] font-medium text-gray-500 group-hover:text-primary-600 transition-colors leading-none">
        {label}
      </span>
    </button>
  );
}

/* ─── Mega Menu Panel ─── */
function MegaMenuPanel({
  groups,
  isOpen,
}: {
  groups: { groupLabel: string; links: { label: string; href: string; emoji?: string }[] }[];
  isOpen: boolean;
}) {
  return (
    <div
      className={`absolute top-full left-0 w-[500px] max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-gray-100 p-5 z-50 transition-all duration-200 mt-1 ${
        isOpen
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 -translate-y-2 pointer-events-none'
      }`}
    >
      <div className="grid grid-cols-2 gap-6">
        {groups.map((group) => (
          <div key={group.groupLabel}>
            <h3 className="text-xs font-bold text-primary-600 uppercase tracking-widest mb-2.5 pb-1.5 border-b border-primary-100">
              {group.groupLabel}
            </h3>
            <ul className="space-y-1">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex items-center gap-2 text-xs font-medium text-gray-700 hover:text-primary-700 hover:bg-primary-50 px-2 py-1.5 rounded-lg transition-colors"
                  >
                    {link.emoji && <span>{link.emoji}</span>}
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {/* Bottom promo strip */}
      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between bg-primary-50 rounded-xl px-4 py-2.5">
        <div>
          <p className="text-xs font-bold text-primary-700">Explore All Collections →</p>
          <p className="text-[11px] text-gray-500">Handcrafted authentic Bangladeshi pieces</p>
        </div>
        <Link
          href="/products"
          className="text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          View All
        </Link>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   MAIN HEADER (UNIFIED SINGLE NAVBAR)
═══════════════════════════════════════════ */
export default function Header() {
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const megaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cartCount = useCartStore((s) => s.totalItems());
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const { toggleCart } = useCartStore();

  /* Scroll listener */
  useEffect(() => {
    setMounted(true);
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Mega menu hover handlers */
  const handleMegaEnter = useCallback((key: string) => {
    if (megaTimerRef.current) clearTimeout(megaTimerRef.current);
    setActiveMega(key);
  }, []);

  const handleMegaLeave = useCallback(() => {
    megaTimerRef.current = setTimeout(() => setActiveMega(null), 120);
  }, []);

  const handleToggleAccordion = useCallback((key: string) => {
    setOpenAccordion((prev) => (prev === key ? null : key));
  }, []);

  return (
    <>
      {/* ─── Announcement Bar ─── */}
      <AnnouncementBar />

      {/* ─── Single Unified Sticky Header ─── */}
      <header
        className={`sticky top-0 z-30 bg-white transition-all duration-200 border-b border-gray-100 ${
          isScrolled ? 'shadow-md py-1' : 'shadow-xs py-1.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3 lg:gap-5">

            {/* 1. LEFT: Hamburger (mobile only) + Brand Logo */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <FiMenu className="w-5 h-5" />
              </button>

              <Link href="/" className="flex items-center gap-2 group shrink-0" aria-label="Shapla Fashion — Home">
                <ShaplaSVG size={34} />
                <div className="leading-none">
                  <span className="font-extrabold text-lg text-gray-900 group-hover:text-primary-700 transition-colors tracking-tight">
                    Shapla
                  </span>
                  <span className="font-light text-lg text-primary-600 tracking-tight"> Fashion</span>
                </div>
              </Link>
            </div>

            {/* 2. CENTER-LEFT: Merged Navigation Links (Categories, Sale, New Arrivals, Track Order) */}
            <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 shrink-0">
              {NAV_ITEMS.map((item) => {
                const hasMega = !!item.megaMenu;
                const isActive = activeMega === item.key;

                return (
                  <div
                    key={item.key}
                    className="relative shrink-0"
                    onMouseEnter={() => hasMega && handleMegaEnter(item.key)}
                    onMouseLeave={() => hasMega && handleMegaLeave()}
                  >
                    {item.href ? (
                      <Link
                        href={item.href}
                        className="flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold text-gray-700 hover:text-primary-700 hover:bg-primary-50/70 transition-colors whitespace-nowrap shrink-0"
                      >
                        <span className="whitespace-nowrap">{item.label}</span>
                        {item.badge && (
                          <span className={`text-[9px] font-bold text-white px-1.5 py-0.5 rounded-full shrink-0 ${item.badgeColor}`}>
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    ) : (
                      <button
                        className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'text-primary-700 bg-primary-50'
                            : 'text-gray-700 hover:text-primary-700 hover:bg-primary-50/70'
                        }`}
                        aria-expanded={isActive}
                        aria-haspopup="true"
                      >
                        <span className="whitespace-nowrap">{item.label}</span>
                        <FiChevronDown
                          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${isActive ? 'rotate-180 text-primary-600' : 'text-gray-400'}`}
                        />
                      </button>
                    )}

                    {/* Mega menu */}
                    {hasMega && item.megaMenu && (
                      <MegaMenuPanel groups={item.megaMenu} isOpen={isActive} />
                    )}
                  </div>
                );
              })}
            </nav>

            {/* 3. CENTER-RIGHT: Wide Desktop Search Bar (fixed width flexibility without squeezing nav) */}
            <div className="hidden md:flex flex-1 min-w-[200px] max-w-md xl:max-w-lg">
              <SearchBar variant="desktop" />
            </div>

            {/* 4. RIGHT: Actions (Wishlist, Cart, Account) */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              {/* Search — visible on mobile only */}
              <div className="md:hidden">
                <SearchBar variant="mobile" />
              </div>

              <IconBadge
                icon={<FiHeart className="w-5 h-5" />}
                label="Wishlist"
                count={mounted ? wishlistCount : 0}
                href="/account?tab=wishlist"
              />

              <IconBadge
                icon={<FiShoppingCart className="w-5 h-5" />}
                label="Cart"
                count={mounted ? cartCount : 0}
                onClick={toggleCart}
              />

              <IconBadge
                icon={
                  mounted && session?.user?.image && !avatarError ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || 'Profile'}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarError(true)}
                      className="w-6 h-6 rounded-full object-cover ring-2 ring-primary-200"
                    />
                  ) : mounted && session?.user?.name ? (
                    <span className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center justify-center">
                      {session.user.name.charAt(0).toUpperCase()}
                    </span>
                  ) : (
                    <FiUser className="w-5 h-5" />
                  )
                }
                label={
                  mounted && session?.user
                    ? session.user.role === 'admin' || session.user.role === 'superadmin'
                      ? 'Admin'
                      : session.user.name?.split(' ')[0] || 'Account'
                    : 'Account'
                }
                href={
                  mounted && (session?.user?.role === 'admin' || session?.user?.role === 'superadmin')
                    ? '/admin/dashboard'
                    : '/account'
                }
              />
            </div>
          </div>
        </div>
      </header>

      {/* ─── Mobile Menu Drawer ─── */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        openAccordion={openAccordion}
        onToggleAccordion={handleToggleAccordion}
      />

      {/* ─── Cart Drawer ─── */}
      <CartDrawer />
    </>
  );
}
