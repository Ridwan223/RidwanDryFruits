import React, { useState, useEffect } from "react";
import { Order, OrderStatus } from "../types";
import { Truck, RotateCw, MapPin, Calendar, Clock, AlertCircle, RefreshCw, Send, CheckCircle2 } from "lucide-react";

interface TrackingDashboardProps {
  orderId: string;
  onRefresh: (id: string) => Promise<Order>;
  onTriggerScan: (id: string, customStatus?: OrderStatus) => Promise<Order>;
}

export default function TrackingDashboard({
  orderId,
  onRefresh,
  onTriggerScan
}: TrackingDashboardProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const fetchOrderDetails = async (id: string, isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    setErrorStatus(null);
    try {
      const data = await onRefresh(id);
      setOrder(data);
    } catch (err: any) {
      console.error(err);
      setErrorStatus("Failed to query tracking updates. Please verify the ID: " + id);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails(orderId);
    }
  }, [orderId]);

  const handleSimulateScan = async () => {
    if (!order) return;
    setScanning(true);
    try {
      const updated = await onTriggerScan(order.id);
      setOrder(updated);
    } catch (err: any) {
      console.error(err);
      setErrorStatus("Simulation scan error. Please try again.");
    } finally {
      setScanning(false);
    }
  };

  const handlesSetStatusDirect = async (st: OrderStatus) => {
    if (!order) return;
    setScanning(true);
    try {
      const updated = await onTriggerScan(order.id, st);
      setOrder(updated);
    } catch (err: any) {
      console.error(err);
      setErrorStatus("Failed to jump milestones.");
    } finally {
      setScanning(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center max-w-sm mx-auto" id="tracking-loading-stage">
        <RotateCw className="w-12 h-12 text-emerald-800 animate-spin mx-auto mb-4" />
        <h3 className="text-xl font-serif font-bold text-slate-800">Checking Cargo manifest...</h3>
        <p className="text-sm text-slate-450 font-mono mt-2 lowercase">Syncing with Srinagar tracking hub</p>
      </div>
    );
  }

  if (errorStatus || !order) {
    return (
      <div className="py-12 px-4 max-w-md mx-auto text-center bg-white rounded-3xl border border-slate-100 shadow-xl" id="tracking-error-stage">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-xl font-serif font-bold text-slate-800">Tracking Code Invalid</h3>
        <p className="text-sm text-slate-500 mt-2 mb-6">
          {errorStatus || `We couldn't retrieve any active shipping parameters for ID: ${orderId}`}
        </p>
        <button
          onClick={() => fetchOrderDetails(orderId)}
          className="px-6 py-3 bg-emerald-900 text-white rounded-xl text-sm font-bold shadow hover:bg-emerald-800 transition-all cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  // Calculate active progress bar percentage depending on shipment state
  const statusProgressValue: Record<OrderStatus, number> = {
    PENDING_PAYMENT: 5,
    PAYMENT_CONFIRMED: 15,
    DISPATCHED: 35,
    IN_TRANSIT_AIR: 60,
    SORTING_HUB: 80,
    OUT_FOR_DELIVERY: 95,
    DELIVERED: 100
  };

  const pct = statusProgressValue[order.status] || 0;

  return (
    <div className="py-8 px-4 max-w-5xl mx-auto" id="tracking-dashboard-section">
      {/* Shipments Head Info Card */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-6 mb-8 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 bg-emerald-50 text-emerald-900 border border-emerald-100 rounded-full text-xs font-mono font-bold">
              Kashmir Air Express Premium
            </span>
            {order.paymentStatus === "paid" ? (
              <span className="px-2.5 py-0.5 bg-green-105 text-green-700 text-[11px] font-mono font-bold uppercase rounded rounded-md">Paid</span>
            ) : (
              <span className="px-2.5 py-0.5 bg-amber-105 text-amber-700 text-[11px] font-mono font-bold uppercase rounded rounded-md animate-pulse">Unpaid</span>
            )}
          </div>
          <h2 className="text-3xl font-serif font-black text-slate-800 mt-2">
            Cargo Code: <span className="text-emerald-900 font-sans tracking-tight">{order.id}</span>
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-1">
            Tracking Number: <span className="font-semibold text-slate-650">{order.trackingNumber}</span> | Carrier: {order.shippingCarrier}
          </p>
        </div>

        {/* Refresh operations button */}
        <div className="flex flex-wrap gap-2.5 items-center">
          <button
            onClick={() => fetchOrderDetails(order.id, true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 active:scale-95 text-slate-700 font-medium text-xs font-semibold rounded-xl border border-slate-200 transition-all hover:bg-slate-200 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh Feed
          </button>

          <button
            onClick={handleSimulateScan}
            disabled={scanning}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 font-sans active:scale-95 text-emerald-950 text-xs font-black rounded-xl shadow transition-all disabled:opacity-50 cursor-pointer"
            title="Demonstrate dynamic logistics cargo scanned point"
          >
            <Send className={`w-3.5 h-3.5 ${scanning ? "animate-bounce" : ""}`} />
            Simulate Next Scan
          </button>
        </div>
      </div>

      {/* TWO COLUMN LOGISTICS VIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Real-time map & tracking timeline */}
        <div className="lg:col-span-3 space-y-6">
          {/* Tracking Milestone progress line */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-6 sm:p-8">
            <h3 className="text-xl font-serif font-black text-slate-800 mb-6">Logistics Waypoint History</h3>

            <div className="relative border-l-2 border-emerald-100 pl-6 ml-3 space-y-8">
              {/* Vertical line indicator */}
              <div 
                className="absolute top-0 left-[-2px] bg-emerald-700 transition-all duration-700" 
                style={{ height: `${pct}%`, width: "2px" }}
              />

              {order.history.slice().reverse().map((milestone, idx) => {
                const isLatest = idx === 0;

                return (
                  <div key={milestone.status} className="relative group">
                    {/* Ring bubble */}
                    <span className={`absolute left-[-32px] top-1.5 w-4 h-4 rounded-full border-2 transition-all ${
                      isLatest 
                        ? "bg-amber-400 border-emerald-900 scale-125 animate-pulse shadow-md"
                        : "bg-emerald-850 border-emerald-250"
                    }`} />

                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <h4 className={`text-base font-bold font-serif ${isLatest ? "text-emerald-900" : "text-slate-750"}`}>
                          {milestone.title}
                          {isLatest && <span className="ml-2 px-2 py-0.5 bg-amber-100 text-emerald-950 font-sans font-black text-[9px] uppercase tracking-wider rounded">Current Spot</span>}
                        </h4>
                        <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                          <Clock className="w-3 h-3 shrink-0" />
                          {new Date(milestone.timestamp).toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                        {milestone.location}
                      </p>
                      <p className="text-sm text-slate-600 mt-2 bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                        {milestone.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Status Summary & Manual Simulation controls */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick status bar progress graphic card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-150 shadow-xl">
            <h3 className="text-sm font-mono font-bold text-slate-405 uppercase tracking-wider mb-4">Cargo Transit Estimate</h3>
            
            <div className="flex items-center gap-3 bg-emerald-50 py-3 px-4 rounded-2xl border border-emerald-100/40 mb-6">
              <Calendar className="w-5 h-5 text-emerald-800 shrink-0" />
              <div>
                <p className="text-xs text-emerald-800 font-medium">Estimated Arrival</p>
                <p className="text-sm font-sans font-bold text-emerald-950 leading-tight">{order.estimatedDelivery}</p>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <div className="flex justify-between font-mono text-xs text-slate-400 mb-1.5 font-bold">
                  <span>DISPATCHED</span>
                  <span>DELIVERED</span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-205">
                  <div 
                    className="h-full bg-emerald-700 rounded-full transition-all duration-700 ease-out" 
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-450 font-mono mt-1 pr-1 block text-right font-semibold">
                  Flight Completed: {pct}%
                </span>
              </div>

              <div className="pt-4 border-t border-slate-105 font-sans space-y-2.5 text-xs text-slate-500">
                <p className="flex justify-between">
                  <span>Customer Name</span>
                  <span className="font-bold text-slate-700">{order.customerName}</span>
                </p>
                <p className="flex justify-between">
                  <span>Destination Hub</span>
                  <span className="font-bold text-slate-700 truncate max-w-[150px]">{order.city}</span>
                </p>
                <p className="flex justify-between">
                  <span>Delivery Address</span>
                  <span className="font-bold text-slate-700 text-right truncate max-w-[180px]" title={order.customerAddress}>
                    {order.customerAddress}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Quick Waypoint Jumper (Incredibly convenient for checking each individual design checkpoint!) */}
          <div className="bg-emerald-950 text-emerald-150 p-6 rounded-3xl shadow-xl border border-emerald-800 relative overflow-hidden">
            <h4 className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider mb-4">
              Logistics Demonstration Deck
            </h4>
            <p className="text-xs leading-normal mb-4 font-sans text-emerald-200">
              Manually cycle through each waypoint in our logistics API to review how checkout status, air coordinates, and checkpoints update.
            </p>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono font-bold">
              <button 
                onClick={() => handlesSetStatusDirect("PENDING_PAYMENT")}
                className="p-2 border border-emerald-800 rounded bg-emerald-900/40 hover:bg-emerald-900 text-left cursor-pointer transition-colors"
              >
                1. Pending
              </button>
              <button 
                onClick={() => handlesSetStatusDirect("PAYMENT_CONFIRMED")}
                className="p-2 border border-emerald-800 rounded bg-emerald-900/40 hover:bg-emerald-900 text-left cursor-pointer transition-colors"
              >
                2. Paid
              </button>
              <button 
                onClick={() => handlesSetStatusDirect("DISPATCHED")}
                className="p-2 border border-emerald-800 rounded bg-emerald-900/40 hover:bg-emerald-900 text-left cursor-pointer transition-colors"
              >
                3. Sorting Sopore
              </button>
              <button 
                onClick={() => handlesSetStatusDirect("IN_TRANSIT_AIR")}
                className="p-2 border border-emerald-800 rounded bg-emerald-900/40 hover:bg-emerald-900 text-left cursor-pointer transition-colors"
              >
                4. Flight SXR
              </button>
              <button 
                onClick={() => handlesSetStatusDirect("SORTING_HUB")}
                className="p-2 border border-emerald-800 rounded bg-emerald-900/40 hover:bg-emerald-900 text-left cursor-pointer transition-colors"
              >
                5. Delhi Hub
              </button>
              <button 
                onClick={() => handlesSetStatusDirect("OUT_FOR_DELIVERY")}
                className="p-2 border border-emerald-800 rounded bg-emerald-900/40 hover:bg-emerald-900 text-left cursor-pointer transition-colors"
              >
                6. Local Van
              </button>
              <button 
                onClick={() => handlesSetStatusDirect("DELIVERED")}
                className="p-2 border border-emerald-800 rounded col-span-2 bg-emerald-900/40 hover:bg-emerald-905 text-amber-300 text-center cursor-pointer transition-colors"
              >
                ✔ Delivered Milestone
              </button>
            </div>
            {/* Background design accents */}
            <div className="absolute [-14%] right-[-10%] opacity-15 w-28 h-28 border border-emerald-200 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
