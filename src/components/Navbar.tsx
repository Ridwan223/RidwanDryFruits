import React from "react";
import { ShoppingBag, Search, Sparkles, MapPin, Truck, MessageSquare } from "lucide-react";
import { CartItem } from "../types";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cart: CartItem[];
  savedOrderId: string | null;
  onOpenChat: () => void;
}

export default function Navbar({ activeTab, setActiveTab, cart, savedOrderId, onOpenChat }: NavbarProps) {
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-40 bg-emerald-900 text-white shadow-xl border-b border-emerald-800" id="app-navbar">
      {/* Top Banner */}
      <div className="bg-emerald-950 text-emerald-300 text-xs py-1.5 px-4 text-center font-mono flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
        <span>100% Certified Kashmiri Origin Saffron & Organic Dry Fruits • Sourced Direct from Pampore & Shopian</span>
        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("shop")}>
            <div className="w-12 h-12 rounded-full bg-amber-500 flex items-center justify-center shadow-lg border border-amber-400/30 overflow-hidden">
              <span className="text-emerald-950 font-serif font-black text-xl">RK</span>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-wide">
                Ridwan Kashmiri <span className="text-amber-400 font-sans font-medium">Dry Fruits</span>
              </h1>
              <p className="text-xs text-emerald-200 font-mono -mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-500" />
                Direct from Srinagar, J&K
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <div className="hidden md:flex items-center space-x-1 font-sans text-sm font-medium">
            <button
              onClick={() => setActiveTab("shop")}
              className={`px-4 py-2 rounded-md transition-all ${
                activeTab === "shop"
                  ? "bg-emerald-850 text-amber-400 border border-emerald-700 shadow-inner"
                  : "hover:bg-emerald-800 text-emerald-100 hover:text-white"
              }`}
            >
              Our Orchards
            </button>
            <button
              onClick={() => setActiveTab("shop")}
              className={`px-4 py-2 rounded-md transition-all ${
                activeTab === "catalog"
                  ? "bg-emerald-850 text-amber-400 border border-emerald-700"
                  : "hover:bg-emerald-800 text-emerald-100"
              }`}
            >
              Saffron & Nuts Catalog
            </button>
            
            {savedOrderId && (
              <button
                onClick={() => setActiveTab("tracking")}
                className={`px-4 py-2 rounded-md flex items-center gap-1.5 transition-all ${
                  activeTab === "tracking"
                    ? "bg-emerald-850 text-amber-400 border border-emerald-700"
                    : "hover:bg-emerald-800 text-amber-100"
                }`}
              >
                <Truck className="w-4 h-4 text-amber-400" />
                Track Shipping
              </button>
            )}

            <button
              onClick={() => setActiveTab("admin")}
              className={`px-4 py-2 rounded-md text-xs font-mono uppercase tracking-widest transition-all ${
                activeTab === "admin"
                  ? "bg-emerald-850 text-amber-400 border border-emerald-700"
                  : "hover:bg-emerald-800 text-slate-300"
              }`}
            >
              Admin Portal
            </button>
          </div>

          {/* Quick Buttons */}
          <div className="flex items-center gap-4">
            <button
              onClick={onOpenChat}
              className="p-2.5 rounded-full bg-emerald-850 text-emerald-200 hover:text-amber-400 hover:bg-emerald-800 transition-all cursor-pointer relative"
              title="Ask Kashmiri AI Concierge"
            >
              <MessageSquare className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping" />
            </button>

            <button
              onClick={() => setActiveTab("cart")}
              className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5 stroke-[2.5]" />
              <span className="hidden sm:inline">Bag</span>
              {cartCount > 0 && (
                <span className="flex items-center justify-center bg-emerald-900 border border-amber-300 text-white font-mono text-xs rounded-full w-5 h-5 h-5 shrink-0 scale-95 font-black">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
