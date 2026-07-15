import React, { useState } from "react";
import { Product, CartItem } from "../types";
import { Sparkles, ShoppingCart, Info, Check, ShieldCheck, Asterisk } from "lucide-react";
import { motion } from "motion/react";

interface ProductCatalogProps {
  products: Product[];
  addToCart: (product: Product) => void;
  cart: CartItem[];
}

export default function ProductCatalog({ products, addToCart, cart }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [addedPopupId, setAddedPopupId] = useState<string | null>(null);

  const categories = [
    { id: "all", name: "All Harvests" },
    { id: "saffron", name: "Pampore Saffron" },
    { id: "walnuts", name: "Kagzi Walnuts" },
    { id: "almonds", name: "Mamra Almonds" },
    { id: "figs", name: "Sun-Dried Figs" }
  ];

  const filteredProducts = selectedCategory === "all" 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  const handleAddWithFeedback = (product: Product) => {
    addToCart(product);
    setAddedPopupId(product.id);
    setTimeout(() => setAddedPopupId(null), 1200);
  };

  const getQuantityInCart = (prodId: string) => {
    return cart.find(item => item.product.id === prodId)?.quantity || 0;
  };

  return (
    <div className="py-8 px-4 max-w-7xl mx-auto" id="product-catalog-section">
      {/* Handcrafted Virtual Orchard Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-cover bg-center text-white mb-12 shadow-2xl border border-emerald-800" style={{ backgroundImage: "linear-gradient(rgba(13, 56, 27, 0.8), rgba(4, 28, 12, 0.95)), url('https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200')" }}>
        <div className="p-8 sm:p-12 md:p-16 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 border border-amber-400/40 rounded-full text-amber-300 text-xs font-mono mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Traditional Kashmiri Orchard Sourcing</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-black tracking-tight mb-4 text-emerald-50">
            Pristine Mountain Saffron <br className="hidden sm:inline" />
            & Natural Organic Nuts
          </h1>
          <p className="text-base sm:text-lg text-emerald-200/90 font-sans mb-8 leading-relaxed">
            Directly shipped from our high-altitude valleys in Kashmir. Shelled by hand, dried organically under solar arrays, and packaged meticulously to seal in vitamins, omega oils, and exquisite taste notes.
          </p>
          <div className="flex flex-wrap gap-4 text-sm font-mono text-emerald-100">
            <div className="flex items-center gap-1 bg-emerald-900/50 border border-emerald-800 px-3 py-1.5 rounded-lg">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Certified Premium Grade Lacha</span>
            </div>
            <div className="flex items-center gap-1 bg-emerald-900/50 border border-emerald-800 px-3 py-1.5 rounded-lg">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Unpolished, Preservative-Free</span>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 h-full w-1/3 bg-radial-gradient from-transparent to-emerald-950/90 pointer-events-none hidden lg:block" />
      </div>

      {/* Categories Toolbar */}
      <div className="flex flex-col items-center mb-10">
        <h2 className="text-2xl font-serif font-bold text-slate-800 mb-6 flex items-center justify-center gap-2">
          <span className="w-8 h-px bg-slate-350" />
          Browse Kashmir Valley Harvests
          <span className="w-8 h-px bg-slate-350" />
        </h2>
        <div className="flex flex-wrap justify-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-sm max-w-full">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-emerald-900 text-amber-400 shadow-md font-bold"
                  : "text-slate-600 hover:text-emerald-900 hover:bg-slate-50"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProducts.map((product) => {
          const qtyInCart = getQuantityInCart(product.id);
          const isAdded = addedPopupId === product.id;

          return (
            <div
              key={product.id}
              className="group bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden hover:shadow-2xl hover:border-emerald-150 transition-all duration-300 flex flex-col relative h-[530px]"
            >
              {/* Product Image Stage */}
              <div className="relative h-56 bg-slate-100 overflow-hidden shrink-0">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-emerald-900 text-amber-300 text-xs font-mono uppercase font-bold py-1 px-2.5 rounded-lg shadow border border-emerald-800/30">
                  {product.category}
                </div>
                {qtyInCart > 0 && (
                  <div className="absolute top-3 right-3 bg-amber-500 text-emerald-950 text-xs font-black px-2.5 py-1 rounded-lg flex items-center gap-1 shadow font-mono">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    {qtyInCart} in Bag
                  </div>
                )}
              </div>

              {/* Product Metadata & Actions */}
              <div className="p-6 flex flex-col justify-between flex-grow">
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-xl font-serif font-black text-slate-800 group-hover:text-emerald-900 transition-colors">
                      {product.name}
                    </h3>
                    <div className="text-right shrink-0">
                      <span className="text-2xl font-black text-emerald-900 font-sans block">
                        ₹{product.price}
                      </span>
                      <span className="text-xs text-slate-400 font-mono font-medium block">
                        per {product.unit}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-4 leading-relaxed font-sans mb-4">
                    {product.description}
                  </p>
                </div>

                {/* Card footer details */}
                <div className="mt-auto">
                  <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-4 pt-4 border-t border-slate-100">
                    <span className="flex items-center gap-1 font-medium text-emerald-700">
                      <Asterisk className="w-3 h-3 text-amber-500 animate-spin" style={{ animationDuration: "3s" }} />
                      Unadulterated
                    </span>
                    <span>Ready To Pack</span>
                  </div>

                  <button
                    onClick={() => handleAddWithFeedback(product)}
                    className={`w-full py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isAdded
                        ? "bg-amber-500 text-emerald-950 font-black animate-pulse"
                        : "bg-emerald-900 text-white hover:bg-emerald-800 active:scale-95 shadow-md hover:shadow-lg"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3.5] text-emerald-950" />
                        Added to Hand-woven Bag!
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" />
                        Add to Bag (₹{product.price})
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
