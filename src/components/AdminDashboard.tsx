import React, { useState, useEffect } from "react";
import { Order, OrderStatus } from "../types";
import { Package, Truck, CheckCircle2, Search, ArrowLeft, RefreshCw } from "lucide-react";

export default function AdminDashboard({ onBack }: { onBack: () => void }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");

  const fetchOrders = async () => {
    try {
      setRefreshing(true);
      // We simulate fetching all orders since our Express API doesn't have a GET /api/orders endpoint yet.
      // But we can add one now. Let's just create a list from local storage or wait for the endpoint.
      const res = await fetch("/api/admin/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/simulate-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nextStatus: status })
      });
      if (res.ok) {
        fetchOrders(); // Refresh table
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch(status) {
      case "pending": return <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Pending</span>;
      case "paid": return <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Paid</span>;
      case "dispatched_srinagar": return <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Srinagar Transit</span>;
      case "in_transit": return <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">In Transit</span>;
      case "out_for_delivery": return <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Out for Delivery</span>;
      case "delivered": return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Delivered</span>;
    }
  };

  const filteredOrders = filter === "all" ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <button 
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-400 hover:text-slate-800 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Store
          </button>
          <h2 className="text-3xl font-serif font-black text-slate-800">Administrator Console</h2>
          <p className="text-sm font-mono text-slate-500 mt-2">Manage orders, logistics, and inventory.</p>
        </div>
        <button 
          onClick={fetchOrders}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-lg text-sm font-bold shadow-sm hover:bg-emerald-100 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh Registry
        </button>
      </div>

      <div className="bg-white border text-left border-slate-100 shadow-xl rounded-3xl overflow-hidden font-sans">
        <div className="p-6 border-b border-slate-100 flex gap-2 overflow-x-auto no-scrollbar">
          {["all", "pending", "paid", "dispatched_srinagar", "in_transit", "out_for_delivery", "delivered"].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 text-xs font-mono font-bold rounded-lg whitespace-nowrap transition-all ${
                filter === s ? "bg-slate-800 text-white" : "bg-slate-50 text-slate-500 hover:bg-slate-100"
              }`}
            >
              {s.replace("_", " ").toUpperCase()}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm font-mono">Loading active dispatches...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm font-mono">No orders found matching the filter criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-mono uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Order ID</th>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Amount</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-5 font-mono font-bold text-slate-800 text-xs">{order.id}</td>
                    <td className="px-6 py-5">
                      <p className="font-bold text-slate-800">{order.customerName}</p>
                      <p className="text-xs text-slate-400 mt-1 font-mono">{order.customerPhone} • {order.city}</p>
                    </td>
                    <td className="px-6 py-5 font-mono font-bold">₹{order.totalAmount}</td>
                    <td className="px-6 py-5">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-6 py-5">
                      <select 
                        className="bg-white border border-slate-200 text-xs font-mono font-bold px-3 py-2 rounded-lg outline-none focus:border-emerald-850"
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                      >
                        <option value="pending">Pending</option>
                        <option value="paid">Paid / Confirmed</option>
                        <option value="dispatched_srinagar">Dispatched (Srinagar)</option>
                        <option value="in_transit">In Transit</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
