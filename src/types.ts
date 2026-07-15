export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // in INR (₹)
  unit: string;  // e.g., "1 gram", "500g", "250g"
  imageUrl: string;
  category: "saffron" | "walnuts" | "almonds" | "figs" | "others";
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAYMENT_CONFIRMED"
  | "DISPATCHED"
  | "IN_TRANSIT_AIR"
  | "SORTING_HUB"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED";

export interface TrackingMilestone {
  status: OrderStatus;
  title: string;
  description: string;
  timestamp: string;
  location: string;
  isCompleted: boolean;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  city: string;
  items: CartItem[];
  totalAmount: number;
  paymentStatus: "unpaid" | "paid";
  paymentIntentId?: string;
  status: OrderStatus;
  shippingCarrier: string;
  trackingNumber: string;
  createdAt: string;
  estimatedDelivery: string;
  history: TrackingMilestone[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}
