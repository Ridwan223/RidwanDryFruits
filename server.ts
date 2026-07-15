import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import Stripe from "stripe";

// Load Environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// List of high-quality premium Kashmiri products with accurate imagery and rich descriptions
const PRODUCTS = [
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
  },
  {
    id: "prod-figs",
    name: "Kashmiri Dried Figs (Anjeer)",
    description: "Premium organic sun-dried figs, hand-strung in traditional ring arrays. Naturally sweet, high in dietary fiber, chewy, and completely preservative-free.",
    price: 450,
    unit: "250g",
    imageUrl: "https://images.unsplash.com/photo-1505252585461-04db1ebb846d?w=800",
    category: "figs",
    inStock: true
  }
];

// In-Memory Database for demonstration persistence
// In production, this would reside in Firestore or Cloud SQL
const ORDERS: Record<string, any> = {};

// Helper: Lazy initialization of Stripe client to prevent container crashes if key is omitted
let stripeClient: Stripe | null = null;
function getStripeClient() {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return { stripe: null, isMock: true, publishableKey: "pk_test_mock_kashmiri_dry_fruits_51O" };
  }
  if (!stripeClient) {
    stripeClient = new Stripe(stripeKey, {
      apiVersion: "2023-10-16" as any,
    });
  }
  return { stripe: stripeClient, isMock: false, publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || "pk_test_mock" };
}

// Helper: Lazy initialization of Gemini API for Kashmiri Q&A Concierge
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

// Order Status Helper lists in logistics sequence
const LOGISTICS_FLOW = [
  { status: "PENDING_PAYMENT", title: "Order Initiated", description: "Awaiting payment verification.", location: "Customer Checkout" },
  { status: "PAYMENT_CONFIRMED", title: "Payment Confirmed", description: "Order verified and sent to Kashmir warehousing team.", location: "Srinagar Operations Office" },
  { status: "DISPATCHED", title: "Handed over to Courier", description: "Premium packaging completed and dispatched via local courier.", location: "Pampore Grading & Packaging Hub" },
  { status: "IN_TRANSIT_AIR", title: "Air Cargo Dispatch", description: "Shipped through direct Air Cargo from Srinagar Airport.", location: "Srinagar Airport (SXR)" },
  { status: "SORTING_HUB", title: "Arrived at Processing Depot", description: "Received at central sorting depot; cleared security check.", location: "New Delhi Sorting Center" },
  { status: "OUT_FOR_DELIVERY", title: "Out for Delivery", description: "Assigned to delivery agent for final courier leg.", location: "Local Destination Logistics Center" },
  { status: "DELIVERED", title: "Successfully Delivered", description: "Delivered safely in optimal temperature-controlled state.", location: "Customer Residence" }
];

// Helper: create shipping log entries based on status index
function buildHistoryUpTo(statusIndex: number, timestamp: string) {
  return LOGISTICS_FLOW.slice(0, statusIndex + 1).map((flow, idx) => {
    // Stagger timestamp backwards or keep them around order date
    let time = new Date(new Date(timestamp).getTime() + idx * 3600000).toISOString();
    if (idx === statusIndex) {
      time = new Date().toISOString(); // Current scan
    }
    return {
      status: flow.status,
      title: flow.title,
      description: flow.description,
      location: flow.location,
      timestamp: time,
      isCompleted: true
    };
  });
}

// ---------------- API ENDPOINTS ----------------

// 1. Products list
app.get("/api/products", (req, res) => {
  res.json(PRODUCTS);
});

// Admin Route: Get all orders
app.get("/api/admin/orders", (req, res) => {
  res.json(Array.from(orderDatabase.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
});

// 2. Stripe Payment Configurations & Intent Creation
app.post("/api/create-payment-intent", async (req, res) => {
  try {
    const { orderId, amount } = req.body;
    if (!orderId || !amount) {
      return res.status(400).json({ error: "Missing orderId or amount" });
    }

    const { stripe, isMock, publishableKey } = getStripeClient();

    let clientSecret = "";
    if (isMock) {
      // Simulate Stripe Client Secret for mock elements
      clientSecret = `seti_mock_secret_${Math.random().toString(36).substr(2, 9)}`;
    } else if (stripe) {
      // Create actual Stripe Payment Intent (converted to sub-currency e.g., Paise for INR)
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // INR in Paisa
        currency: "inr",
        metadata: { orderId },
      });
      clientSecret = paymentIntent.client_secret || "";
    }

    res.json({
      clientSecret,
      publishableKey,
      isMock,
    });
  } catch (error: any) {
    console.error("Stripe payment intent creation error:", error);
    res.status(500).json({ error: error.message || "Failed to create payment gateway session" });
  }
});

// 3. Create Order
app.post("/api/orders", (req, res) => {
  const { customerName, customerPhone, customerAddress, city, items, totalAmount } = req.body;

  if (!customerName || !customerPhone || !customerAddress || !city || !items || !items.length) {
    return res.status(400).json({ error: "Insufficient details to create Kashmiri order." });
  }

  const orderId = `KAS-${Math.floor(10000 + Math.random() * 90000)}`;
  const trackingNumber = `DK-${Math.floor(10000000 + Math.random() * 90000000)}-IN`;
  const now = new Date().toISOString();
  
  // Estimate delivery in 3 days
  const est = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  const newOrder = {
    id: orderId,
    customerName,
    customerPhone,
    customerAddress,
    city,
    items,
    totalAmount,
    paymentStatus: "unpaid",
    status: "PENDING_PAYMENT",
    shippingCarrier: "Kashmir Air Logistics & India Post Premium",
    trackingNumber,
    createdAt: now,
    estimatedDelivery: est,
    history: buildHistoryUpTo(0, now) // Initially at milestone 0
  };

  ORDERS[orderId] = newOrder;
  res.json(newOrder);
});

// 4. Retrieve Order with Real-Time Logistic Status
app.get("/api/orders/:orderId", (req, res) => {
  const order = ORDERS[req.params.orderId];
  if (!order) {
    return res.status(404).json({ error: "Kashmiri order not found." });
  }
  res.json(order);
});

// 5. Update Order status manually / Simulates logistics updates
app.post("/api/orders/:orderId/simulate-scan", (req, res) => {
  const order = ORDERS[req.params.orderId];
  if (!order) {
    return res.status(404).json({ error: "Kashmiri order not found." });
  }

  // Advance status or set direct payment status
  const { action, nextStatus } = req.body;

  if (action === "pay") {
    order.paymentStatus = "paid";
    order.status = "PAYMENT_CONFIRMED";
    order.history = buildHistoryUpTo(1, order.createdAt);
  } else if (nextStatus) {
    // Move to requested logistics milestone
    const statusIdx = LOGISTICS_FLOW.findIndex(flow => flow.status === nextStatus);
    if (statusIdx !== -1) {
      order.status = nextStatus;
      order.history = buildHistoryUpTo(statusIdx, order.createdAt);
    }
  } else {
    // Cycle automatically to the next status for interactive checking
    const currentIdx = LOGISTICS_FLOW.findIndex(flow => flow.status === order.status);
    const nextIdx = (currentIdx + 1) % LOGISTICS_FLOW.length;
    const nextFlow = LOGISTICS_FLOW[nextIdx];
    
    order.status = nextFlow.status;
    if (nextFlow.status === "PENDING_PAYMENT") {
      order.paymentStatus = "unpaid";
    } else if (nextFlow.status === "PAYMENT_CONFIRMED") {
      order.paymentStatus = "paid";
    }
    order.history = buildHistoryUpTo(nextIdx, order.createdAt);
  }

  ORDERS[order.id] = order;
  res.json(order);
});

// 6. Gemini-powered Kashmiri Dry Fruits Expert Concierge
app.post("/api/consult", async (req, res) => {
  try {
    const { message, chatHistory } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Query is required" });
    }

    const ai = getGeminiClient();
    
    // Default fallback if API Key is not set or SDK fails
    if (!ai) {
      const mockAnswers: Record<string, string> = {
        saffron: "Kashmiri Saffron (Mongra variety) is unique worldwide. Harvested laboriously in Pampore, it has thicker stigma heads, higher crocin content (giving rich color), and safranal (yielding distinct aroma) compared to Iranian or Spanish saffron.",
        almond: "Kashmiri Mamra almonds are visually distinct—smaller, concave with ridges, and packed with almost double the natural almond oil compared to California almonds, offering a buttery punch and immense brain development support.",
        walnut: "Our Kagzi walnuts feature thin, paper-like shells that open with a gentle hand-squeeze. Grown organically in cool mountain soils, they contain maximum oil content and sweet nuts.",
        tracking: "You can track the order on this platform in real-time. Direct airline departures from Srinagar carry our packages down to logistical depots globally, keeping items in climate-controlled sacks.",
        harvest: "All our organic dry fruits are hand-graded in Kashmir with traditional techniques, avoiding chemical polishes, ensuring pristine nutrients and robust shelf-lives."
      };

      const queryLower = message.toLowerCase();
      let answer = "Thank you for asking! Direct from Srinagar, Jammu & Kashmir, we ensure only the finest organic Mamra Almonds, paper-shell Kagzi Walnuts, and hand-plucked red saffron reach you. How else can I assist with your pantry choices?";

      if (queryLower.includes("saffron") || queryLower.includes("kesar")) {
        answer = mockAnswers.saffron;
      } else if (queryLower.includes("almond") || queryLower.includes("mamra") || queryLower.includes("giri")) {
        answer = mockAnswers.almond;
      } else if (queryLower.includes("walnut") || queryLower.includes("giri") || queryLower.includes("kagzi")) {
        answer = mockAnswers.walnut;
      } else if (queryLower.includes("track") || queryLower.includes("order") || queryLower.includes("shipping")) {
        answer = mockAnswers.tracking;
      } else if (queryLower.includes("harvest") || queryLower.includes("organic") || queryLower.includes("pampore")) {
        answer = mockAnswers.harvest;
      }

      return res.json({ response: answer, isMock: true });
    }

    // Prepare history and system instructions
    const systemPrompt = `You are "Kashmiri Saffron & Dry Fruits Concierge", an elegant AI specialist representing "Ridwan Kashmiri Dry Fruits". 
    Your tone is hospitable, knowledgeable, professional, and reflects Kashmiri warmth (such as greeting guests warmly).
    You speak authoritatively on:
    1. Pampore Saffron (Mongra types, purity tests like floating test and slow coloring, rich crocin values).
    2. Kagzi Walnuts (hand-shelling properties, sweet butter flavor, high omega-3).
    3. Kashmiri Mamra Almonds (concave shapes, high oil extraction levels, contrast with heavy California water-grown almonds).
    4. Sourcing procedures directly from family farmers in Sopore, Pampore, and Shopian zones.
    5. Shipping details (Air cargo logistics from Srinagar airport direct to major destination hubs safely packed in insulated sacks).
    
    Answer concisely. Recommend specific Kashmiri delicacies found in our catalog when appropriate.`;

    // Package previous context for the GenerateContent call
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: `${systemPrompt}\n\nUser queries: ${message}` }] }
      ]
    });

    res.json({ response: response.text || "Your query has been processed.", isMock: false });
  } catch (error: any) {
    console.error("Gemini assistant error:", error);
    res.status(500).json({ error: "Kashmiri Concierge is briefly taking a tea break. Fallback response is loading!" });
  }
});


// ---------------- MIDDLEWARE / FRONTEND SERVING ----------------

async function startServer() {
  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server launched successfully on port ${PORT}`);
  });
}

startServer();
