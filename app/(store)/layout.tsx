import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import WhatsAppChatbot from '@/components/whatsapp/WhatsAppChatbot';
import VisitorTracker from '@/components/layout/VisitorTracker';
import MobileBottomNav from '@/components/common/MobileBottomNav';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen pb-14 md:pb-0">
      <VisitorTracker />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <WhatsAppChatbot />
      <MobileBottomNav />
    </div>
  );
}
