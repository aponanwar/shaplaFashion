'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  FiShoppingCart,
  FiHeart,
  FiTruck,
  FiShield,
  FiRotateCcw,
  FiCheck,
  FiShare2,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import SizeColorPicker from '@/components/product/SizeColorPicker';
import ReviewSection from '@/components/product/ReviewSection';
import { StarRating } from '@/components/ui/StarRating';
import WhatsAppQuickOrderModal from '@/components/product/WhatsAppQuickOrderModal';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { formatCurrency, calculateDiscount } from '@/lib/utils';
import toast from 'react-hot-toast';

export interface ProductDetailData {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice?: number;
  category: string;
  categorySlug: string;
  stock: number;
  sku: string;
  rating: number;
  reviewCount: number;
  images: string[];
  sizes: string[];
  colors: string[];
  shortDescription: string;
  description: string;
}

export default function ProductDetailClient({ product }: { product: ProductDetailData }) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || '');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors?.[0] || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'reviews' | 'delivery'>('desc');
  const [isQuickOrderOpen, setIsQuickOrderOpen] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const { toggle, isWishlisted } = useWishlistStore();

  const discountPercent = product.discountPrice
    ? calculateDiscount(product.price, product.discountPrice)
    : 0;
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      name: product.name,
      image: product.images[0],
      price: product.price,
      discountPrice: product.discountPrice,
      quantity,
      size: selectedSize,
      color: selectedColor,
      sku: product.sku,
      stock: product.stock,
    });
    toast.success(`Added ${product.name} to cart!`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    openCart();
  };

  return (
    <div className="bg-gray-50 min-h-screen py-8 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 mb-6 font-secondary">
          <Link href="/" className="hover:text-primary-600">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-primary-600">Products</Link>
          <span>/</span>
          <Link href={`/products?category=${product.categorySlug}`} className="hover:text-primary-600">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-semibold truncate max-w-xs">{product.name}</span>
        </nav>

        {/* Product Details Grid */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-12">
          {/* Left: Image Gallery */}
          <div className="lg:col-span-6">
            <ProductImageGallery images={product.images} productName={product.name} />
          </div>

          {/* Right: Info & Purchase Controls */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="border-b border-gray-100 pb-5 mb-5">
              <span className="text-xs font-bold uppercase tracking-wider text-primary-600 bg-primary-50 px-2.5 py-1 rounded-md">
                {product.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2 leading-tight">
                {product.name}
              </h1>

              {/* Rating & Stock */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-3">
                <StarRating rating={product.rating} reviewCount={product.reviewCount} size="sm" />
                <span className="text-gray-300">|</span>
                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                  <FiCheck /> In Stock ({product.stock} available)
                </span>
                <span className="text-gray-300">|</span>
                <span className="text-xs text-gray-400 font-mono">SKU: {product.sku}</span>
              </div>
            </div>

            {/* Price Box */}
            <div className="flex items-baseline gap-3 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
              <span className="text-3xl font-extrabold text-primary-600">
                {formatCurrency(product.discountPrice || product.price)}
              </span>
              {product.discountPrice && product.discountPrice < product.price && (
                <>
                  <span className="text-base text-gray-400 line-through">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-primary-600 text-white">
                    Save {discountPercent}%
                  </span>
                </>
              )}
            </div>

            {/* Short Description */}
            <p className="text-sm text-gray-600 mb-6 leading-relaxed font-secondary">
              {product.shortDescription}
            </p>

            {/* Size & Color Picker */}
            <div className="mb-6">
              <SizeColorPicker
                sizes={product.sizes}
                colors={product.colors}
                selectedSize={selectedSize}
                selectedColor={selectedColor}
                onSelectSize={setSelectedSize}
                onSelectColor={setSelectedColor}
              />
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-semibold text-gray-900">Quantity:</span>
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 text-lg font-bold"
                >
                  -
                </button>
                <span className="w-12 text-center text-sm font-bold text-gray-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 text-lg font-bold"
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full py-3.5 px-6 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary-200 transition-all"
                >
                  <FiShoppingCart className="text-lg" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full py-3.5 px-6 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <span>Buy Now (Fast Checkout)</span>
                </button>
              </div>

              {/* Direct WhatsApp Quick Order */}
              <button
                type="button"
                onClick={() => setIsQuickOrderOpen(true)}
                className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all active:scale-95"
              >
                <FaWhatsapp className="text-xl" />
                <span>১-ক্লিক দ্রুত অর্ডার (WhatsApp)</span>
              </button>

              <div className="flex items-center justify-center gap-6 pt-2">
                <button
                  onClick={() =>
                    toggle({
                      productId: product.id,
                      name: product.name,
                      image: product.images[0],
                      price: product.price,
                      discountPrice: product.discountPrice,
                      slug: product.slug,
                    })
                  }
                  className={`text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    wishlisted ? 'text-primary-600' : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <FiHeart className={wishlisted ? 'fill-primary-600' : ''} />
                  <span>{wishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}</span>
                </button>
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({ title: product.name, url: window.location.href });
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      toast.success('Link copied to clipboard!');
                    }
                  }}
                  className="text-xs text-gray-500 hover:text-gray-900 font-semibold flex items-center gap-1.5"
                >
                  <FiShare2 />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Trust highlights */}
            <div className="mt-8 pt-6 border-t border-gray-100 grid grid-cols-3 gap-2 text-center text-xs text-gray-600 font-secondary">
              <div className="p-2 rounded-lg bg-gray-50">
                <FiTruck className="mx-auto text-primary-600 text-base mb-1" />
                <span className="font-semibold block text-gray-900 font-sans">COD Available</span>
                <span>Pay when received</span>
              </div>
              <div className="p-2 rounded-lg bg-gray-50">
                <FiRotateCcw className="mx-auto text-primary-600 text-base mb-1" />
                <span className="font-semibold block text-gray-900 font-sans">7 Days Return</span>
                <span>Easy exchange</span>
              </div>
              <div className="p-2 rounded-lg bg-gray-50">
                <FiShield className="mx-auto text-primary-600 text-base mb-1" />
                <span className="font-semibold block text-gray-900 font-sans">Pure Quality</span>
                <span>Authentic items</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Info & Reviews */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <div className="flex border-b border-gray-200 gap-6 sm:gap-8 mb-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('desc')}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'desc'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              Description &amp; Craftsmanship
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'reviews'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              Customer Reviews ({product.reviewCount})
            </button>
            <button
              onClick={() => setActiveTab('delivery')}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'delivery'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              Delivery &amp; Returns
            </button>
          </div>

          {activeTab === 'desc' && (
            <div className="prose max-w-none text-sm text-gray-700 leading-relaxed whitespace-pre-line font-secondary">
              {product.description}
            </div>
          )}

          {activeTab === 'reviews' && (
            <ReviewSection
              productId={product.id}
              slug={product.slug}
              averageRating={product.rating}
              reviewCount={product.reviewCount}
            />
          )}

          {activeTab === 'delivery' && (
            <div className="space-y-4 text-sm text-gray-600 font-secondary">
              <h4 className="font-bold text-gray-900 font-sans">Delivery Guidelines:</h4>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Inside Dhaka Metro:</strong> Delivered within 24-48 hours via local courier (৳60 delivery charge).</li>
                <li><strong>Outside Dhaka (Nationwide):</strong> Delivered within 3-5 business days via Steadfast / Sundarban courier (৳120 delivery charge).</li>
                <li><strong>Free Shipping:</strong> Automatically applied to orders with subtotal above ৳999 within Dhaka!</li>
                <li><strong>Cash on Delivery:</strong> Available across all 64 districts of Bangladesh.</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* 1-Click WhatsApp Quick Order Modal */}
      <WhatsAppQuickOrderModal
        isOpen={isQuickOrderOpen}
        onClose={() => setIsQuickOrderOpen(false)}
        product={product}
        selectedSize={selectedSize}
        selectedColor={selectedColor}
        quantity={quantity}
      />

      {/* Mobile Sticky Quick Purchase Bar */}
      <div className="md:hidden fixed bottom-14 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
        <div className="min-w-0">
          <span className="text-[10px] text-gray-500 block truncate font-medium">{product.name}</span>
          <span className="text-base font-extrabold text-primary-600">
            ৳{(product.discountPrice || product.price).toLocaleString('en-BD')}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              addItem({
                productId: product.id,
                name: product.name,
                price: product.discountPrice || product.price,
                image: product.images[0],
                slug: product.slug,
                quantity: 1,
                size: selectedSize,
                color: selectedColor,
              });
              toast.success('Added to bag!');
            }}
            className="px-3.5 py-2 rounded-xl bg-gray-900 text-white font-bold text-xs flex items-center gap-1.5 active:scale-95 transition-all shadow-xs"
          >
            <FiShoppingCart size={14} /> Add
          </button>
          <button
            onClick={() => setIsQuickOrderOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 active:scale-95 transition-all shadow-xs"
          >
            <FaWhatsapp size={14} /> Quick Order
          </button>
        </div>
      </div>
    </div>
  );
}
