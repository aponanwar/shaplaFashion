'use client';

// components/common/MobileBottomNav.tsx
// Mobile-first bottom navigation bar providing app-like UX on smartphones.

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  FiHome,
  FiShoppingBag,
  FiShoppingCart,
  FiHeart,
  FiUser,
} from 'react-icons/fi';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const cartItems = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const wishlistItems = useWishlistStore((s) => s.items);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? cartItems.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const wishlistCount = mounted ? wishlistItems.length : 0;

  const isAdmin =
    mounted && (session?.user?.role === 'admin' || session?.user?.role === 'superadmin');

  const NAV_ITEMS = [
    { label: 'Home', href: '/', icon: FiHome },
    { label: 'Shop', href: '/products', icon: FiShoppingBag },
    {
      label: 'Cart',
      href: '/cart',
      icon: FiShoppingCart,
      badge: cartCount,
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        openCart();
      },
    },
    { label: 'Wishlist', href: '/account?tab=wishlist', icon: FiHeart, badge: wishlistCount },
    {
      label: isAdmin ? 'Admin' : 'Account',
      href: isAdmin ? '/admin/dashboard' : '/account',
      icon: FiUser,
      isAccount: true,
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-2 py-1.5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] safe-area-pb">
      <nav className="flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const baseHref = item.href.split('?')[0];
          const isActive =
            pathname === baseHref ||
            (baseHref !== '/' && pathname.startsWith(baseHref));

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={item.onClick}
              className={`relative flex flex-col items-center justify-center py-1 px-3 min-w-[54px] rounded-xl transition-all duration-150 ${
                isActive
                  ? 'text-primary-600 font-extrabold scale-105'
                  : 'text-gray-500 hover:text-gray-900 font-medium'
              }`}
            >
              <div className="relative">
                {item.isAccount && mounted && session?.user?.image && !avatarError ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || 'Profile'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className={`w-5 h-5 rounded-full object-cover ${
                      isActive ? 'ring-2 ring-primary-600' : 'ring-1 ring-gray-300'
                    }`}
                  />
                ) : (
                  <Icon size={20} className={isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'} />
                )}
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    suppressHydrationWarning
                    className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-primary-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs"
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight leading-none">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
