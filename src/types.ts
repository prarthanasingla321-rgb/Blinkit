export interface Coords {
  lat: number;
  lng: number;
}

export interface Shop {
  id: string;
  name: string;
  rating: number;
  coords: Coords;
  neighborhood: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  barcode: string;
  description: string;
  unit: string;
  image?: string;
}

export interface InventoryItem extends Product {
  shopId: string;
  shopName: string;
  distance: number;
  stock: number;
}

export interface CartItem {
  product: Product;
  shop: Shop;
  quantity: number;
}

export interface OrderGroup {
  shop: Shop;
  items: CartItem[];
  deliveryCharge: number;
  eta: number; // in minutes
}

export interface Order {
  id: string;
  groups: OrderGroup[];
  totalPrice: number;
  status: 'pending' | 'delivered';
  createdAt: string;
  buyerName: string;
  coords: Coords;
}

export interface Node {
  id: string;
  label: 'Product' | 'Category';
  properties: {
    id: string;
    name: string;
    category?: string;
    price?: number;
  };
}

export interface Relationship {
  source: string;
  target: string;
  type: 'SIMILAR_TO' | 'BOUGHT_WITH' | 'IN_CATEGORY';
}

export interface NeighborhoodStats {
  name: string;
  coords: Coords;
  totalSales: number;
  topCategory: string;
  density: 'high' | 'medium' | 'low';
}

export interface ProductPairing {
  itemA: Product;
  itemB: Product;
  support: number; // probability both are bought together
  confidence: number; // conditional probability B | A
  lift: number;
  explanation: string;
}
