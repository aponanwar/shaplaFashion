'use client';

// components/common/MobileBottomNav.tsx
// Mobile-first bottom navigation bar providing app-like UX on smartphones.

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  const cartItems = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const wishlistItems = useWishlistStore((s) => s.items);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  const NAV_ITEMS = [
    { label: 'Home', href: '/', icon: FiHome },
    { label: 'Shop', href: '/products', icon: FiShoppingBag },
    {
      label: 'Cart',
      href: '/cart',
      icon: FiShoppingCart,
      badge: cartCount,
      onClick: (e: React.MouseEvent) => {
        // If preferred, open slide drawer directly
        e.preventDefault();
        openCart();
      },
    },
    { label: 'Wishlist', href: '/account', queryTab: 'wishlist', icon: FiHeart, badge: wishlistCount },
    { label: 'Account', href: '/account', icon: FiUser },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-2 py-1.5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] safe-area-pb">
      <nav className="flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href));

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
                <Icon size={20} className={isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-primary-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs animate-in zoom-in-50 duration-200">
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
