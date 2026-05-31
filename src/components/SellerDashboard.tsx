import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, Sparkles, TrendingUp, BarChart2, ShieldAlert, 
  Map, ShoppingBag, Plus, RefreshCw, Layers, Check, ShoppingCart, 
  Search, ScanLine, Smartphone, AlertCircle, FileSpreadsheet, Eye 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Shop, Product, ProductPairing, NeighborhoodStats } from '../types';

interface SellerDashboardProps {
  sellerName: string;
  onLogout: () => void;
}

export default function SellerDashboard({ sellerName, onLogout }: SellerDashboardProps) {
  const [selectedShopId, setSelectedShopId] = useState<string>("s1");
  const [inventoryList, setInventoryList] = useState<any[]>([]);
  
  // Real-time states
  const [stats, setStats] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  
  // Barcode Scanning Simulation
  const [skuQtyInput, setSkuQtyInput] = useState<number>(10);
  const [barcodeInput, setBarcodeInput] = useState("");
  const [scannedResult, setScannedResult] = useState<any>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // ML Smart Product Pairing (Beer & Diapers model)
  const [pairings, setPairings] = useState<ProductPairing[]>([]);
  const [mlLoading, setMlLoading] = useState(false);

  // Money Map Neighborhood States
  const [mapData, setMapData] = useState<NeighborhoodStats[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<NeighborhoodStats | null>(null);

  // Load States
  useEffect(() => {
    fetchStoreboardAnalytics();
    fetchPairings();
    fetchMoneyMap();
    fetchInventory();
  }, [selectedShopId]);

  const fetchStoreboardAnalytics = async () => {
    setStatsLoading(true);
    try {
      const res = await fetch('/api/storeboard');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchPairings = async () => {
    setMlLoading(true);
    try {
      const res = await fetch('/api/pairing-suggestions');
      const data = await res.json();
      setPairings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setMlLoading(false);
    }
  };

  const fetchMoneyMap = async () => {
    try {
      const res = await fetch('/api/money-map');
      const data = await res.json();
      setMapData(data);
      // Select Bandra West by default
      if (data.length > 0 && !selectedRegion) {
        setSelectedRegion(data[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchInventory = async () => {
    try {
      // Fetch list using base location
      const res = await fetch('/api/inventory?lat=19.0760&lng=72.8777');
      const data = await res.json();
      const shopItems = data.filter((item: any) => item.shopId === selectedShopId);
      setInventoryList(shopItems);
    } catch (err) {
      console.error(err);
    }
  };

  // Barcode manual trigger / simulate scan
  const handleBarcodeSubmit = async (barcodeVal: string) => {
    let finalCode = barcodeVal || barcodeInput;
    if (!finalCode) return;
    
    setIsScanning(true);
    setScannedResult(null);

    setTimeout(async () => {
      try {
        const res = await fetch('/api/inventory/barcode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            barcode: finalCode,
            shopId: selectedShopId,
            quantity: skuQtyInput
          })
        });
        const data = await res.json();
        
        if (data.error) {
          setScannedResult({ error: data.error });
        } else {
          setScannedResult(data);
          // Refresh products
          fetchInventory();
          fetchStoreboardAnalytics();
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsScanning(false);
      }
    }, 1000);
  };

  // Toggle barcode camera simulator
  const toggleBarcodeCamera = async () => {
    if (cameraActive) {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      setCameraActive(false);
    } else {
      setCameraActive(true);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      } catch (err) {
        console.warn("Blocked camera check, proceeding with virtual camera UI overlay", err);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* SELLER HEADER BAR */}
      <div className="bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-white backdrop-blur-md">
        <div>
          <span className="text-indigo-400 text-xs font-bold uppercase tracking-wider">Merchant Portal</span>
          <h2 className="text-2xl font-bold font-display text-white tracking-tight mt-0.5">Smarter Stockroom: {sellerName}</h2>
          <p className="text-gray-400 text-xs mt-1">Modify inventory via barcode, study Money Maps, and load ML product pairing forecasts</p>
        </div>

        {/* Selected Shop dropdown selector */}
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2.5 rounded-2xl max-w-sm">
          <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
          <div className="text-left select-none pointer-events-none">
            <p className="text-[9px] text-gray-400 font-mono font-bold leading-none uppercase">Assigned Outlet</p>
            <select
              value={selectedShopId}
              onChange={(e) => setSelectedShopId(e.target.value)}
              className="bg-transparent text-xs text-white font-semibold font-sans focus:outline-none cursor-pointer mt-0.5 pointer-events-auto"
            >
              <option value="s1" className="bg-slate-900">Spinnys QuickMart (Bandra West)</option>
              <option value="s2" className="bg-slate-900">Metro Local Grocer (Bandra East)</option>
              <option value="s3" className="bg-slate-900">Vikas Organic Store (Khar West)</option>
              <option value="s4" className="bg-slate-900">Apex Supermarket (Andheri East)</option>
              <option value="s5" className="bg-slate-900">City Center Grocery (Andheri West)</option>
              <option value="s6" className="bg-slate-900">Sai Super Bazaar (Dadar)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Live Storeboard */}
        <div className="space-y-6">
          <div className="bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl text-left backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <h3 className="font-bold text-white text-sm tracking-tight flex items-center gap-2 font-display">
                <BarChart2 className="w-4 h-4 text-indigo-400" />
                Live Storeboard
              </h3>
              <button 
                onClick={fetchStoreboardAnalytics} 
                disabled={statsLoading}
                className="text-gray-400 hover:text-white font-bold p-1.5 bg-white/5 border border-white/10 rounded-lg transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${statsLoading ? 'animate-spin text-indigo-400' : ''}`} />
              </button>
            </div>

            {stats && (
              <div className="space-y-4">
                {/* Micro stat-cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 border border-white/5 p-3 rounded-2xl">
                    <p className="text-[10px] text-gray-400 font-mono block uppercase">Gross Revenue</p>
                    <strong className="text-base text-white font-sans tracking-tight">₹{stats.totalRevenue?.toLocaleString()}</strong>
                  </div>
                  <div className="bg-white/5 border border-white/5 p-3 rounded-2xl">
                    <p className="text-[10px] text-gray-400 font-mono block uppercase">Orders Count</p>
                    <strong className="text-base text-white font-sans tracking-tight">{stats.totalOrders} items</strong>
                  </div>
                </div>

                {/* Sales volume charts */}
                <div className="space-y-2 pt-2">
                  <h4 className="text-[10px] text-gray-500 uppercase tracking-wider font-mono font-bold">Category Distribution:</h4>
                  {stats.categoryTrends && Object.entries(stats.categoryTrends).map(([cat, val]: any) => {
                    const pct = Math.min(100, Math.round((val / 250) * 100));
                    return (
                      <div key={cat} className="space-y-1 text-xs">
                        <div className="flex justify-between text-gray-400 text-[10px]">
                          <span>{cat}</span>
                          <span className="font-bold text-white">{val} sold</span>
                        </div>
                        <div className="h-2 bg-white/5 border border-white/5 rounded-full overflow-hidden">
                          <div className="bg-[#6366f1] h-full rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Top ranked city outlets */}
                <div className="pt-2">
                  <h4 className="text-[10px] text-gray-500 uppercase tracking-wider font-mono font-bold mb-2.5">Top Outlets by Rating:</h4>
                  <div className="space-y-2">
                    {stats.rankedShops?.map((ranked: any, idx: number) => (
                      <div key={ranked.id} className="flex justify-between items-center text-xs p-1">
                        <span className="text-gray-300 font-medium">{idx + 1}. {ranked.name}</span>
                        <div className="flex items-center gap-2 text-[10px] font-mono">
                          <span className="text-amber-400 font-black">★ {ranked.rating}</span>
                          <span className="text-gray-500">Vol: ₹{ranked.simulatedSalesVolume}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>

        {/* Column 2: Barcode Inventory system */}
        <div className="space-y-6">
          <div className="bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl text-left backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <h3 className="font-bold text-white text-sm tracking-tight flex items-center gap-2 font-display">
                <ScanLine className="w-5 h-5 text-indigo-400" />
                Barcode Stock Modifier
              </h3>
              <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold animate-pulse">
                Stage 1 Live
              </span>
            </div>

            <p className="text-xs text-gray-400 mb-4 font-light">
              Hold wholesale carton barcodes against the camera scanner, or click the retail crates sheets below to immediately simulate scanning inputs.
            </p>

            {/* Simulated Live Barcode camera */}
            <div className="relative aspect-[4/3] bg-black/60 border border-white/10 rounded-2xl overflow-hidden mb-4 group flex items-center justify-center shadow-inner">
              {cameraActive ? (
                <video ref={videoRef} className="w-full h-full object-cover scale-x-[-1]" muted playsInline />
              ) : (
                <div className="text-center p-4 relative z-10">
                  <ScanLine className="w-10 h-10 text-gray-600 mx-auto animate-pulse mb-2" />
                  <p className="text-[11px] text-gray-500 font-mono">Camera shutter is closed</p>
                </div>
              )}
              
              {/* Laser scan animation overlay */}
              <div className="absolute inset-x-0 h-0.5 bg-indigo-500 shadow-[0_0_12px_2px_rgba(99,102,241,0.8)] top-1/2 -translate-y-1/2 animate-bounce z-10 pointer-events-none" />
              <div className="absolute inset-10 border border-dashed border-indigo-500/20 rounded-lg pointer-events-none" />
            </div>

            <div className="flex gap-2 mb-4">
              <button
                onClick={toggleBarcodeCamera}
                className="flex-1 py-2.5 bg-white/5 border border-white/10 text-white hover:bg-white/10 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-indigo-400" />
                {cameraActive ? "Deactivate Camera" : "Activate Webcam Scanner"}
              </button>
            </div>

            {/* Quick-Click wholesale batch listings */}
            <div className="space-y-2 mb-4">
              <span className="text-[9px] uppercase font-mono font-bold text-gray-500">Scan Wholesale Crates:</span>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <button
                  type="button"
                  onClick={() => handleBarcodeSubmit("8901234560011")}
                  className="p-2.5 border border-white/5 hover:border-indigo-500/30 bg-white/5 text-gray-300 rounded-xl text-left truncate flex items-center justify-between transition"
                >
                  <span>Spaghetti Box</span>
                  <Plus className="w-3.5 h-3.5 text-indigo-400" />
                </button>
                <button
                  type="button"
                  onClick={() => handleBarcodeSubmit("8901234560073")}
                  className="p-2.5 border border-white/5 hover:border-indigo-500/30 bg-white/5 text-gray-300 rounded-xl text-left truncate flex items-center justify-between transition"
                >
                  <span>Mozzarella Carton</span>
                  <Plus className="w-3.5 h-3.5 text-indigo-400" />
                </button>
                <button
                  type="button"
                  onClick={() => handleBarcodeSubmit("8901234560158")}
                  className="p-2.5 border border-white/5 hover:border-indigo-500/30 bg-white/5 text-gray-300 rounded-xl text-left truncate flex items-center justify-between transition"
                >
                  <span>Craft Beer Crate</span>
                  <Plus className="w-3.5 h-3.5 text-indigo-400" />
                </button>
                <button
                  type="button"
                  onClick={() => handleBarcodeSubmit("8901234560165")}
                  className="p-2.5 border border-white/5 hover:border-indigo-500/30 bg-white/5 text-gray-300 rounded-xl text-left truncate flex items-center justify-between transition"
                >
                  <span>Diapers Case</span>
                  <Plus className="w-3.5 h-3.5 text-indigo-400" />
                </button>
              </div>
            </div>

            {/* Manual input stock loader */}
            <div className="flex gap-2">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Type/Scan Barcode (13-digit EAN)"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  className="w-full border border-white/10 bg-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white placeholder-white/30"
                />
              </div>
              <div className="w-20">
                <input
                  type="number"
                  value={skuQtyInput}
                  onChange={(e) => setSkuQtyInput(parseInt(e.target.value) || 10)}
                  className="w-full border border-white/10 bg-white/5 text-white rounded-xl px-3 py-2 text-xs text-center focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  title="Wholesale batch load qty"
                />
              </div>
              <button
                onClick={() => handleBarcodeSubmit("")}
                disabled={isScanning || !barcodeInput}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-white/5 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-md transition"
              >
                Go
              </button>
            </div>

            {/* Decodes progress logs */}
            <AnimatePresence>
              {isScanning && (
                <div className="mt-3 text-center py-2 text-xs text-indigo-400 flex items-center justify-center gap-2 font-mono">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Decoding sensory inputs...
                </div>
              )}

              {scannedResult && (
                <div className="mt-3">
                  {scannedResult.error ? (
                    <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-400 flex gap-1.5 items-center">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{scannedResult.error}</span>
                    </div>
                  ) : (
                    <div className="bg-[#181818] border border-white/10 rounded-2xl p-3.5 text-xs text-gray-300 leading-relaxed font-mono">
                      <p className="font-bold text-white font-sans border-b border-white/5 pb-1 mb-1.5 font-display flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-400" />
                        Scan Confirmed • Shelf Modified
                      </p>
                      <p><strong>Item:</strong> {scannedResult.productName}</p>
                      <p><strong>Added:</strong> +{skuQtyInput} units</p>
                      <p><strong>New Stock:</strong> <span className="text-indigo-400 font-extrabold">{scannedResult.newStock} units</span></p>
                    </div>
                  )}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Column 3: Hugging Face Association Model */}
        <div className="space-y-6">
          <div className="bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl text-[#e0e0e0] text-left relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 right-0 p-8 scale-150 opacity-[0.03] text-indigo-400 pointer-events-none">
              <TrendingUp className="w-32 h-32" />
            </div>

            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-indigo-400 animate-pulse" />
              <h3 className="font-bold text-base tracking-tight font-display text-white">Association Pairings Forecasting</h3>
              <span className="bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 text-[9px] px-2 py-0.5 rounded-full font-mono uppercase tracking-widest font-bold">Hugging Face ML</span>
            </div>

            <p className="text-xs text-gray-400 mb-4 font-light">
              Trained prebuilt analysis models that predict which two products will be displayed together based on transaction propensities (Beer and Diaper logic).
            </p>

            {mlLoading ? (
              <div className="py-8 text-center text-gray-500">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-400" />
                <p className="text-xs mt-2 font-mono">Conducting Apriori basket operations...</p>
              </div>
            ) : (
              <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                {pairings.slice(0, 5).map((pair, idx) => (
                  <div key={idx} className="bg-black/40 border border-white/5 p-3.5 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-white font-sans text-[11px]">
                        <span>{pair.itemA.name}</span>
                        <span className="text-indigo-400 font-extrabold">+</span>
                        <span>{pair.itemB.name}</span>
                      </div>
                    </div>

                    <p className="text-[10px] text-gray-400 leading-normal font-light">{pair.explanation}</p>

                    <div className="flex gap-4 border-t border-white/5 pt-2 font-mono text-[9px] text-gray-500">
                      <div>
                        SUPPORT: <span className="text-indigo-400 font-bold">{(pair.support * 100).toFixed(0)}%</span>
                      </div>
                      <div>
                        CONFIDENCE: <span className="text-emerald-400 font-bold">{(pair.confidence * 100).toFixed(0)}%</span>
                      </div>
                      <div>
                        LIFT: <span className="text-violet-400 font-bold">{pair.lift.toFixed(1)}x</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* GOD MODE: MONEY MAP */}
      <div className="bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl text-left backdrop-blur-md">
        <div className="flex items-center gap-2 mb-3.5 border-b border-white/5 pb-3">
          <Map className="w-5 h-5 text-indigo-400 animate-pulse" />
          <h3 className="font-bold text-white text-base font-display tracking-tight">The &quot;Money Map&quot; Projection Coordinates</h3>
          <span className="bg-amber-500/10 text-amber-300 border border-amber-500/20 text-[10px] px-2.5 py-0.5 rounded-full font-mono uppercase tracking-widest font-bold">God Mode View</span>
        </div>

        <p className="text-xs text-gray-400 mb-6 font-light">
          A dynamic visual cartography chart mapping different wards and neighborhoods in Mumbai, tracking sales density, franchise slot recommendations, and top purchasing categories.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* SVG Map Projection */}
          <div className="lg:col-span-2 bg-black/40 border border-white/10 rounded-2xl p-4 flex items-center justify-center relative aspect-[16/9] overflow-hidden shadow-inner">
            <div className="absolute inset-0 bg-[radial-gradient(#1e1e24_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

            <svg className="w-full h-full max-h-[350px] relative z-10" viewBox="0 0 600 350">
              {/* Backing map shapes */}
              <path d="M50,10 C120,40 180,30 250,70 C310,110 320,180 340,240 C360,290 320,310 280,330 C200,320 120,290 70,220 C40,160 30,100 50,10 Z" fill="#18181c" stroke="#2a2a30" strokeWidth="2" />
              <path d="M220,10 C290,40 330,20 380,50 C410,100 450,150 480,210 C500,260 490,300 460,330 C400,340 320,330 250,320 L240,200 Z" fill="#131317" stroke="#222228" strokeWidth="1.5" opacity="0.6" />

              {/* Grid guide markings */}
              <line x1="100" y1="0" x2="100" y2="350" stroke="#222" strokeWidth="0.5" strokeDasharray="3,3" />
              <line x1="300" y1="0" x2="300" y2="350" stroke="#222" strokeWidth="0.5" strokeDasharray="3,3" />
              <line x1="500" y1="0" x2="500" y2="350" stroke="#222" strokeWidth="0.5" strokeDasharray="3,3" />
              <line x1="0" y1="100" x2="600" y2="100" stroke="#222" strokeWidth="0.5" strokeDasharray="3,3" />
              <line x1="0" y1="250" x2="600" y2="250" stroke="#222" strokeWidth="0.5" strokeDasharray="3,3" />

              {/* Interactive pins */}
              {mapData.map((reg, idx) => {
                const colors = {
                  high: "#ef4444",    // Hot demand
                  medium: "#f59e0b",  // Stable
                  low: "#a8a29e"      // Growing
                };
                
                // Project arbitrary grid spots (to look like localized ward vectors)
                const locationsCoordinatesMap: Record<string, {x: number, y: number}> = {
                  "Bandra West": { x: 140, y: 150 },
                  "Bandra East": { x: 260, y: 140 },
                  "Khar West": { x: 130, y: 90 },
                  "Andheri East": { x: 290, y: 60 },
                  "Andheri West": { x: 160, y: 50 },
                  "Dadar": { x: 110, y: 260 }
                };

                const coords = locationsCoordinatesMap[reg.name] || { x: 150, y: 150 };
                const isSelected = selectedRegion?.name === reg.name;

                return (
                  <g 
                    key={reg.name} 
                    className="cursor-pointer group"
                    onClick={() => setSelectedRegion(reg)}
                  >
                    {/* Ring animation */}
                    {isSelected && (
                      <circle cx={coords.x} cy={coords.y} r="20" fill="none" stroke={colors[reg.density]} strokeWidth="1.5" className="animate-ping" style={{ transformOrigin: `${coords.x}px ${coords.y}px`, animationDuration: '3s' }} />
                    )}
                    
                    {/* Outer Glow */}
                    <circle cx={coords.x} cy={coords.y} r={isSelected ? "14" : "8"} fill={`${colors[reg.density]}15`} stroke={colors[reg.density]} strokeWidth={isSelected ? "2" : "1"} />
                    <circle cx={coords.x} cy={coords.y} r="4" fill={colors[reg.density]} />
                    
                    {/* Text plate overlay */}
                    <text x={coords.x + 12} y={coords.y + 4} fill={isSelected ? "#fff" : "#64748b"} className="text-[10px] font-mono select-none pointer-events-none font-bold">
                      {reg.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Ward details recommendation column */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-gray-300">
            {selectedRegion ? (
              <div className="space-y-4">
                <div>
                  <span className={`text-[9px] font-mono uppercase tracking-widest font-black px-2.5 py-0.5 rounded-full ${
                    selectedRegion.density === 'high' 
                      ? 'bg-rose-500/15 text-rose-300 border border-rose-500/25' 
                      : selectedRegion.density === 'medium'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/25'
                        : 'bg-white/10 text-white border border-white/10'
                  }`}>
                    {selectedRegion.density} Purchase Velocity
                  </span>
                  <h4 className="font-bold text-base text-white font-display tracking-tight mt-2">{selectedRegion.name}</h4>
                  <p className="text-[10px] text-gray-500 font-mono mt-0.5">Demographics Coordinate Ward Matrix</p>
                </div>

                <div className="space-y-2 text-xs border-y border-dashed border-white/5 py-3.5">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Ward Sales Volume:</span>
                    <strong className="font-mono text-indigo-400">₹{selectedRegion.totalSales?.toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Major Purchased Category:</span>
                    <strong className="text-white">{selectedRegion.topCategory}</strong>
                  </div>
                </div>

                {/* Expansion recommendation logic (Beer and Diapers / expansion rules parsed) */}
                <div className="space-y-1.5 text-xs text-gray-300">
                  <p className="font-bold text-white flex items-center gap-1 font-display">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    Franchise Expansion Forecast:
                  </p>
                  
                  {selectedRegion.density === 'high' ? (
                    <p className="bg-black/50 border border-white/5 p-3 rounded-xl leading-normal text-[11px] text-gray-400 font-light">
                      <strong>Highly Recommended Recommendation Slot!</strong> Expand catalog footprint with targeted premium bundles. Data suggests high conversion when pairing <i>Dairy</i> with gourmet grains. Outlets can safely raise stock of imported cheeses by 25%.
                    </p>
                  ) : (
                    <p className="bg-black/50 border border-white/5 p-3 rounded-xl leading-normal text-[11px] text-gray-400 font-light">
                      <strong>Niche Store Slot discovery.</strong> Stabilize base grocery stocks. Ideal venue to launch a dedicated <i>Wellness & organic health</i> shelf sector to grow local shopping stickiness and basket volumes.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-gray-500">
                <Map className="w-10 h-10 text-white/5 mx-auto mb-2" />
                <p className="text-xs">Select any neighborhood pin on the map projection to fetch God Mode expansion datasets.</p>
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
