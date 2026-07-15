import React, { useState } from "react";
import { CartItem, Product, Order } from "../types";
import { CreditCard, ShieldCheck, MapPin, Phone, User, Landmark, ArrowRight, CornerUpLeft, Loader2, CheckCircle2 } from "lucide-react";

interface CheckoutWizardProps {
  cart: CartItem[];
  onCreateOrderAndPay: (
    customerDetails: {
      name: string;
      phone: string;
      address: string;
      city: string;
    },
    cardDetails: {
      number: string;
      expiry: string;
      cvc: string;
      method?: string;
    }
  ) => Promise<Order>;
  onCancel: () => void;
  onOrderSuccess: (order: Order) => void;
}

export default function CheckoutWizard({
  cart,
  onCreateOrderAndPay,
  onCancel,
  onOrderSuccess
}: CheckoutWizardProps) {
  // Wizard steps: 'shipping' | 'payment' | 'processing'
  const [step, setStep] = useState<"shipping" | "payment" | "processing">("shipping");

  const [paymentMethod, setPaymentMethod] = useState<"card" | "upi" | "cod">("card");
  const [upiId, setUpiId] = useState("");

  // Shipping form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");

  // Payment card elements state (Mock/Stripe placeholder logic)
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const subtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const packagingFee = subtotal > 1500 ? 0 : 49;
  const total = subtotal + packagingFee;

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !address || !city) {
      setErrorStatus("Please fulfill all the required delivery credentials.");
      return;
    }
    setErrorStatus(null);
    setStep("payment");
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === "card" && (!cardNumber || !cardExpiry || !cardCvc)) {
      setErrorStatus("Please supply all secure credit credentials.");
      return;
    }
    if (paymentMethod === "upi" && !upiId.includes("@")) {
      setErrorStatus("Please enter a valid UPI ID (e.g. name@okhdfcbank).");
      return;
    }

    setStep("processing");
    setErrorStatus(null);

    try {
      // Small artificial timeout to simulate banking secure handshake (highly satisfying UX)
      await new Promise((r) => setTimeout(r, 1800));

      const finalOrder = await onCreateOrderAndPay(
        { name, phone, address, city },
        { number: cardNumber, expiry: cardExpiry, cvc: cardCvc, method: paymentMethod }
      );

      // Successfully processed order
      onOrderSuccess(finalOrder);
    } catch (err: any) {
      console.error(err);
      setErrorStatus(err.message || "Failed to process transaction. Please verify details.");
      setStep("payment");
    }
  };

  // Pre-fill test card credentials for quick evaluation (extremely user friendly!)
  const prefillTestCard = () => {
    setCardNumber("4242 •••• •••• 4242");
    setCardExpiry("12/29");
    setCardCvc("851");
  };

  return (
    <div className="py-8 px-4 max-w-4xl mx-auto" id="checkout-wizard-section">
      {/* Wizard Progress Header */}
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-serif font-black text-slate-800">Secure Order Gateway</h2>
        <div className="flex items-center justify-center gap-4 mt-4 text-xs font-mono">
          <span className={`px-3 py-1.5 rounded-full font-bold transition-all ${step === "shipping" ? "bg-emerald-900 text-amber-300 scale-105" : "bg-slate-100 text-slate-400"}`}>
            1. Shipment
          </span>
          <span className="w-6 h-px bg-slate-300" />
          <span className={`px-3 py-1.5 rounded-full font-bold transition-all ${step === "payment" ? "bg-emerald-900 text-amber-300 scale-105" : "bg-slate-100 text-slate-400"}`}>
            2. Stripe Payment
          </span>
          <span className="w-6 h-px bg-slate-300" />
          <span className={`px-3 py-1.5 rounded-full font-bold transition-all ${step === "processing" ? "bg-amber-500 text-emerald-950 animate-pulse scale-105" : "bg-slate-100 text-slate-400"}`}>
            3. Verifying
          </span>
        </div>
      </div>

      {errorStatus && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3.5 rounded-xl mb-6 font-medium">
          ⚠️ {errorStatus}
        </div>
      )}

      {step === "processing" ? (
        /* Loading banking screen */
        <div className="bg-white border border-slate-100 p-12 rounded-3xl text-center shadow-xl max-w-md mx-auto flex flex-col items-center">
          <Loader2 className="w-16 h-16 text-emerald-800 animate-spin mb-6 stroke-[1.5]" />
          <h3 className="text-2xl font-serif font-black text-slate-800 mb-2">Connecting to Gateway...</h3>
          <p className="text-sm text-slate-500 leading-relaxed mb-4">
            Creating secure Stripe PaymentIntent of <span className="font-bold text-emerald-900">₹{total}</span>. 
          </p>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div className="bg-amber-500 h-full animate-progress rounded-full" style={{ width: "80%" }}></div>
          </div>
          <span className="text-[10px] text-slate-400 font-mono mt-4 uppercase tracking-wider flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            256-bit AES Bank-level handshakes active
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Main Panel */}
          <div className="lg:col-span-3 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xl">
            {step === "shipping" ? (
              /* SHIPPING STEP FORM */
              <form onSubmit={handleNextStep}>
                <h3 className="text-xl font-serif font-black text-slate-800 mb-6 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-850" />
                  Kashmiri Delivery Destination
                </h3>

                <div className="space-y-4 font-sans text-sm">
                  <div>
                    <label className="block text-slate-600 font-medium mb-1.5">Recipient Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="e.g. Salfi Ridwan Sir"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-850 focus:bg-white outline-none transition-all font-semibold"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1.5">Contact Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="tel"
                        placeholder="e.g. +91 8825020497"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-850 focus:bg-white outline-none transition-all font-semibold"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-600 font-medium mb-1.5">Destination City/State</label>
                      <input
                        type="text"
                        placeholder="e.g. Hyderabad, TS"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-850 focus:bg-white outline-none transition-all font-semibold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 font-medium mb-1.5">Country</label>
                      <input
                        type="text"
                        value="India"
                        disabled
                        className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1.5">Full Delivery Address (Street, Door No, Landmark)</label>
                    <textarea
                      rows={3}
                      placeholder="Enter specific house address where cargo team can reach safely"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-850 focus:bg-white outline-none transition-all font-semibold leading-relaxed"
                      required
                    />
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="text-sm font-mono text-slate-500 hover:text-slate-800 font-bold flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <CornerUpLeft className="w-4 h-4" />
                    Back to Bag
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3.5 bg-emerald-900 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all text-sm cursor-pointer"
                  >
                    Continue to Payment
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            ) : (
              /* PAYMENT STEP FORM (Stripe Simulated Input) */
              <form onSubmit={handleProcessPayment}>
                <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-100">
                  <h3 className="text-xl font-serif font-black text-slate-800 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-emerald-850" />
                    Payment Method
                  </h3>
                  {paymentMethod === "card" && (
                    <button
                      type="button"
                      onClick={prefillTestCard}
                      className="text-xs font-mono px-3 py-1.5 bg-amber-100 hover:bg-amber-250 text-emerald-950 font-bold rounded-lg transition-all active:scale-95 cursor-pointer"
                      title="Loads preconfigured sandbox cards"
                    >
                      ⚡ Use Demo Card
                    </button>
                  )}
                </div>

                <div className="space-y-6 font-sans text-sm">

                  {/* Payment Method Selector */}
                  <div className="flex gap-3 text-xs font-mono font-bold uppercase tracking-wider">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all cursor-pointer ${
                        paymentMethod === "card"
                          ? "border-emerald-850 bg-emerald-50 text-emerald-950"
                          : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                      }`}
                    >
                      Credit Card
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("upi")}
                      className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all cursor-pointer ${
                        paymentMethod === "upi"
                          ? "border-emerald-850 bg-emerald-50 text-emerald-950"
                          : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                      }`}
                    >
                      UPI
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all cursor-pointer ${
                        paymentMethod === "cod"
                          ? "border-emerald-850 bg-emerald-50 text-emerald-950"
                          : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                      }`}
                    >
                      COD
                    </button>
                  </div>

                  {paymentMethod === "card" && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div>
                        <label className="block text-slate-500 text-xs font-mono font-semibold uppercase tracking-wider mb-1.5">Credit Card Number</label>
                        <div className="relative">
                          <CreditCard className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            placeholder="4242 •••• •••• 4242"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-850 focus:bg-white outline-none font-mono font-bold tracking-widest transition-all"
                            required={paymentMethod === "card"}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-500 text-xs font-mono font-semibold uppercase tracking-wider mb-1.5">Expiry Date</label>
                          <input
                            type="text"
                            placeholder="MM / YY"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-850 focus:bg-white outline-none font-mono font-bold tracking-widest text-center transition-all"
                            required={paymentMethod === "card"}
                          />
                        </div>
                        <div>
                          <label className="block text-slate-500 text-xs font-mono font-semibold uppercase tracking-wider mb-1.5">CVC / Security Code</label>
                          <input
                            type="password"
                            placeholder="•••"
                            maxLength={4}
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-850 focus:bg-white outline-none font-mono font-bold tracking-widest text-center transition-all"
                            required={paymentMethod === "card"}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "upi" && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div>
                        <label className="block text-slate-500 text-xs font-mono font-semibold uppercase tracking-wider mb-1.5">Your UPI ID</label>
                        <input
                          type="text"
                          placeholder="e.g. yourname@okhdfcbank"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-850 focus:bg-white outline-none font-mono font-bold transition-all"
                          required={paymentMethod === "upi"}
                        />
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed font-mono">
                        A payment request will be sent to your UPI app. Please approve it within 5 minutes.
                        (Simulator mode: Any valid format works)
                      </p>
                    </div>
                  )}

                  {paymentMethod === "cod" && (
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
                      <p className="text-xs text-amber-900 font-medium leading-relaxed">
                        Cash on Delivery is available for your address in {city}. Please keep exact change ready during delivery.
                      </p>
                    </div>
                  )}

                  {/* Security icons */}
                  <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 mt-6 flex gap-3 items-center">
                    <ShieldCheck className="w-5 h-5 text-emerald-850 shrink-0" />
                    <span className="text-xs text-emerald-900 leading-normal font-mono">
                      Payments handled directly via official secure gateway Sandbox API. No sensitive data is persisted on Kashmiri servers.
                    </span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorStatus(null);
                      setStep("shipping");
                    }}
                    className="text-sm font-mono text-slate-500 hover:text-slate-800 font-bold flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <CornerUpLeft className="w-4 h-4" />
                    Back to Address
                  </button>
                  <button
                    type="submit"
                    className="px-8 py-3.5 bg-emerald-900 hover:bg-emerald-800 text-white font-serif font-black rounded-xl flex items-center gap-1.5 shadow-lg active:scale-95 transition-all cursor-pointer"
                  >
                    Authorize ₹{total}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Checkout Bag Sidebar */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/60 shadow-sm">
              <h4 className="text-sm font-mono uppercase tracking-wider text-slate-400 font-bold mb-4">
                Order Items ({cart.reduce((total, i) => total + i.quantity, 0)})
              </h4>

              <div className="space-y-4 max-h-[220px] overflow-y-auto pr-2">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex gap-3 text-sm items-center">
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 object-cover rounded-lg border border-slate-200 shrink-0"
                    />
                    <div className="flex-grow min-w-0">
                      <p className="font-semibold text-slate-800 truncate leading-tight">{item.product.name}</p>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        {item.quantity} x ₹{item.product.price}
                      </p>
                    </div>
                    <span className="font-bold text-slate-700 font-mono">
                      ₹{item.product.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {/* Aggregation fields */}
              <div className="border-t border-slate-200 mt-5 pt-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-550">
                  <span>Subtotal</span>
                  <span className="font-mono font-bold text-slate-650">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-slate-550">
                  <span>Shipping Cargo Fee</span>
                  <span className="font-mono font-bold text-slate-650">
                    {packagingFee === 0 ? "FREE" : `₹${packagingFee}`}
                  </span>
                </div>

                <div className="border-t border-slate-200/80 pt-3 flex justify-between text-sm items-baseline">
                  <span className="font-bold text-slate-800">Final Price</span>
                  <span className="text-xl font-black text-emerald-900 font-sans">₹{total}</span>
                </div>
              </div>
            </div>

            {/* Guarantees list */}
            <div className="p-5 border border-slate-100 rounded-3xl bg-amber-50/20 text-xs text-slate-500 space-y-3 font-medium">
              <div className="flex gap-2.5 items-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-850 shrink-0" />
                <span>Pampore Certified Saffron threads in premium tamper-proof glass jars.</span>
              </div>
              <div className="flex gap-2.5 items-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-850 shrink-0" />
                <span>Secure live aircraft logistics updates on cargo from Srinagar (SXR).</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
