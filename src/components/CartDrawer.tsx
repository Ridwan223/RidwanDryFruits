import React from "react";
import { CartItem, Product } from "../types";
import { Trash2, Plus, Minus, ArrowRight, ShieldCheck, CornerUpLeft, PackageOpen } from "lucide-react";

interface CartDrawerProps {
  cart: CartItem[];
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  onProceedToCheckout: () => void;
  onBackToShop: () => void;
}

export default function CartDrawer({
  cart,
  updateQuantity,
  removeFromCart,
  onProceedToCheckout,
  onBackToShop
}: CartDrawerProps) {
  const subtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const packagingFee = subtotal > 1500 ? 0 : 49; // Free tracking/premium packaging for orders above ₹1500
  const total = subtotal + packagingFee;

  return (
    <div className="py-8 px-4 max-w-4xl mx-auto" id="cart-drawer-section">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-serif font-black text-slate-800 flex items-center gap-2">
          Your Shopping Bag
          <span className="text-sm font-sans font-medium text-slate-400 font-mono">({cart.length} distinct harvests)</span>
        </h2>
        <button
          onClick={onBackToShop}
          className="text-sm font-mono text-emerald-850 hover:text-amber-500 font-bold flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <CornerUpLeft className="w-4 h-4" />
          Continue Shopping
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center shadow-xl flex flex-col items-center max-w-lg mx-auto">
          <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mb-6">
            <PackageOpen className="w-10 h-10 stroke-[1.5]" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-slate-800 mb-2">Pantry Bag is Empty</h3>
          <p className="text-sm text-slate-500 leading-relaxed mb-8 max-w-sm">
            Add pure Pampore saffron, premium hand-cracked Kagzi walnuts, or rich Mamra almonds from our collection to begin.
          </p>
          <button
            onClick={onBackToShop}
            className="px-8 py-3.5 bg-emerald-900 hover:bg-emerald-800 text-white font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
          >
            Explore Organic Harvests
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div
                key={item.product.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-md p-4 sm:p-5 flex gap-4 sm:gap-6 items-center"
              >
                {/* Product Thumbnail */}
                <img
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl border border-slate-100 shadow-inner"
                />

                {/* Info & Manipulators */}
                <div className="flex-grow flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h4 className="text-base sm:text-lg font-serif font-black text-slate-800 leading-tight">
                      {item.product.name}
                    </h4>
                    <p className="text-xs text-slate-400 font-mono mt-0.5 uppercase">
                      Category: {item.product.category}
                    </p>
                    <p className="text-sm font-bold text-emerald-900 mt-2">
                       ₹{item.product.price} / {item.product.unit}
                    </p>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-6 self-start sm:self-auto">
                    <div className="flex items-center bg-slate-100 border border-slate-200 rounded-xl p-1 shrink-0">
                      <button
                        onClick={() => updateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-emerald-900 active:scale-90 transition-all cursor-pointer"
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                      <span className="w-8 text-center font-mono font-black text-slate-800 text-sm">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-emerald-900 active:scale-90 transition-all cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-black text-slate-850 font-sans block">
                        ₹{item.product.price * item.quantity}
                      </span>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-xs text-rose-500 hover:text-rose-600 font-semibold font-mono flex items-center gap-1 mt-1 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Packaging Note */}
            <div className="bg-emerald-50 border border-emerald-100/60 rounded-2xl p-5 flex gap-3.5 items-start">
              <ShieldCheck className="w-5 h-5 text-emerald-850 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-sm font-bold text-emerald-950 font-serif">Kashmiri Double-Sealed Hygiene Packing</h5>
                <p className="text-xs text-emerald-800/90 leading-relaxed mt-0.5">
                  To protect the valuable medicinal oils and prevent moisture ingress, your dry fruits are triple-packed: first vacuum-sealed in a food-safe grade pet tray, wrapped in insulated moisture linings, and enclosed in an handcrafted organic muslin bag.
                </p>
              </div>
            </div>
          </div>

          {/* Cart Summary Card */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-6 relative">
            <h3 className="text-xl font-serif font-black text-slate-800 mb-6 pb-4 border-b border-slate-100">
              Packing Summary
            </h3>

            <div className="space-y-3.5 mb-6 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Total Items</span>
                <span className="font-mono font-bold text-slate-700">
                  {cart.reduce((tot, i) => tot + i.quantity, 0)} units
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-slate-700">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Insulated Packaging</span>
                <span className="font-mono font-bold text-slate-700">
                  {packagingFee === 0 ? <span className="text-emerald-600 font-semibold font-sans">FREE</span> : `₹${packagingFee}`}
                </span>
              </div>
              {subtotal < 1500 && (
                <p className="text-[11px] text-emerald-700 bg-emerald-50 p-2.5 rounded-lg leading-relaxed font-mono">
                  💡 Hint: Add <span className="font-bold">₹{1500 - subtotal}</span> more to unlock <span className="font-bold">Free Premium Insulated Packaging</span>.
                </p>
              )}
            </div>

            <div className="border-t border-slate-105 pt-4 mb-8 flex justify-between items-baseline">
              <span className="text-base font-bold text-slate-800">Total Payable</span>
              <span className="text-3xl font-black text-emerald-900 font-sans">₹{total}</span>
            </div>

            <button
              onClick={onProceedToCheckout}
              className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-serif font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-95 text-base"
            >
              Secure Checkout
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-slate-400 text-center font-mono mt-4 leading-normal">
              💳 Secured via SSL Gateway using Stripe Payments. Encrypted and safe transaction guaranteed.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
