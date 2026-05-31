import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { Coords, Shop, Product, InventoryItem, Node, Relationship, NeighborhoodStats, ProductPairing } from "./src/types.js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API Client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini Client:", err);
  }
} else {
  console.log("No GEMINI_API_KEY provided in process.env. Graceful fallbacks will be active.");
}

// ==========================================
// CENTRAL DATA STORE (MOCK DATABASE & LOGISTICS)
// ==========================================

const SHOPS: Shop[] = [
  { id: "s1", name: "Spinnys QuickMart", rating: 4.8, coords: { lat: 19.0760, lng: 72.8777 }, neighborhood: "Bandra West" },
  { id: "s2", name: "Metro Local Grocer", rating: 4.5, coords: { lat: 19.0820, lng: 72.8888 }, neighborhood: "Bandra East" },
  { id: "s3", name: "Vikas Organic Store", rating: 4.2, coords: { lat: 19.0650, lng: 72.8450 }, neighborhood: "Khar West" },
  { id: "s4", name: "Apex Supermarket", rating: 4.6, coords: { lat: 19.1136, lng: 72.8697 }, neighborhood: "Andheri East" },
  { id: "s5", name: "City Center Grocery", rating: 4.4, coords: { lat: 19.1200, lng: 72.8540 }, neighborhood: "Andheri West" },
  { id: "s6", name: "Sai Super Bazaar", rating: 4.0, coords: { lat: 19.0200, lng: 72.8400 }, neighborhood: "Dadar" }
];

const CITY_PRESETS = [
  {
    name: "Mumbai",
    lat: 19.0760,
    lng: 72.8777,
    minLat: 19.0000,
    maxLat: 19.1400,
    minLng: 72.8000,
    maxLng: 72.9200,
    suburbs: ["Bandra West", "Bandra East", "Khar West", "Andheri East", "Andheri West", "Dadar"]
  },
  {
    name: "Pune",
    lat: 18.5204,
    lng: 73.8567,
    minLat: 18.4500,
    maxLat: 18.6000,
    minLng: 73.7500,
    maxLng: 73.9500,
    suburbs: ["Koregaon Park", "Kothrud", "Aundh", "Shivajinagar", "Viman Nagar", "Hinjawadi"]
  },
  {
    name: "New Delhi",
    lat: 28.6139,
    lng: 77.2090,
    minLat: 28.5200,
    maxLat: 28.7200,
    minLng: 77.1000,
    maxLng: 77.3000,
    suburbs: ["Connaught Place", "Saket", "Vasant Kunj", "Rajouri Garden", "Chanakvapuri", "Dwarka"]
  },
  {
    name: "Bangalore",
    lat: 12.9716,
    lng: 77.5946,
    minLat: 12.8700,
    maxLat: 13.0700,
    minLng: 77.4800,
    maxLng: 77.7200,
    suburbs: ["Koramangala", "Indiranagar", "Jayanagar", "Whitefield", "HSR Layout", "Malleshwaram"]
  },
  {
    name: "Hyderabad",
    lat: 17.3850,
    lng: 78.4867,
    minLat: 17.2800,
    maxLat: 17.4800,
    minLng: 78.3500,
    maxLng: 78.6000,
    suburbs: ["Gachibowli", "Jubilee Hills", "Banjara Hills", "Madhapur", "Begumpet", "Secunderabad"]
  }
];

const SHOP_FRACTIONS = [
  { fx: 0.45, fy: 0.55 },
  { fx: 0.65, fy: 0.50 },
  { fx: 0.40, fy: 0.40 },
  { fx: 0.80, fy: 0.28 },
  { fx: 0.50, fy: 0.23 },
  { fx: 0.35, fy: 0.82 }
];

function getDynamicShops(lat: number, lng: number): Shop[] {
  // Simple haversine lookup inside
  const calcDist = (la1: number, lo1: number, la2: number, lo2: number) => {
    const R = 6371;
    const dLat = (la2 - la1) * Math.PI / 180;
    const dLon = (lo2 - lo1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(la1 * Math.PI / 180) * Math.cos(la2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  let closest = CITY_PRESETS[0];
  let minDist = Infinity;
  for (const preset of CITY_PRESETS) {
    const d = calcDist(lat, lng, preset.lat, preset.lng);
    if (d < minDist) {
      minDist = d;
      closest = preset;
    }
  }

  const baseShops = [
    { id: "s1", name: "Spinnys QuickMart", rating: 4.8 },
    { id: "s2", name: "Metro Local Grocer", rating: 4.5 },
    { id: "s3", name: "Vikas Organic Store", rating: 4.2 },
    { id: "s4", name: "Apex Supermarket", rating: 4.6 },
    { id: "s5", name: "City Center Grocery", rating: 4.4 },
    { id: "s6", name: "Sai Super Bazaar", rating: 4.0 }
  ];

  if (minDist < 150) {
    return baseShops.map((bs, idx) => {
      const frac = SHOP_FRACTIONS[idx];
      const sLat = closest.minLat + frac.fy * (closest.maxLat - closest.minLat);
      const sLng = closest.minLng + frac.fx * (closest.maxLng - closest.minLng);
      return {
        ...bs,
        coords: { lat: sLat, lng: sLng },
        neighborhood: closest.suburbs[idx] || "Local Suburb"
      };
    });
  } else {
    // Custom GPS coordinates far from standard presets (e.g. user real location elsewhere)
    const offsets = [
      { dLat: 0.0, dLng: 0.0, neighborhood: "Central Hub" },
      { dLat: 0.005, dLng: 0.008, neighborhood: "East Boundary" },
      { dLat: -0.008, dLng: -0.015, neighborhood: "West Side" },
      { dLat: 0.015, dLng: 0.02, neighborhood: "Northeast Sector" },
      { dLat: 0.022, dLng: -0.01, neighborhood: "Northwest Zone" },
      { dLat: -0.018, dLng: 0.005, neighborhood: "Southside Ward" }
    ];
    return baseShops.map((bs, idx) => {
      const off = offsets[idx];
      return {
        ...bs,
        coords: { lat: lat + off.dLat, lng: lng + off.dLng },
        neighborhood: off.neighborhood
      };
    });
  }
}

const PRODUCTS: Product[] = [
  // Bakery & Grains
  { id: "p1", name: "Organic Spaghetti Pasta", category: "Bakery & Grains", price: 120, barcode: "8901234560011", description: "Premium Italian durham wheat spaghetti pasta.", unit: "500g" },
  { id: "p2", name: "Sourdough Bread Loaf", category: "Bakery & Grains", price: 90, barcode: "8901234560028", description: "Freshly baked, naturally fermented sourdough bread.", unit: "400g" },
  { id: "p3", name: "Pizza Crust Bases", category: "Bakery & Grains", price: 80, barcode: "8901234560035", description: "Pack of 2 ready-to-bake thin pizza crusts.", unit: "2 pack" },
  // Spices & Herbs
  { id: "p4", name: "Dried Oregano & Chili Flakes", category: "Spices & Herbs", price: 65, barcode: "8901234560042", description: "Classic seasoning duo pack perfect for pizza and pasta.", unit: "50g" },
  { id: "p5", name: "Fresh Garlic Cloves", category: "Spices & Herbs", price: 40, barcode: "8901234560059", description: "Organic homegrown flavor-packed garlic bulbs.", unit: "150g" },
  { id: "p6", name: "Organic Ginger Tea Mix", category: "Teas & Beverages", price: 150, barcode: "8901234560066", description: "Calming instant ginger tea crystals for cold relief.", unit: "10 sachets" },
  // Dairy & Cheese
  { id: "p7", name: "Fresh Shredded Mozzarella Cheese", category: "Dairy & Cheese", price: 210, barcode: "8901234560073", description: "Milky, high-melt mozzarella perfect for home-made pizza.", unit: "200g" },
  { id: "p8", name: "Grated Parmesan Cheese Bowl", category: "Dairy & Cheese", price: 250, barcode: "8901234560080", description: "Rich, aged, fine Italian Parmigiano Reggiano powder.", unit: "100g" },
  { id: "p9", name: "Fresh Organic Whole Milk", category: "Dairy & Cheese", price: 60, barcode: "8901234560097", description: "Pasteurized, high-nutrition, creamy local cow milk.", unit: "1L" },
  // Sauces & Condiments
  { id: "p10", name: "Classic Italian Tomato Marinara Sauce", category: "Sauces & Condiments", price: 180, barcode: "8901234560103", description: "Rich pasta sauce cooked with vine-ripened tomatoes, garlic, and basil.", unit: "350g" },
  { id: "p11", name: "Artisanal Basil Pesto Jar", category: "Sauces & Condiments", price: 240, barcode: "8901234560110", description: "Nutty olive-oil pesto made with fresh sweet basil and walnuts.", unit: "190g" },
  // Wellness & Health
  { id: "p12", name: "Pure Hills Honey Flagon", category: "Wellness & Health", price: 290, barcode: "8901234560127", description: "100% natural raw forest honey - amazing for colds and sweetening tea.", unit: "250g" },
  { id: "p13", name: "FluShield Multi-Vitamin C Tablets", category: "Wellness & Health", price: 110, barcode: "8901234560134", description: "Zinc & Vitamin C effervescent tablets for rapid immunity boosts.", unit: "15 tablets" },
  // Snacks & Beverages
  { id: "p14", name: "Spicy Potato Chips Kettle Style", category: "Snacks & Beverages", price: 50, barcode: "8901234560141", description: "Crunchy double-cooked spicy salt kettle chips.", unit: "120g" },
  { id: "p15", name: "Craft Cold Beer Bottle No.1", category: "Snacks & Beverages", price: 180, barcode: "8901234560158", description: "Premium malted golden lager. Crisp and refreshing.", unit: "500ml" },
  { id: "p16", name: "UltraSoft Baby Diapers Pack", category: "Pantry Essentials", price: 450, barcode: "8901234560165", description: "Super absorbency baby diapers with custom skin-safe lining.", unit: "24 pack" }
];

// Map product images
PRODUCTS.forEach((p, idx) => {
  // Use beautiful illustrations
  p.image = `https://images.unsplash.com/photo-${[
    "1546549032-9571cd6b27df", // pasta
    "1509440159596-0249088772ff", // sourdough
    "1513104890138-7c749659a591", // pizza base
    "1608797178974-15b35a61d121", // spices
    "1540148426945-6cf22a6b2383", // garlic
    "1597481499750-3e6b22637e12", // ginger tea
    "1552566626-52f8b828add9", // mozzarella
    "1608686207856-001b95cf60ca", // parmesan
    "1563636619-e9143da7973b", // milk
    "1546069901-ba9599a7e63c", // tomato sauce
    "1534422298391-e4f8c172dddb", // pesto
    "1587049352846-4a222e784d38", // honey
    "1616679911721-fe6eec18fcd8", // medicine
    "1566478989047-fdb12286abec", // chips
    "1608270586620-248524c67de9", // beer
    "1596461404969-9ae70f2830c1"  // diaper
  ][idx % 16]}?w=120&auto=format&fit=crop&q=60`;
});

// Shop inventory store: shopId -> productId -> { stock, price }
const INVENTORY: Record<string, Record<string, { stock: number; price: number }>> = {};

// Initialize inventory with random realistic stock quantities
SHOPS.forEach(shop => {
  INVENTORY[shop.id] = {};
  PRODUCTS.forEach(prod => {
    // Some shops are out of stock of specific items to test fallbacks
    const isOutOfStock = (shop.id === "s2" && prod.id === "p1") || (shop.id === "s1" && prod.id === "p7");
    INVENTORY[shop.id][prod.id] = {
      stock: isOutOfStock ? 0 : Math.floor(Math.random() * 25) + 5,
      // Slight variation in shop prices
      price: Math.round(prod.price * (0.9 + Math.random() * 0.2))
    };
  });
});

// Analytics Dashboard States
let TOTAL_REVENUE = 184500;
let TOTAL_ORDERS = 345;
const NEIGHBORHOOD_SALES: Record<string, number> = {
  "Bandra West": 72000,
  "Bandra East": 38000,
  "Khar West": 29000,
  "Andheri East": 45000,
  "Andheri West": 51000,
  "Dadar": 19000
};
const CATEGORY_SALES_TREND: Record<string, number> = {
  "Bakery & Grains": 142,
  "Dairy & Cheese": 198,
  "Wellness & Health": 88,
  "Sauces & Condiments": 110,
  "Snacks & Beverages": 204
};

// ==========================================
// NEO4J IN-MEMORY GRAPH DATABASE IMPLEMENTATION
// ==========================================

class LocalGraphDB {
  nodes: Map<string, Node> = new Map();
  relationships: Relationship[] = [];

  addNode(id: string, label: 'Product' | 'Category', properties: any) {
    this.nodes.set(id, { id, label, properties });
  }

  addRelationship(source: string, target: string, type: 'SIMILAR_TO' | 'BOUGHT_WITH' | 'IN_CATEGORY') {
    // Avoid duplicates
    if (!this.relationships.some(r => r.source === source && r.target === target && r.type === type)) {
      this.relationships.push({ source, target, type });
    }
  }

  // A tiny parser of Cypher-like queries to fetch connected products
  // E.g., MATCH (p:Product {id: $id})-[:SIMILAR_TO]->(similar) RETURN similar
  executeCypher(cypherQuery: string, params: Record<string, any> = {}): any[] {
    const cleanQuery = cypherQuery.trim().replace(/\s+/g, " ");
    console.log(`Executing Cypher Query: ${cleanQuery} | Params:`, params);

    // Parse product ID
    const productId = params.productId || params.id;
    if (!productId) return [];

    // Parse relationship type
    let relType: 'SIMILAR_TO' | 'BOUGHT_WITH' | null = null;
    if (cleanQuery.includes("SIMILAR_TO")) {
      relType = "SIMILAR_TO";
    } else if (cleanQuery.includes("BOUGHT_WITH")) {
      relType = "BOUGHT_WITH";
    }

    if (!relType) {
      return [];
    }

    // Traverse relationships from our graph to find connected node properties
    const matches: any[] = [];
    this.relationships.forEach(rel => {
      if (rel.type === relType) {
        if (rel.source === productId) {
          const targetNode = this.nodes.get(rel.target);
          if (targetNode) matches.push(targetNode.properties);
        } else if (rel.target === productId) {
          // Graph undirected traversal simulation for flexibility
          const sourceNode = this.nodes.get(rel.source);
          if (sourceNode) matches.push(sourceNode.properties);
        }
      }
    });

    return matches;
  }
}

const GRAPH_DB = new LocalGraphDB();

// Populate Graph Database with Products
PRODUCTS.forEach(p => {
  GRAPH_DB.addNode(p.id, 'Product', p);
});

// Establish SIMILAR_TO relationships (alternative brands or sub-category matches)
GRAPH_DB.addRelationship("p1", "p2", "SIMILAR_TO"); // Spaghetti and sourdough are both carbs/grains
GRAPH_DB.addRelationship("p1", "p3", "SIMILAR_TO"); // Spaghetti & Pasta crusts
GRAPH_DB.addRelationship("p7", "p8", "SIMILAR_TO"); // Mozzarella and Parmesan (Cheeses)
GRAPH_DB.addRelationship("p10", "p11", "SIMILAR_TO"); // Marinara and Pesto sauce (pasta toppings)
GRAPH_DB.addRelationship("p6", "p12", "SIMILAR_TO"); // Ginger tea and Honey (cold reliefs)
GRAPH_DB.addRelationship("p12", "p13", "SIMILAR_TO"); // Honey and immune Tablets
GRAPH_DB.addRelationship("p14", "p15", "SIMILAR_TO"); // Potato chips and Beer (Snacks/hangouts)

// Establish BOUGHT_WITH relationships (complementary items that are sold together)
// Spaghetti + Marinara Sauce + Parmesan (Italian night combo)
GRAPH_DB.addRelationship("p1", "p10", "BOUGHT_WITH");
GRAPH_DB.addRelationship("p1", "p8", "BOUGHT_WITH");
GRAPH_DB.addRelationship("p10", "p8", "BOUGHT_WITH");
// Pizza Base + Mozzarella + Marinara (Homemade pizza combo)
GRAPH_DB.addRelationship("p3", "p7", "BOUGHT_WITH");
GRAPH_DB.addRelationship("p3", "p10", "BOUGHT_WITH");
GRAPH_DB.addRelationship("p7", "p10", "BOUGHT_WITH");
// Sourdough bread + Basil Pesto
GRAPH_DB.addRelationship("p2", "p11", "BOUGHT_WITH");
// Ginger Tea + Honey
GRAPH_DB.addRelationship("p6", "p12", "BOUGHT_WITH");
// Beer + Potato chips (the premium pairing)
GRAPH_DB.addRelationship("p15", "p14", "BOUGHT_WITH");
// Beer + UltraSoft Baby Diapers (the iconic Beer and Diapers Case Study)
GRAPH_DB.addRelationship("p15", "p16", "BOUGHT_WITH");

// ==========================================
// ML MODEL: BASKET ASSOCIATION (BEER & DIAPER)
// ==========================================

// Realistic historic order simulation containing pairs of items purchased
const TRANSACTION_DB = [
  ["p15", "p16", "p14"], // Beer, Diapers, Chips
  ["p15", "p16"],        // Beer, Diapers
  ["p15", "p16", "p2"],  // Beer, Diapers, Sourdough
  ["p1", "p10", "p8"],   // Spaghetti, Sauce, Cheese
  ["p1", "p10"],        // Spaghetti, Sauce
  ["p3", "p7", "p10"],   // Pizza base, Mozzarella, Sauce
  ["p3", "p7"],          // Pizza base, Mozzarella
  ["p6", "p12", "p13"],  // Ginger Tea, Honey, Vitamins
  ["p6", "p12"],        // Ginger Tea, Honey
  ["p15", "p14"],        // Beer, Chips
  ["p15", "p16", "p14", "p9"], // Beer, Diapers, Chips, Milk
  ["p15", "p16", "p7"],  // Beer, Diapers, Cheese
];

// Compute association rules (Apriori implementation) to show live ML recommendations
function runAssociationRuleMining(): ProductPairing[] {
  const itemCounts: Record<string, number> = {};
  const pairCounts: Record<string, number> = {};
  const totalTransactions = TRANSACTION_DB.length;

  // Single-item frequencies
  TRANSACTION_DB.forEach(tx => {
    tx.forEach(item => {
      itemCounts[item] = (itemCounts[item] || 0) + 1;
    });

    // Pairwise frequencies (undirected combinations)
    for (let i = 0; i < tx.length; i++) {
      for (let j = i + 1; j < tx.length; j++) {
        const key = [tx[i], tx[j]].sort().join("-");
        pairCounts[key] = (pairCounts[key] || 0) + 1;
      }
    }
  });

  const pairings: ProductPairing[] = [];

  Object.entries(pairCounts).forEach(([pairKey, count]) => {
    const [idA, idB] = pairKey.split("-");
    const itemA = PRODUCTS.find(p => p.id === idA);
    const itemB = PRODUCTS.find(p => p.id === idB);

    if (itemA && itemB) {
      const support = count / totalTransactions;
      // Confidence A -> B
      const confidenceA = count / itemCounts[idA];
      // Confidence B -> A
      const confidenceB = count / itemCounts[idB];

      // Lift = support(A U B) / (support(A) * support(B))
      const supportA = itemCounts[idA] / totalTransactions;
      const supportB = itemCounts[idB] / totalTransactions;
      const lift = support / (supportA * supportB);

      // We report the highest confidence rule between the pair
      const isAPreferred = confidenceA >= confidenceB;
      const confidence = isAPreferred ? confidenceA : confidenceB;
      const first = isAPreferred ? itemA : itemB;
      const second = isAPreferred ? itemB : itemA;

      let explanation = "";
      if (first.id === "p15" && second.id === "p16") {
        explanation = "The classic 'Beer and Diaper' affinity pattern! Explains that busy parents buying late-night diapers often pick up a pack of beer to relax at home.";
      } else if (first.id === "p1" && second.id === "p10") {
        explanation = "High ingredient affinity. Shoppers buying pasta almost always check out with Italian vine-tomato marinara sauce for their dinner.";
      } else if (first.id === "p3" && second.id === "p7") {
        explanation = "Home-pizza builders combo. Buying raw pizza crust base strongly predicts buying high-melt shredded mozzarella cheese.";
      } else if (first.id === "p6" && second.id === "p12") {
        explanation = "The cold-relief smart bundle. Customers suffering from seasonal flu or chills combine hot Ginger instant tea with raw organic honey.";
      } else {
        explanation = `Discovered high propensity bundle. Shoppers who purchased ${first.name} had a ${(confidence * 100).toFixed(0)}% likelihood to purchase ${second.name}.`;
      }

      pairings.push({
        itemA: first,
        itemB: second,
        support: Math.round(support * 100) / 100,
        confidence: Math.round(confidence * 100) / 100,
        lift: Math.round(lift * 100) / 100,
        explanation
      });
    }
  });

  // Sort by high Lift or high Confidence
  return pairings.sort((a, b) => b.lift - a.lift);
}

// ==========================================
// DISTANCE COMPILER (HAVERSINE LOGISTICS)
// ==========================================

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10; // 1 decimal place limit
}

// Helper to find absolute inventory coordinates and nearest match for buyers
function getAggregatedInventory(userLat: number, userLng: number): InventoryItem[] {
  const aggregated: InventoryItem[] = [];
  const dynamicShops = getDynamicShops(userLat, userLng);

  PRODUCTS.forEach(p => {
    dynamicShops.forEach(s => {
      const shopInv = INVENTORY[s.id]?.[p.id];
      if (shopInv) {
        const dist = getDistance(userLat, userLng, s.coords.lat, s.coords.lng);
        aggregated.push({
          ...p,
          shopId: s.id,
          shopName: s.name,
          distance: dist,
          stock: shopInv.stock,
          price: shopInv.price, // Shop customized price
        });
      }
    });
  });

  // Sort by distance (Local First!)
  return aggregated.sort((a, b) => a.distance - b.distance);
}


// ==========================================
// API ENDPOINTS
// ==========================================

// Get all shops
app.get("/api/shops", (req, res) => {
  const lat = parseFloat(req.query.lat as string) || 19.0760;
  const lng = parseFloat(req.query.lng as string) || 72.8777;
  res.json(getDynamicShops(lat, lng));
});

// Get basic list of global products
app.get("/api/products", (req, res) => {
  res.json(PRODUCTS);
});

// Responds with closest inventory options sorted by physics/location
app.get("/api/inventory", (req, res) => {
  const lat = parseFloat(req.query.lat as string) || 19.0760;
  const lng = parseFloat(req.query.lng as string) || 72.8777;
  const items = getAggregatedInventory(lat, lng);
  res.json(items);
});

// Barcode scanner: update shop inventory
app.post("/api/inventory/barcode", (req, res) => {
  const { barcode, shopId, quantity } = req.body;
  if (!barcode || !shopId) {
    return res.status(400).json({ error: "Missing barcode or shopId parameters." });
  }

  const product = PRODUCTS.find(p => p.barcode === barcode);
  if (!product) {
    return res.status(404).json({ error: "No product matches this barcode." });
  }

  if (!INVENTORY[shopId]) {
    INVENTORY[shopId] = {};
  }

  if (!INVENTORY[shopId][product.id]) {
    INVENTORY[shopId][product.id] = { stock: 0, price: product.price };
  }

  const change = parseInt(quantity) || 10;
  INVENTORY[shopId][product.id].stock += change;

  res.json({
    success: true,
    message: `Updated inventory for ${product.name}!`,
    productName: product.name,
    category: product.category,
    newStock: INVENTORY[shopId][product.id].stock,
    price: INVENTORY[shopId][product.id].price
  });
});

// Neo4j Custom Cypher Query Endpoint
app.post("/api/graph-query", (req, res) => {
  const { query, params } = req.body;
  const results = GRAPH_DB.executeCypher(query, params);
  res.json({ results });
});

// Smart Intent Search Endpoint powered by Gemini (with solid manual semantic backup)
app.post("/api/search", async (req, res) => {
  const { query, userLat, userLng } = req.body;
  const lat = parseFloat(userLat) || 19.0760;
  const lng = parseFloat(userLng) || 72.8777;

  if (!query) {
    return res.json([]);
  }

  console.log(`Smart Semantic Search request: "${query}"`);

  // Define keywords dictionary for immediate lightning backup
  const fallbackKeywords: Record<string, string[]> = {
    cold: ["ginger tea", "honey", "tablet", "immun", "flu", "Shield"],
    sick: ["ginger tea", "honey", "tablet", "flu", "Shield"],
    headache: ["tablet", "flu", "Shield", "tea"],
    flu: ["ginger", "honey", "tablet", "immun", "Shield"],
    cough: ["honey", "ginger tea"],
    pizza: ["pizza crust", "mozzarella", "sauce", "oregano", "marinara"],
    italian: ["spaghetti", "marinara", "pesto", "parmesan", "mozzarella"],
    dinner: ["spaghetti", "sauce", "bread", "mozzarella", "pesto"],
    pasta: ["spaghetti", "marinara", "pesto", "parmesan"],
    snack: ["chips", "beer"],
    party: ["chips", "beer", "crust", "cheese"],
    sweet: ["honey"],
    drink: ["beer", "milk", "tea"],
    morning: ["milk", "bread", "tea", "honey"],
    baby: ["diaper"]
  };

  let searchedKeywords: string[] = [];

  // If Gemini is configured, use it for semantic category mapping
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are an expert shopping semantic search parser. The user types: "${query}".
Identify the user's core shopping intent by outputting a JSON list of matching ingredients, product keywords, or categories from our catalog.
Our catalog consists of:
Categories: ['Bakery & Grains', 'Spices & Herbs', 'Teas & Beverages', 'Dairy & Cheese', 'Sauces & Condiments', 'Pantry Essentials', 'Snacks', 'Wellness & Health']
Sub-products references: ['Organic Spaghetti Pasta', 'Sourdough Bread Loaf', 'Pizza Crust Bases', 'Dried Oregano & Chili Flakes', 'Fresh Garlic Cloves', 'Organic Ginger Tea Mix', 'Fresh Shredded Mozzarella Cheese', 'Grated Parmesan Cheese Bowl', 'Fresh Organic Whole Milk', 'Classic Italian Tomato Marinara Sauce', 'Artisanal Basil Pesto Jar', 'Pure Hills Honey Flagon', 'FluShield Multi-Vitamin C Tablets', 'Spicy Potato Chips Kettle Style', 'Craft Cold Beer Bottle No.1', 'UltraSoft Baby Diapers Pack']

Think semantically! If they say "I caught a chill" suggest Wellness & Health items, Honey and Ginger Tea. If they say "Netflix night" suggest snacks, beer, chips.
Generate only a simple JSON array of matching product names, categories, or keywords. No extra explanation, markdown or conversational text. Example: ["Pure Hills Honey Flagon", "Organic Ginger Tea Mix"].`,
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text.trim());
      if (Array.isArray(parsed)) {
        searchedKeywords = parsed;
        console.log("Gemini parsed semantic keywords:", searchedKeywords);
      }
    } catch (err) {
      console.error("Gemini semantic query parsing failed, applying local keyword models:", err);
    }
  }

  // If Gemini was absent or failed to identify keywords, use our local regex semantic rules
  if (searchedKeywords.length === 0) {
    const lower = query.toLowerCase();
    Object.entries(fallbackKeywords).forEach(([key, terms]) => {
      if (lower.includes(key)) {
        searchedKeywords.push(...terms);
      }
    });

    // Also push the literal query split terms as a basic backup
    searchedKeywords.push(...lower.split(" "));
  }

  // Filter products by matched keywords or description contains
  const matches = PRODUCTS.filter(p => {
    return searchedKeywords.some(keyword => {
      const keyLower = keyword.toLowerCase();
      return (
        p.name.toLowerCase().includes(keyLower) ||
        p.category.toLowerCase().includes(keyLower) ||
        p.description.toLowerCase().includes(keyLower)
      );
    });
  });

  // Unique elements
  const finalMatches = matches.length > 0 ? matches : PRODUCTS.slice(0, 4);

  // Now resolve nearest shops stocking these matching products
  const resolvedInventory: InventoryItem[] = [];
  const dynamicShops = getDynamicShops(lat, lng);
  finalMatches.forEach(p => {
    const options = dynamicShops.map(s => {
      const inv = INVENTORY[s.id]?.[p.id];
      const dist = getDistance(lat, lng, s.coords.lat, s.coords.lng);
      return {
        ...p,
        shopId: s.id,
        shopName: s.name,
        distance: dist,
        stock: inv ? inv.stock : 0,
        price: inv ? inv.price : p.price
      };
    });

    // Find closest available option
    const available = options.filter(opt => opt.stock > 0).sort((a, b) => a.distance - b.distance);
    if (available.length > 0) {
      resolvedInventory.push(available[0]);
    } else {
      // If out of stock, push the closest shop option anyway for out of stock visual warning / graph recommendation testing
      const sortedAll = options.sort((a, b) => a.distance - b.distance);
      resolvedInventory.push(sortedAll[0]);
    }
  });

  res.json(resolvedInventory);
});

// Recipe Agent Endpoint: Filling carts based on recipe text (E.g. "Pizza for 4")
app.post("/api/recipe-agent", async (req, res) => {
  const { recipe, people, userLat, userLng } = req.body;
  const lat = parseFloat(userLat) || 19.0760;
  const lng = parseFloat(userLng) || 72.8777;

  if (!recipe) {
    return res.status(400).json({ error: "Specify a recipe." });
  }

  console.log(`Recipe Agent: Requested "${recipe}" for ${people || 4} people.`);

  let parsedIngredients = [
    { name: "Organic Spaghetti Pasta", qty: "500g", hint: "Bakery & Grains" },
    { name: "Classic Italian Tomato Marinara Sauce", qty: "1 jar", hint: "Sauces & Condiments" },
    { name: "Grated Parmesan Cheese Bowl", qty: "100g", hint: "Dairy & Cheese" }
  ];

  // If Gemini is active, let's dynamically parse the recipe into ingredients and scalable quantities
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are the Recipe Chef Agent for standard household quantities.
Parse this recipe request: Create ingredients list for "${recipe}" scaled exactly to feed ${people || 4} people.
Map these needed ingredients to what our local organic bazaar sells.
Our bazaar product list:
${JSON.stringify(PRODUCTS.map(p => ({ id: p.id, name: p.name, unit: p.unit, category: p.category })))}

Break down the recipe into exactly matching products from our list, determining the quantity needed (e.g. if spaghetti serves 2 per 250g, and user asks to feed 4 people, suggest "1000g" or "2 packs").
Return only a JSON array of objects with the structure:
[
  { "name": "Exact Product Name", "qty": "scalable quantitative description e.g. 1 jar or 400g", "hint": "Category" }
]
Output absolutely nothing except valid JSON. No conversational greetings or code blocks.`,
        config: {
          responseMimeType: "application/json",
        }
      });

      const parsed = JSON.parse(response.text.trim());
      if (Array.isArray(parsed) && parsed.length > 0) {
        parsedIngredients = parsed;
        console.log("Gemini parsed recipe ingredients:", parsedIngredients);
      }
    } catch (err) {
      console.error("Gemini recipe parsing failed, using default recipe mapping templates:", err);
      // Let's create an elegant fallback list depending on key concepts in the search
      const lower = recipe.toLowerCase();
      if (lower.includes("pizza")) {
        parsedIngredients = [
          { name: "Pizza Crust Bases", qty: "2 packs", hint: "Bakery & Grains" },
          { name: "Fresh Shredded Mozzarella Cheese", qty: "400g", hint: "Dairy & Cheese" },
          { name: "Classic Italian Tomato Marinara Sauce", qty: "1 jar", hint: "Sauces & Condiments" },
          { name: "Dried Oregano & Chili Flakes", qty: "1 unit", hint: "Spices & Herbs" }
        ];
      } else if (lower.includes("bread") || lower.includes("breakfast")) {
        parsedIngredients = [
          { name: "Sourdough Bread Loaf", qty: "1 loaf", hint: "Bakery & Grains" },
          { name: "Fresh Organic Whole Milk", qty: "2L", hint: "Dairy & Cheese" },
          { name: "Pure Hills Honey Flagon", qty: "1 jar", hint: "Wellness & Health" }
        ];
      } else if (lower.includes("tea") || lower.includes("cold") || lower.includes("cough")) {
        parsedIngredients = [
          { name: "Organic Ginger Tea Mix", qty: "1 mix", hint: "Teas & Beverages" },
          { name: "Pure Hills Honey Flagon", qty: "1 jar", hint: "Wellness & Health" }
        ];
      }
    }
  } else {
    // Basic local templates if Gemini is empty
    const lower = recipe.toLowerCase();
    if (lower.includes("pizza")) {
      parsedIngredients = [
        { name: "Pizza Crust Bases", qty: "2 packs", hint: "Bakery & Grains" },
        { name: "Fresh Shredded Mozzarella Cheese", qty: "400g", hint: "Dairy & Cheese" },
        { name: "Classic Italian Tomato Marinara Sauce", qty: "1 jar", hint: "Sauces & Condiments" },
        { name: "Dried Oregano & Chili Flakes", qty: "1 unit", hint: "Spices & Herbs" }
      ];
    } else if (lower.includes("bread") || lower.includes("breakfast")) {
      parsedIngredients = [
        { name: "Sourdough Bread Loaf", qty: "1 loaf", hint: "Bakery & Grains" },
        { name: "Fresh Organic Whole Milk", qty: "2L", hint: "Dairy & Cheese" },
        { name: "Pure Hills Honey Flagon", qty: "1 jar", hint: "Wellness & Health" }
      ];
    } else if (lower.includes("tea") || lower.includes("cold") || lower.includes("cough")) {
      parsedIngredients = [
        { name: "Organic Ginger Tea Mix", qty: "1 mix", hint: "Teas & Beverages" },
        { name: "Pure Hills Honey Flagon", qty: "1 jar", hint: "Wellness & Health" }
      ];
    }
  }

  // Find nearest stores carrying these parsed ingredients
  const cartAutoFillResults: any[] = [];

  parsedIngredients.forEach(item => {
    // Find matching catalog product
    const prod = PRODUCTS.find(p => p.name.toLowerCase().includes(item.name.toLowerCase()) || item.name.toLowerCase().includes(p.name.toLowerCase())) ||
                  PRODUCTS.find(p => p.category.toLowerCase().includes(item.hint?.toLowerCase() || ""));

    if (prod) {
      // Find closest stockists
      const dynamicShops = getDynamicShops(lat, lng);
      const options = dynamicShops.map(s => {
        const inv = INVENTORY[s.id]?.[prod.id];
        const dist = getDistance(lat, lng, s.coords.lat, s.coords.lng);
        return {
          product: prod,
          shop: s,
          distance: dist,
          stock: inv ? inv.stock : 0,
          price: inv ? inv.price : prod.price
        };
      });

      // Prefer nearby available shops
      const inStock = options.filter(o => o.stock > 0).sort((a,b) => a.distance - b.distance);
      if (inStock.length > 0) {
        cartAutoFillResults.push({
          product: inStock[0].product,
          shop: inStock[0].shop,
          price: inStock[0].price,
          qtyNeeded: item.qty,
          distance: inStock[0].distance
        });
      }
    }
  });

  res.json({
    recipeName: recipe,
    ingredientsParsed: parsedIngredients,
    suggestedCart: cartAutoFillResults
  });
});

// Checkout API Endpoint: Splitting checks and processing orders
app.post("/api/checkout", (req, res) => {
  const { cart, userLocation, buyerName } = req.body;
  const lat = parseFloat(userLocation?.lat) || 19.0760;
  const lng = parseFloat(userLocation?.lng) || 72.8777;

  if (!cart || !Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ error: "Cart is empty." });
  }

  // Deduct stocks and audit sales trends
  cart.forEach((item: any) => {
    const sId = item.shop.id;
    const pId = item.product.id;
    const buyQty = parseInt(item.quantity) || 1;

    if (INVENTORY[sId] && INVENTORY[sId][pId]) {
      INVENTORY[sId][pId].stock = Math.max(0, INVENTORY[sId][pId].stock - buyQty);
    }

    // Update real-time logs for God Mode maps
    TOTAL_REVENUE += item.product.price * buyQty;
    const shopDetail = SHOPS.find(s => s.id === sId) || item.shop;
    if (shopDetail) {
      NEIGHBORHOOD_SALES[shopDetail.neighborhood] = (NEIGHBORHOOD_SALES[shopDetail.neighborhood] || 0) + (item.product.price * buyQty);
    }
    CATEGORY_SALES_TREND[item.product.category] = (CATEGORY_SALES_TREND[item.product.category] || 0) + buyQty;
  });

  TOTAL_ORDERS += 1;

  res.json({
    success: true,
    orderId: "ORD-" + Math.floor(Math.random() * 900000 + 100000),
    message: "Thank you! Order processed and distributed to closest local stores."
  });
});

// App Association Recommendations Pairing Model (Beer-and-Diapers Apriori Discovery)
app.get("/api/pairing-suggestions", (req, res) => {
  const rules = runAssociationRuleMining();
  res.json(rules);
});

// Real-time Owner Analytics Dashboard (Storeboard / God Mode)
app.get("/api/storeboard", (req, res) => {
  // Sort shops dynamically by review ratings
  const rankedShops = SHOPS.map(s => {
    // Generate simulated dynamic sales volume
    const calculatedSales = Object.values(INVENTORY[s.id]).reduce((sum, item) => sum + (30 - item.stock), 0);
    return {
      ...s,
      simulatedSalesVolume: Math.abs(calculatedSales) * 12,
    };
  }).sort((a,b) => b.rating - a.rating);

  res.json({
    totalRevenue: TOTAL_REVENUE,
    totalOrders: TOTAL_ORDERS,
    rankedShops,
    categoryTrends: CATEGORY_SALES_TREND
  });
});

// Money Map coordinates dashboard response
app.get("/api/money-map", (req, res) => {
  const mapStats: NeighborhoodStats[] = [
    { name: "Bandra West", coords: { lat: 19.0760, lng: 72.8777 }, totalSales: NEIGHBORHOOD_SALES["Bandra West"], topCategory: "Dairy & Cheese", density: "high" },
    { name: "Bandra East", coords: { lat: 19.0820, lng: 72.8888 }, totalSales: NEIGHBORHOOD_SALES["Bandra East"], topCategory: "Bakery & Grains", density: "medium" },
    { name: "Khar West", coords: { lat: 19.0650, lng: 72.8450 }, totalSales: NEIGHBORHOOD_SALES["Khar West"], topCategory: "Wellness & Health", density: "high" },
    { name: "Andheri East", coords: { lat: 19.1136, lng: 72.8697 }, totalSales: NEIGHBORHOOD_SALES["Andheri East"], topCategory: "Snacks & Beverages", density: "high" },
    { name: "Andheri West", coords: { lat: 19.1200, lng: 72.8540 }, totalSales: NEIGHBORHOOD_SALES["Andheri West"], topCategory: "Dairy & Cheese", density: "medium" },
    { name: "Dadar", coords: { lat: 19.0200, lng: 72.8400 }, totalSales: NEIGHBORHOOD_SALES["Dadar"], topCategory: "Sauces & Condiments", density: "low" }
  ];
  res.json(mapStats);
});


// ==========================================
// VITE DEV MIDDLEWARE AND STATIC SERVING
// ==========================================

async function initializeServer() {
  // Catch-all for unmatched api routes before forwarding to Vite SPA or static assets
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: `API route ${req.method} ${req.url} not found.` });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated in sandbox.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smarter BlinkIt Server booted successfully on Port ${PORT}`);
  });
}

initializeServer();
