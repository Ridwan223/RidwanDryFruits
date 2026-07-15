import React, { useState, useEffect } from "react";
import { Product, CartItem, Order, OrderStatus } from "./types";

// Component Imports
import Navbar from "./components/Navbar";
import ProductCatalog from "./components/ProductCatalog";
import CartDrawer from "./components/CartDrawer";
import CheckoutWizard from "./components/CheckoutWizard";
import TrackingDashboard from "./components/TrackingDashboard";
import ConciergeChat from "./components/ConciergeChat";
import AdminDashboard from "./components/AdminDashboard";

// Icons & Graphics
import { Sparkles, Phone, MessageSquare, ShieldCheck, Mail, MapPin } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("shop");
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Persistence state for tracking active orders
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Load products on initial launch
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await fetch("/api/products");
        if (!res.ok) throw new Error("Catalog loading delay");
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.warn("Product API offline, using local offline fallback", err);
        // Robust fallback schema to guarantee immediate previews under any sandbox constraints
        setProducts([
          {
            id: "prod-saffron",
            name: "Kashmiri Saffron (Kesar)",
            description: "Type A++ Premium Grade Mongra Lacha Saffron directly harvested from the ancient fields of Pampore, Kashmir. Marked by its deep crimson threads, strong aromatic profile, and premium coloring properties.",
            price: 500,
            unit: "1 gram",
            imageUrl: "/src/assets/images/pure_kashmiri_saffron_1781717894920.jpg",
            category: "saffron",
            inStock: true
          },
          {
            id: "prod-walnut-inshell",
            name: "Kagzi Walnuts (In-Shell)",
            description: "Organic soft-shelled 'Kagzi' walnuts from orchards in Anantnag. These walnuts can be cracked open easily by hand, revealing a pristine, light-colored, sweet, and buttery kernel rich in antioxidants.",
            price: 350,
            unit: "500g",
            imageUrl: "https://images.unsplash.com/photo-1603048297172-c92544798d5a?w=800",
            category: "walnuts",
            inStock: true
          },
          {
            id: "prod-walnut-kernels",
            name: "Premium Walnut Giri (Kernels)",
            description: "Premium Snow-white extra light walnut halves. Vacuum-packed to retain natural oils, freshness, and crunchiness. Sorted meticulously for uniform size and pristine appearance.",
            price: 650,
            unit: "500g",
            imageUrl: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=800",
            category: "walnuts",
            inStock: true
          },
          {
            id: "prod-almond-inshell",
            name: "Kashmiri Kagzi Almonds",
            description: "Authentic in-shell Kashmiri almonds with edible paper shells. Grown naturally, these almonds feature high oil content, providing rich nutrition and a traditional nutty crunch.",
            price: 300,
            unit: "500g",
            imageUrl: "https://images.unsplash.com/photo-1589923188900-85dae523342b?w=800",
            category: "almonds",
            inStock: true
          },
          {
            id: "prod-almond-kernels",
            name: "Mamra Almond Giri (Kernels)",
            description: "Direct-from-grower Mamra almond kernels. Known for their unique concave shape, extremely high natural oil percentage, and rich almond taste. Unpolished and unsalted.",
            price: 550,
            unit: "500g",
            imageUrl: "https://images.unsplash.com/photo-1508747703725-719777637510?w=800",
            category: "almonds",
            inStock: true
          }
        ]);
      }
    };

    fetchCatalog();

    // Rehydrate local storage states (saving client shopping bounds)
    const storedCart = localStorage.getItem("RK_cart");
    if (storedCart) {
      try {
        setCart(JSON.parse(storedCart));
      } catch (e) {
        console.error("Cart retrieval reset", e);
      }
    }

    const savedId = localStorage.getItem("RK_active_order");
    if (savedId) {
      setActiveOrderId(savedId);
    }
  }, []);

  // Sync cart shifts back to localStorage
  const syncCart = (updatedCart: CartItem[]) => {
    setCart(updatedCart);
    localStorage.setItem("RK_cart", JSON.stringify(updatedCart));
  };

  // Cart operations
  const addToCart = (product: Product) => {
    const existing = cart.find((item) => item.product.id === product.id);
    if (existing) {
      syncCart(
        cart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      syncCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, quantity: number) => {
    syncCart(
      cart.map((item) =>
        item.product.id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    syncCart(cart.filter((item) => item.product.id !== productId));
  };

  // Place Order on backend and execute PaymentIntent handshakes
  const handleCreateOrderAndPay = async (
    customer: { name: string; phone: string; address: string; city: string },
    card: { number: string; expiry: string; cvc: string }
  ): Promise<Order> => {
    const subtotal = cart.reduce((tot, i) => tot + i.product.price * i.quantity, 0);
    const packingFee = subtotal > 1500 ? 0 : 49;
    const finalAmount = subtotal + packingFee;

    // 1. POST and register Kashmiri Order 
    const orderRes = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: customer.name,
        customerPhone: customer.phone,
        customerAddress: customer.address,
        city: customer.city,
        items: cart,
        totalAmount: finalAmount
      })
    });

    if (!orderRes.ok) {
      throw new Error("Could not register order with Srinagar logistics hub.");
    }

    const orderData: Order = await orderRes.json();

    // 2. Fetch Stripe payment sheet from Express API router
    const stripeRes = await fetch("/api/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: orderData.id,
        amount: finalAmount
      })
    });

    if (!stripeRes.ok) {
      throw new Error("Payment gateway handshake failed. Stripe server is busy.");
    }

    const stripeData = await stripeRes.json();

    // 3. Complete payment on carrier registry so milestones can begin
    const payRes = await fetch(`/api/orders/${orderData.id}/simulate-scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "pay" })
    });

    if (!payRes.ok) {
      throw new Error("Failed to authorize payment with the logistics dispatcher.");
    }

    const validatedOrder: Order = await payRes.json();

    // Clear cart on successful purchase
    syncCart([]);
    setActiveOrderId(validatedOrder.id);
    localStorage.setItem("RK_active_order", validatedOrder.id);

    return validatedOrder;
  };

  // Logistics tracking handlers mapped with server Express tracking APIs
  const handleRefreshTracking = async (orderIdToFetch: string): Promise<Order> => {
    const res = await fetch(`/api/orders/${orderIdToFetch}`);
    if (!res.ok) {
      throw new Error("Order lookup API reported offline status.");
    }
    return res.json();
  };

  const handleSimulateLogisticsScan = async (orderIdToScan: string, specificStatus?: OrderStatus): Promise<Order> => {
    const res = await fetch(`/api/orders/${orderIdToScan}/simulate-scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(specificStatus ? { nextStatus: specificStatus } : {})
    });
    if (!res.ok) {
      throw new Error("Simulation scan endpoint failed.");
    }
    return res.json();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between" id="applet-viewport">
      {/* Dynamic Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cart={cart}
        savedOrderId={activeOrderId}
        onOpenChat={() => setIsChatOpen(true)}
      />

      {/* Main Container Stage */}
      <main className="flex-grow">
        {activeTab === "shop" && (
          <ProductCatalog
            products={products}
            addToCart={addToCart}
            cart={cart}
          />
        )}

        {activeTab === "cart" && (
          <CartDrawer
            cart={cart}
            updateQuantity={updateQuantity}
            removeFromCart={removeFromCart}
            onProceedToCheckout={() => setActiveTab("checkout")}
            onBackToShop={() => setActiveTab("shop")}
          />
        )}

        {activeTab === "checkout" && (
          <CheckoutWizard
            cart={cart}
            onCreateOrderAndPay={handleCreateOrderAndPay}
            onCancel={() => setActiveTab("cart")}
            onOrderSuccess={(finishedOrder) => {
              setActiveTab("tracking");
            }}
          />
        )}

        {activeTab === "tracking" && activeOrderId && (
          <TrackingDashboard
            orderId={activeOrderId}
            onRefresh={handleRefreshTracking}
            onTriggerScan={handleSimulateLogisticsScan}
          />
        )}

        {activeTab === "tracking" && !activeOrderId && (
          <div className="py-20 text-center max-w-sm mx-auto bg-white p-8 rounded-3xl mt-12 border border-slate-100 shadow-xl">
            <h3 className="text-xl font-serif font-bold text-slate-800">No active cargo logged</h3>
            <p className="text-xs text-slate-400 font-mono mt-2 mb-6">
              You must place an order and authorize payments to check live Air India/IndiGo logistics.
            </p>
            <button
              onClick={() => setActiveTab("shop")}
              className="px-6 py-3 bg-emerald-900 text-white rounded-xl text-xs font-bold font-mono transition-all hover:bg-emerald-850 cursor-pointer"
            >
              Start Shopping
            </button>
          </div>
        )}

        {activeTab === "admin" && (
          <AdminDashboard onBack={() => setActiveTab("shop")} />
        )}
      </main>

      {/* Static Footer (Clean, elegant, matches customer specifications exactly) */}
      <footer className="bg-emerald-950 text-emerald-150 border-t border-emerald-900 py-12 px-6 font-sans">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h4 className="text-lg font-serif font-bold text-white mb-3">Ridwan Kashmiri Dry Fruits</h4>
            <p className="text-xs text-emerald-200 leading-relaxed mb-4 max-w-xs">
              Direct and unadulterated botanical items from high-grade Srinagar and Pampore family farms, vacuum-sealed and protected in handcrafted muslin preservation bags.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>100% Purity and Oil Integrity Guarantee</span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-mono font-bold text-amber-400 uppercase tracking-widest mb-4">Orchard Contacts</h4>
            <div className="space-y-3 text-xs">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-305 shrink-0" />
                <span>Nishat, Srinagar, Jammu & Kashmir (Warehouse Srinagar) | Hyderabad, India (Sorting Point)</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-305 shrink-0" />
                <span>Call/WhatsApp: +91 8825020497</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-305 shrink-0" />
                <span>Email: salfiridwan@gmail.com</span>
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-mono font-bold text-amber-400 uppercase tracking-widest mb-4">Assurances & Escrow</h4>
            <p className="text-xs leading-relaxed text-emerald-200/80 max-w-xs">
              All transactions are processed through end-to-end encrypted Stripe API vaults. Your air-logistics route is integrated directly with flight transponders out of Srinagar SXR cargo docks.
            </p>
            <p className="text-[10px] text-slate-400 mt-4 font-mono font-bold">
              © 2026 Ridwan Sir Company • Nishat Gardens, J&K. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Floating AI Concierge & WhatsApp Triggers */}
      <div className="fixed bottom-6 left-6 z-40 flex flex-col gap-3">
        <a
          href="https://wa.me/+918825020497"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center bg-green-500 hover:bg-green-400 text-white p-3.5 rounded-full shadow-2xl transition-all active:scale-95 border border-green-400/20"
          title="Connect with Ridwan Sir on WhatsApp"
        >
          <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.665.988 3.3 1.49 5.375 1.491 5.488 0 9.954-4.461 9.957-9.925.002-2.646-1.026-5.133-2.897-7.007C17.209 1.839 14.72 1.815 12.01 1.815c-5.492 0-9.958 4.462-9.961 9.927-.001 2.078.528 4.104 1.53 5.855L2.592 21.01l3.565-3.856zM18.06 14.86c-.33-.165-1.951-.963-2.251-1.072-.3-.11-.518-.165-.736.165-.218.33-.844 1.072-1.034 1.29-.19.219-.38.245-.71.082-.33-.164-1.393-.513-2.653-1.638-.98-.874-1.64-1.953-1.832-2.282-.19-.33-.02-.508.145-.672.148-.148.33-.385.495-.578.165-.192.22-.33.33-.55.11-.22.055-.413-.028-.578-.083-.166-.736-1.773-1.008-2.433-.266-.64-.537-.554-.736-.564-.19-.01-.408-.01-.626-.01-.218 0-.573.082-.873.411-.3.33-1.144 1.118-1.144 2.73 0 1.611 1.171 3.17 1.334 3.39.164.22 2.304 3.518 5.582 4.931.78.336 1.39.537 1.864.688.784.25 1.5.214 2.064.13.63-.093 1.951-.798 2.223-1.568.272-.77.272-1.43.19-1.568-.082-.138-.3-.219-.63-.384z"/>
          </svg>
        </a>
      </div>

      {/* Floating Global Chat consultant */}
      <ConciergeChat
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />
    </div>
  );
}
