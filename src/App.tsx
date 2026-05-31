import React, { useState } from 'react';
import { 
  ShoppingBag, Sparkles, User, ShieldCheck, Cpu, 
  MapPin, LogOut, CheckCircle, Info, Layers, RefreshCw 
} from 'lucide-react';
import FaceAuth from './components/FaceAuth';
import BuyerDashboard from './components/BuyerDashboard';
import SellerDashboard from './components/SellerDashboard';

type UserRole = 'buyer' | 'seller' | null;

export default function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [currentRole, setCurrentRole] = useState<UserRole>(null);

  const handleAuthSuccess = (role: 'buyer' | 'seller', name: string) => {
    setCurrentUser(name);
    setCurrentRole(role);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentRole(null);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] font-sans relative overflow-hidden" id="applet-viewport">
      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-950/20 blur-[130px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-950/15 blur-[130px] rounded-full pointer-events-none z-0" />

      {/* GLOBAL NAVBAR BAR */}
      <header className="bg-black/40 backdrop-blur-md border-b border-white/10 sticky top-0 z-40" id="main-header">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-600 text-white p-2 rounded-2xl flex items-center justify-center font-black shadow-[0_0_15px_rgba(79,70,229,0.5)]">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <h1 className="font-black text-lg text-white tracking-tight leading-none flex items-center gap-1.5 font-display">
                Smarter<span className="text-indigo-400">BlinkIt</span>
                <span className="text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-mono font-black tracking-widest uppercase">
                  AI Core v2.4
                </span>
              </h1>
              <p className="text-[10px] text-gray-500 font-mono mt-0.5">Dual Biometrics • Semantic Intents • Cypher Graphs</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {currentUser && currentRole ? (
              <div className="flex items-center gap-3">
                <span className={`text-[10px] uppercase font-mono font-bold px-2.5 py-1 rounded-full ${
                  currentRole === 'buyer' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                }`}>
                  {currentRole === 'buyer' ? '🟢 BUYER ACCOUNT' : '🔵 SELLER STOCKROOM'}
                </span>

                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-white leading-none">{currentUser}</span>
                  <span className="text-[9px] font-mono text-gray-500 mt-1">Status: Active session</span>
                </div>

                <button
                  onClick={handleLogout}
                  className="p-2 border border-white/10 hover:border-rose-500/30 hover:bg-rose-500/10 text-gray-400 hover:text-rose-400 rounded-xl transition shadow-2xs active:scale-95"
                  title="Logout Biometrics"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 font-mono text-[9px] text-gray-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                <span>NY-72, Local Server • <span className="text-white">Active</span></span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* PRIMARY CONTROLLER */}
      <main className="max-w-7xl mx-auto px-6 py-8 relative z-10" id="primary-viewport-container">
        {currentUser && currentRole ? (
          <div>
            {currentRole === 'buyer' ? (
              <BuyerDashboard buyerName={currentUser} onLogout={handleLogout} />
            ) : (
              <SellerDashboard sellerName={currentUser} onLogout={handleLogout} />
            )}
          </div>
        ) : (
          /* AUTH PORTAL LANDING WITH METRIC CARDS */
          <div className="space-y-12">
            
            {/* HERO INTRODUCTION */}
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs px-3.5 py-1 rounded-full font-mono font-semibold uppercase tracking-wider">
                Hyperlocal Storefront Evolution
              </span>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black font-display text-white tracking-tight leading-tight">
                An AI Shopping Marketplace that understands what you do
              </h2>
              <p className="text-gray-400 text-sm md:text-base max-w-xl mx-auto font-light">
                No more manual catalog browsing. Type recipe requests to auto-fill carts, authenticate instantly via face bio-recognition, scan wholesale barcodes, and track sales locations via God Mode maps.
              </p>
            </div>

            {/* DUAL LOGIN biometric scanner row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Product overview summary */}
              <div className="lg:col-span-5 space-y-4 text-left">
                <div className="bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
                  <h3 className="font-bold text-white text-sm tracking-tight mb-4 flex items-center gap-2 font-display">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    How to verify login?
                  </h3>
                  
                  <div className="space-y-4.5 text-xs text-gray-400">
                    <div className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 font-mono text-xs font-black flex items-center justify-center shrink-0 text-white">
                        1
                      </div>
                      <div>
                        <strong className="text-white block mb-0.5">Toggle Buyer or Seller role</strong>
                        Choose your sandbox view in the biometrics portal before scanning. Or log in as Buyer (with custom user name) or Seller (Rajesh Gupta).
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 font-mono text-xs font-black flex items-center justify-center shrink-0 text-white">
                        2
                      </div>
                      <div>
                        <strong className="text-white block mb-0.5">Trigger Biometric Scanner</strong>
                        We activate standard webcams dynamically to register facial vector coordinates and perform automated matching.
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 font-mono text-xs font-black flex items-center justify-center shrink-0 text-white">
                        3
                      </div>
                      <div>
                        <strong className="text-white block mb-0.5">Experience Stage-based Smarter features</strong>
                        Buyers get smart recipe filling and local distance route splits. Sellers get barcode updates and money maps.
                      </div>
                    </div>
                  </div>
                </div>


              </div>

              {/* The Webcam scanning system component */}
              <div className="lg:col-span-7">
                <FaceAuth onSuccess={handleAuthSuccess} />
              </div>

            </div>

          </div>
        )}
      </main>

      <footer className="border-t border-white/10 bg-black/60 py-8 mt-12 text-center text-xs text-gray-500 backdrop-blur-md relative z-10" id="main-footer">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between font-medium tracking-wide text-xs">
          <div className="text-gray-400">
            © 2026 Sandbox Retail. All rights reserved.
          </div>
          <div className="text-gray-500 hover:text-gray-300 transition-colors">
            Biometric Sandbox Portal
          </div>
        </div>
      </footer>
    </div>
  );
}

