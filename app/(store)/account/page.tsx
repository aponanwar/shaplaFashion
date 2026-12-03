'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSession, signOut } from 'next-auth/react';
import {
  FiUser,
  FiPackage,
  FiHeart,
  FiMapPin,
  FiLogOut,
  FiGift,
  FiCheck,
  FiClock,
  FiTruck,
  FiPlus,
  FiTrash2,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import { useWishlistStore } from '@/store/wishlistStore';
import { formatCurrency, BD_DISTRICTS } from '@/lib/utils';
import toast from 'react-hot-toast';

interface OrderItem {
  id: string;
  orderId: string;
  date: string;
  itemsCount: number;
  total: number;
  status: string;
  paymentMethod: string;
  items: Array<{ name: string; quantity: number; image: string; price: number }>;
  trackingNumber?: string;
}

interface Address {
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  city: string;
  district: string;
  isDefault: boolean;
}

const DEMO_ORDERS: OrderItem[] = [
  {
    id: 'SF26107812',
    orderId: 'SF26107812',
    date: '2026-10-22',
    itemsCount: 2,
    total: 3450,
    status: 'shipped',
    paymentMethod: 'COD',
    trackingNumber: 'PTH-992100',
    items: [
      {
        name: 'Handloom Cotton Jamdani Saree',
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=120&q=80',
        price: 2499,
      },
      {
        name: 'Handcrafted Eco Jute Tote Bag',
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=120&q=80',
        price: 951,
      },
    ],
  },
  {
    id: 'SF26095621',
    orderId: 'SF26095621',
    date: '2026-09-14',
    itemsCount: 1,
    total: 1950,
    status: 'delivered',
    paymentMethod: 'bKash',
    items: [
      {
        name: 'Royal Muslin Embroidered Panjabi',
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?w=120&q=80',
        price: 1950,
      },
    ],
  },
];

export default function AccountPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<'orders' | 'rewards' | 'addresses' | 'profile' | 'wishlist'>('orders');
  const [avatarError, setAvatarError] = useState(false);
  const { items: wishlistItems, removeItem } = useWishlistStore();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tabParam = new URLSearchParams(window.location.search).get('tab');
      if (
        tabParam === 'orders' ||
        tabParam === 'rewards' ||
        tabParam === 'addresses' ||
        tabParam === 'profile' ||
        tabParam === 'wishlist'
      ) {
        setActiveTab(tabParam);
      }
    }
  }, []);

  const [orders, setOrders] = useState<OrderItem[]>(DEMO_ORDERS);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Rewards State
  const [rewards, setRewards] = useState({
    rewardPoints: 350,
    takaValue: 350,
    tier: 'Silver',
    pointsHistory: [
      { points: 34, type: 'earned', description: 'Earned from order #SF26107812', createdAt: '2026-10-22' },
      { points: 20, type: 'earned', description: 'Earned from order #SF26095621', createdAt: '2026-09-14' },
      { points: 100, type: 'earned', description: 'Welcome Bonus for account creation', createdAt: '2026-09-01' },
    ],
  });

  // Profile & Address State
  const [profileName, setProfileName] = useState(session?.user?.name || '');
  const [profilePhone, setProfilePhone] = useState('01711223344');
  const [addresses, setAddresses] = useState<Address[]>([
    {
      label: 'Home',
      fullName: session?.user?.name || 'Customer Name',
      phone: '01711223344',
      addressLine1: 'House 14, Road 5, Dhanmondi',
      city: 'Dhanmondi',
      district: 'Dhaka',
      isDefault: true,
    },
  ]);

  const [showAddAddressModal, setShowAddAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState<Address>({
    label: 'Office',
    fullName: '',
    phone: '',
    addressLine1: '',
    city: '',
    district: 'Dhaka',
    isDefault: false,
  });

  useEffect(() => {
    // 1. Fetch live orders
    fetch('/api/orders')
      .then((res) => res.json())
      .then((data) => {
        if (data.orders && data.orders.length > 0) {
          const formatted: OrderItem[] = data.orders.map((o: any) => ({
            id: o.orderId || o._id,
            orderId: o.orderId || o._id,
            date: new Date(o.createdAt || Date.now()).toLocaleDateString(),
            itemsCount: o.items?.length || 1,
            total: o.total,
            status: o.orderStatus || 'pending',
            paymentMethod: o.paymentMethod?.toUpperCase() || 'COD',
            trackingNumber: o.courier?.trackingCode || o.trackingNumber,
            items: (o.items || []).map((it: any) => ({
              name: it.name,
              quantity: it.quantity,
              image: it.image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=120&q=80',
              price: it.price,
            })),
          }));
          setOrders(formatted);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingOrders(false));

    // 2. Fetch reward points
    fetch('/api/user/rewards')
      .then((res) => res.json())
      .then((data) => {
        if (data.rewardPoints !== undefined) {
          setRewards(data);
        }
      })
      .catch(() => {});

    // 3. Fetch user profile
    fetch('/api/user/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setProfileName(data.user.name || '');
          if (data.user.phone) setProfilePhone(data.user.phone);
          if (data.user.addresses && data.user.addresses.length > 0) {
            setAddresses(data.user.addresses);
          }
        }
      })
      .catch(() => {});
  }, [session]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profileName, phone: profilePhone }),
      });
      if (res.ok) {
        toast.success('Profile updated successfully!');
      } else {
        toast.error('Failed to update profile.');
      }
    } catch {
      toast.error('Error saving profile.');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.fullName || !newAddress.phone || !newAddress.addressLine1) {
      toast.error('Please fill all required address fields.');
      return;
    }

    const updated = [...addresses, newAddress];
    setAddresses(updated);
    setShowAddAddressModal(false);

    try {
      await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addresses: updated }),
      });
      toast.success('New delivery address added!');
    } catch {
      toast.success('Address added to local profile.');
    }
  };

  const handleDeleteAddress = async (index: number) => {
    const updated = addresses.filter((_, i) => i !== index);
    setAddresses(updated);
    try {
      await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addresses: updated }),
      });
      toast.success('Address removed.');
    } catch {}
  };

  return (
    <div className="bg-gray-50 min-h-screen py-8 md:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          {/* Left Navigation Sidebar */}
          <div className="md:w-64 shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5">
              <div className="flex items-center gap-3 pb-4 mb-4 border-b border-gray-100">
                {session?.user?.image && !avatarError ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || 'Profile photo'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-primary-100 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-lg shrink-0">
                    {session?.user?.name?.[0]?.toUpperCase() || <FiUser />}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-gray-900 truncate">
                    {session?.user?.name || profileName || 'Customer Account'}
                  </h3>
                  <p className="text-xs text-gray-400 truncate">
                    {session?.user?.email || 'customer@shaplafashion.com'}
                  </p>
                </div>
              </div>

              {/* Tier & Rewards Card Snippet */}
              <div className="p-3 mb-4 rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-xs">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-white/80">Shapla Rewards</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-gold-400 text-gray-900 uppercase">
                    {rewards.tier} Tier
                  </span>
                </div>
                <div className="text-xl font-extrabold">{rewards.rewardPoints} Pts</div>
                <div className="text-[10px] text-white/70 mt-0.5">Worth ৳{rewards.rewardPoints} discount</div>
              </div>

              <nav className="space-y-1 text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all ${
                    activeTab === 'orders'
                      ? 'bg-primary-50 text-primary-700 font-bold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <FiPackage size={16} />
                  <span>My Orders ({orders.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('rewards')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all ${
                    activeTab === 'rewards'
                      ? 'bg-primary-50 text-primary-700 font-bold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <FiGift size={16} />
                  <span>Shapla Rewards</span>
                </button>

                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all ${
                    activeTab === 'addresses'
                      ? 'bg-primary-50 text-primary-700 font-bold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <FiMapPin size={16} />
                  <span>Address Book ({addresses.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('wishlist')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all ${
                    activeTab === 'wishlist'
                      ? 'bg-primary-50 text-primary-700 font-bold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <FiHeart size={16} />
                  <span>Wishlist ({wishlistItems.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all ${
                    activeTab === 'profile'
                      ? 'bg-primary-50 text-primary-700 font-bold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <FiUser size={16} />
                  <span>Profile Info</span>
                </button>

                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-red-600 hover:bg-red-50 transition-colors"
                >
                  <FiLogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </nav>
            </div>
          </div>

          {/* Right Content Area */}
          <div className="flex-1 min-w-0">
            {/* 1. ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 md:p-6 space-y-6">
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900">Order History</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Track your clothes & craft shipments in real time</p>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <FiPackage className="mx-auto text-4xl mb-2 opacity-30" />
                    <p className="text-xs">You have not placed any orders yet.</p>
                    <Link
                      href="/products"
                      className="mt-4 inline-block px-4 py-2 bg-primary-600 text-white rounded-xl text-xs font-bold"
                    >
                      Browse Collection
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => {
                      const isDelivered = ord.status === 'delivered';
                      const isShipped = ord.status === 'shipped';
                      const isConfirmed = ord.status === 'confirmed';

                      return (
                        <div
                          key={ord.id}
                          className="p-4 sm:p-5 border border-gray-200 rounded-2xl hover:border-gray-300 transition-all space-y-3"
                        >
                          {/* Order Header */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                            <div>
                              <span className="font-mono font-bold text-sm text-gray-900 block">
                                #{ord.orderId}
                              </span>
                              <span className="text-[11px] text-gray-400">Placed on {ord.date} &bull; {ord.paymentMethod}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span
                                className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                                  isDelivered
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : isShipped
                                    ? 'bg-blue-100 text-blue-800'
                                    : isConfirmed
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-primary-50 text-primary-700'
                                }`}
                              >
                                {ord.status}
                              </span>
                              <span className="font-extrabold text-sm text-gray-900">
                                {formatCurrency(ord.total)}
                              </span>
                            </div>
                          </div>

                          {/* Progress Stepper */}
                          <div className="py-2">
                            <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-bold text-gray-400">
                              <div className="text-emerald-600">
                                <div className="h-1.5 w-full bg-emerald-500 rounded-full mb-1" />
                                <span>Placed</span>
                              </div>
                              <div className={isConfirmed || isShipped || isDelivered ? 'text-emerald-600' : ''}>
                                <div
                                  className={`h-1.5 w-full rounded-full mb-1 ${
                                    isConfirmed || isShipped || isDelivered ? 'bg-emerald-500' : 'bg-gray-200'
                                  }`}
                                />
                                <span>Confirmed</span>
                              </div>
                              <div className={isShipped || isDelivered ? 'text-emerald-600' : ''}>
                                <div
                                  className={`h-1.5 w-full rounded-full mb-1 ${
                                    isShipped || isDelivered ? 'bg-emerald-500' : 'bg-gray-200'
                                  }`}
                                />
                                <span>Shipped</span>
                              </div>
                              <div className={isDelivered ? 'text-emerald-600' : ''}>
                                <div
                                  className={`h-1.5 w-full rounded-full mb-1 ${
                                    isDelivered ? 'bg-emerald-500' : 'bg-gray-200'
                                  }`}
                                />
                                <span>Delivered</span>
                              </div>
                            </div>
                          </div>

                          {/* Items Preview */}
                          <div className="space-y-2 pt-2">
                            {ord.items.map((it, idx) => (
                              <div key={idx} className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 relative shrink-0">
                                  <Image src={it.image} alt={it.name} fill className="object-cover" />
                                </div>
                                <div className="flex-1 min-w-0 text-xs">
                                  <span className="font-semibold text-gray-900 truncate block">{it.name}</span>
                                  <span className="text-[11px] text-gray-400">Qty: {it.quantity} &bull; {formatCurrency(it.price)}</span>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Footer Action */}
                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            {ord.trackingNumber ? (
                              <span className="text-[11px] font-mono text-blue-600 flex items-center gap-1 font-semibold">
                                <FiTruck size={12} /> Tracking: {ord.trackingNumber}
                              </span>
                            ) : (
                              <span className="text-[11px] text-gray-400 flex items-center gap-1">
                                <FiClock size={12} /> Standard delivery (3-5 days)
                              </span>
                            )}
                            <Link
                              href={`/orders/${ord.orderId}`}
                              className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs font-bold text-gray-700 transition-colors"
                            >
                              View Invoice
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 2. SHAPLA REWARDS TAB */}
            {activeTab === 'rewards' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 md:p-6 space-y-6">
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900">Shapla Rewards & Loyalty Points</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Earn points on every purchase and redeem directly at checkout</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                    <span className="text-[11px] font-bold text-amber-800 uppercase block">Available Balance</span>
                    <span className="text-2xl font-black text-amber-900 mt-1 block">{rewards.rewardPoints} Points</span>
                    <span className="text-[11px] text-amber-700 mt-1 block">Worth ৳{rewards.rewardPoints} off orders</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-primary-50 border border-primary-200">
                    <span className="text-[11px] font-bold text-primary-800 uppercase block">Membership Tier</span>
                    <span className="text-2xl font-black text-primary-900 mt-1 block">{rewards.tier} Member</span>
                    <span className="text-[11px] text-primary-700 mt-1 block">1 pt per ৳100 spent</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase block">Instant Redemption</span>
                    <span className="text-2xl font-black text-emerald-900 mt-1 block">1 Pt = ৳1</span>
                    <span className="text-[11px] text-emerald-700 mt-1 block">Applicable directly on checkout</span>
                  </div>
                </div>

                {/* History Table */}
                <div>
                  <h3 className="text-xs font-bold text-gray-900 mb-3 uppercase tracking-wider">Points History</h3>
                  <div className="border border-gray-100 rounded-xl overflow-hidden divide-y divide-gray-100 text-xs">
                    {rewards.pointsHistory.map((item, idx) => (
                      <div key={idx} className="p-3.5 flex items-center justify-between">
                        <div>
                          <span className="font-semibold text-gray-900 block">{item.description}</span>
                          <span className="text-[10px] text-gray-400">{item.createdAt}</span>
                        </div>
                        <span
                          className={`font-black text-sm ${
                            item.type === 'earned' ? 'text-emerald-600' : 'text-red-500'
                          }`}
                        >
                          {item.type === 'earned' ? `+${item.points}` : `-${item.points}`} Pts
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. ADDRESS BOOK TAB */}
            {activeTab === 'addresses' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 md:p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-gray-900">Address Book</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Manage your saved delivery destinations for fast checkout</p>
                  </div>
                  <button
                    onClick={() => setShowAddAddressModal(true)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-primary-600 text-white text-xs font-bold hover:bg-primary-700"
                  >
                    <FiPlus /> Add Address
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-gray-200 relative hover:border-gray-300 transition-all text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-900 bg-gray-100 px-2.5 py-0.5 rounded-md">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                            <FiCheck /> Default
                          </span>
                        )}
                      </div>
                      <p className="font-bold text-sm text-gray-900">{addr.fullName}</p>
                      <p className="text-gray-500">{addr.phone}</p>
                      <p className="text-gray-600">
                        {addr.addressLine1}, {addr.city}, {addr.district}
                      </p>

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-end">
                        <button
                          onClick={() => handleDeleteAddress(idx)}
                          className="text-red-500 hover:text-red-700 text-[11px] font-bold flex items-center gap-1"
                        >
                          <FiTrash2 /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 md:p-6 space-y-6">
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900">Profile Information</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Manage your personal account details</p>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg text-xs">
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Email Address</label>
                    <input
                      type="email"
                      disabled
                      value={session?.user?.email || 'customer@shaplafashion.com'}
                      className="w-full p-2.5 bg-gray-100 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Mobile Phone (Bangladeshi)</label>
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold shadow-xs transition-all"
                  >
                    Save Changes
                  </button>
                </form>
              </div>
            )}

            {/* 5. WISHLIST TAB */}
            {activeTab === 'wishlist' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 md:p-6 space-y-6">
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900">Saved in Wishlist</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Items you have bookmarked for later</p>
                </div>

                {wishlistItems.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <FiHeart className="mx-auto text-4xl mb-2 opacity-30" />
                    <p className="text-xs">Your wishlist is empty.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {wishlistItems.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl"
                      >
                        <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden relative shrink-0">
                          <Image src={item.image} alt={item.name} fill className="object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/products/${item.slug}`}
                            className="text-xs font-bold text-gray-900 truncate block hover:text-primary-600"
                          >
                            {item.name}
                          </Link>
                          <span className="text-xs font-extrabold text-primary-600 block mt-1">
                            {formatCurrency(item.discountPrice || item.price)}
                          </span>
                        </div>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="text-xs text-red-500 hover:underline shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      {showAddAddressModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl animate-in fade-in duration-200">
            <h3 className="font-extrabold text-base text-gray-900 mb-3">Add Delivery Address</h3>
            <form onSubmit={handleAddAddress} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Label</label>
                  <select
                    value={newAddress.label}
                    onChange={(e) => setNewAddress((p) => ({ ...p, label: e.target.value }))}
                    className="w-full p-2 border rounded-xl"
                  >
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">District</label>
                  <select
                    value={newAddress.district}
                    onChange={(e) => setNewAddress((p) => ({ ...p, district: e.target.value }))}
                    className="w-full p-2 border rounded-xl"
                  >
                    {BD_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Recipient Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nusrat Jahan"
                  value={newAddress.fullName}
                  onChange={(e) => setNewAddress((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full p-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Mobile Phone (11 digits) *</label>
                <input
                  type="tel"
                  required
                  placeholder="017XXXXXXXX"
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full p-2 border rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Thana / Area *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dhanmondi / Gulshan"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                  className="w-full p-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Full Delivery Address *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="House #, Road #, Flat details..."
                  value={newAddress.addressLine1}
                  onChange={(e) => setNewAddress((p) => ({ ...p, addressLine1: e.target.value }))}
                  className="w-full p-2 border rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddAddressModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white rounded-xl font-bold"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
