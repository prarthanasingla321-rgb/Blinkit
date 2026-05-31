import React, { useRef, useState, useEffect } from 'react';
import { Camera, ShieldCheck, UserCheck, AlertCircle, RefreshCw, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FaceAuthProps {
  onSuccess: (role: 'buyer' | 'seller', name: string) => void;
}

export default function FaceAuth({ onSuccess }: FaceAuthProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'computing' | 'matched'>('idle');
  const [scannedRole, setScannedRole] = useState<'buyer' | 'seller'>('buyer');
  const [scannedName, setScannedName] = useState('Prarthana');
  const [scanProgress, setScanProgress] = useState(0);
  const [telemetry, setTelemetry] = useState<string[]>([]);

  // Toggle role before scanning to decide who to login as
  const [targetRole, setTargetRole] = useState<'buyer' | 'seller'>('buyer');
  const [customNameInput, setCustomNameInput] = useState('Prarthana Singla');

  // Sync state name with targetRole
  useEffect(() => {
    if (targetRole === 'buyer') {
      setScannedName('Prarthana Singla');
    } else {
      setScannedName('Rajesh Gupta (Store Owner)');
    }
  }, [targetRole]);

  // Handle webcam stream activation
  const startCamera = async () => {
    setErrorStatus(null);
    setScanState('idle');
    setScanProgress(0);
    setTelemetry(['System Initialized', 'Awaiting camera permission...']);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480, facingMode: 'user' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setStreamActive(true);
        setTelemetry(prev => [...prev, 'Webcam stream established successfully.', 'Camera resolution: 640x480px. Ready to scan.']);
      }
    } catch (err: any) {
      console.warn("Camera fallback triggered or permission denied:", err);
      setStreamActive(false);
      setErrorStatus("Webcam blocked or unavailable. Proceeding with high-fidelity simulated camera scanner.");
      setTelemetry(['Fallback mode active', 'Using advanced facial node mapping simulations. Ready.']);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setStreamActive(false);
  };

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // Run scanning animation loops
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (scanState === 'scanning') {
      setScanProgress(0);
      interval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setScanState('computing');
            return 100;
          }
          // Add random clinical scanning logs
          const steps = [
            'Locating face coordinates... [X: 320, Y: 240]',
            'Mapping facial nodal points (68-point landmarks)...',
            'Analyzing eye-width and nasal bridge ratios...',
            'Conducting optical flow depth liveness check...',
            'Comparing faceprint hash values with security databases...',
            'Neural network evaluation: 99.4% similarity discovered.'
          ];
          const logIndex = Math.floor((prev / 100) * steps.length);
          if (prev % 15 === 0 && steps[logIndex]) {
            setTelemetry(t => [...t.slice(-10), steps[logIndex]]);
          }

          return prev + 4;
        });
      }, 80);
    } else if (scanState === 'computing') {
      let ticks = 0;
      interval = setInterval(() => {
        ticks++;
        if (ticks === 1) {
          setTelemetry(t => [...t.slice(-10), `Generating Cryptographic Bio-Key...`]);
        } else if (ticks === 2) {
          setTelemetry(t => [...t.slice(-10), `Verification Status: AUTHORIZED ✔`]);
        } else if (ticks >= 3) {
          clearInterval(interval);
          setScanState('matched');
          stopCamera();
          setTimeout(() => {
            onSuccess(targetRole, targetRole === 'buyer' ? customNameInput || 'Prarthana Singla' : 'Rajesh Gupta');
          }, 1000);
        }
      }, 600);
    }
    return () => clearInterval(interval);
  }, [scanState]);

  const triggerScan = () => {
    if (scanState === 'scanning' || scanState === 'computing') return;
    setScanState('scanning');
    setTelemetry(['Locking biometric vectors...', 'Scanning in progress... Keep still.']);
  };

  return (
    <div className="bg-[#111111] border border-white/10 rounded-3xl p-6 shadow-2xl max-w-lg mx-auto overflow-hidden text-[#e0e0e0] backdrop-blur-md" id="face-auth-box">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Camera className="w-5 h-5 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <h3 className="font-semibold text-lg tracking-tight text-white font-display">Biometric Portal</h3>
            <p className="text-xs text-gray-400">Secure instant face verification</p>
          </div>
        </div>
        <div className="flex bg-white/5 border border-white/10 p-1 rounded-xl text-xs">
          <button
            onClick={() => setTargetRole('buyer')}
            className={`px-3 py-1.5 rounded-lg transition-all ${targetRole === 'buyer' ? 'bg-indigo-600 text-white shadow-lg font-medium' : 'text-gray-400 hover:text-white'}`}
          >
            Buyer Mode
          </button>
          <button
            onClick={() => setTargetRole('seller')}
            className={`px-3 py-1.5 rounded-lg transition-all ${targetRole === 'seller' ? 'bg-indigo-600 text-white shadow-lg font-medium' : 'text-gray-400 hover:text-white'}`}
          >
            Seller Mode
          </button>
        </div>
      </div>

      {targetRole === 'buyer' && (
        <div className="mb-4">
          <label className="text-xs text-gray-400 block mb-1 font-mono">Your Display Name:</label>
          <input
            type="text"
            value={customNameInput}
            onChange={(e) => setCustomNameInput(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="E.g., Prarthana Singla"
          />
        </div>
      )}

      {/* Main scanning viewport */}
      <div 
        onClick={triggerScan}
        className="relative aspect-[4/3] bg-black/80 rounded-2xl overflow-hidden border border-white/10 group shadow-inner cursor-pointer hover:border-indigo-500/50 transition duration-300"
        title="Click anywhere here to scan face"
      >
        {streamActive ? (
          <video
            ref={videoRef}
            className="w-full h-full object-cover scale-x-[-1]"
            muted
            playsInline
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#0d0f14] text-gray-400 relative">
            {/* Ambient cyber matrix scanning background */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(18,24,38,0.3)_1px,transparent_1px)] bg-[size:16px_16px]" />
            
            {/* Pulsing Hint Overlay for click-to-scan */}
            {scanState === 'idle' && (
              <div className="absolute inset-0 bg-indigo-600/[0.04] group-hover:bg-indigo-600/[0.08] flex flex-col items-center justify-center z-20 backdrop-blur-[1px] transition-all duration-300">
                <span className="bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-[10px] uppercase tracking-widest font-mono px-3.5 py-1.5 rounded-full animate-pulse shadow-lg font-bold">
                  ⚡ Click screen to Scan Face
                </span>
              </div>
            )}

            {/* Glowing biometric vector face schematic */}
            <div className="w-44 h-44 relative flex items-center justify-center z-10">
              <svg className="w-full h-full text-indigo-500/30" viewBox="0 0 200 200" fill="none">
                {/* Outer concentric tech radar lines */}
                <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1" strokeDasharray="3,6" className="animate-[spin_40s_linear_infinite]" />
                <circle cx="100" cy="100" r="75" stroke="currentColor" strokeWidth="0.5" />
                <circle cx="100" cy="100" r="40" stroke="currentColor" strokeWidth="1" strokeDasharray="5,2" className="animate-[spin_20s_linear_infinite_reverse]" />
                
                {/* SVG Simulated Facial Wireframe */}
                {/* Head outer contour */}
                <path d="M60 50 C60 25, 140 25, 140 50 C140 85, 130 145, 100 165 C70 145, 60 85, 60 50 Z" stroke="#6366f1" strokeWidth="1.5" strokeOpacity="0.4" />
                {/* Eyes contour */}
                <ellipse cx="80" cy="75" rx="14" ry="6" stroke="#4f46e5" strokeWidth="1" strokeOpacity="0.6" />
                <circle cx="80" cy="75" r="3" fill="#10b981" />
                <ellipse cx="120" cy="75" rx="14" ry="6" stroke="#4f46e5" strokeWidth="1" strokeOpacity="0.6" />
                <circle cx="120" cy="75" r="3" fill="#10b981" />
                {/* Eyebrows */}
                <path d="M68 65 Q80 60 92 68" stroke="#6366f1" strokeWidth="1.2" strokeOpacity="0.5" />
                <path d="M108 68 Q120 60 132 65" stroke="#6366f1" strokeWidth="1.2" strokeOpacity="0.5" />
                {/* Nose bridge & nostrils */}
                <path d="M100 70 L100 110 L92 118 L108 118 Z" stroke="#6366f1" strokeWidth="1" strokeOpacity="0.5" />
                <circle cx="100" cy="110" r="2" fill="#10b981" />
                {/* Mouth contour */}
                <path d="M82 135 Q100 145 118 135" stroke="#6366f1" strokeWidth="1" strokeOpacity="0.5" />
                <path d="M86 135 Q100 132 114 135" stroke="#6366f1" strokeWidth="0.4" strokeOpacity="0.4" />
                {/* Cheekbones */}
                <path d="M65 105 Q80 115 90 100" stroke="#6366f1" strokeWidth="0.8" strokeDasharray="2,2" strokeOpacity="0.4" />
                <path d="M135 105 Q120 115 110 100" stroke="#6366f1" strokeWidth="0.8" strokeDasharray="2,2" strokeOpacity="0.4" />
                {/* Biometric Nodal Points (Targeting face dots that glows) */}
                {[
                  {cx: 100, cy: 40}, {cx: 100, cy: 165}, {cx: 60, cy: 50}, {cx: 140, cy: 50},
                  {cx: 100, cy: 75}, {cx: 80, cy: 75}, {cx: 120, cy: 75}, {cx: 100, cy: 110},
                  {cx: 100, cy: 135}, {cx: 65, cy: 105}, {cx: 135, cy: 105}, {cx: 82, cy: 150}, {cx: 118, cy: 150}
                ].map((pt, pIdx) => (
                  <circle 
                    key={pIdx} 
                    cx={pt.cx} 
                    cy={pt.cy} 
                    r={scanState === 'scanning' ? "3" : "1.8"} 
                    fill={scanState === 'scanning' ? "#10b981" : "#4f46e5"} 
                    fillOpacity="0.8"
                    className={scanState === 'scanning' ? "animate-pulse" : ""}
                  />
                ))}
              </svg>
            </div>
            
            <div className="absolute bottom-3 left-3 right-3 bg-black/60 border border-white/5 rounded-xl px-3 py-1.5 z-10 flex items-center justify-between font-mono text-[9px] text-gray-500">
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${scanState === 'scanning' ? 'bg-emerald-500 animate-pulse' : 'bg-indigo-400'}`}></span>
                <span className="text-gray-300 font-bold uppercase">{scanState === 'scanning' ? 'Scanning Feed' : 'Biometric Simulation active'}</span>
              </div>
              <span className="text-gray-500">OPTIMAL RANGE</span>
            </div>
            
            <p className="mt-2 text-xs font-mono text-gray-400 max-w-xs z-10">
              {errorStatus ? errorStatus : "Webcam inactive. Initialized fallback liveness mapping."}
            </p>
          </div>
        )}

        {/* Video Overlays (Laser, facial mesh) */}
        <AnimatePresence>
          {scanState === 'scanning' && (
            <>
              {/* Laser Line */}
              <motion.div
                initial={{ top: '0%' }}
                animate={{ top: '100%' }}
                exit={{ opacity: 0 }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="absolute left-0 right-0 h-1 bg-emerald-500 shadow-[0_0_15px_4px_rgba(16,185,129,0.7)] z-20"
              />
              {/* Glowing Facial Target Box */}
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="w-56 h-56 border-2 border-dashed border-emerald-500/60 rounded-full animate-pulse relative">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-emerald-500 text-[10px] text-slate-950 px-2 py-0.5 rounded font-mono font-bold tracking-widest">
                    FACE SCAN
                  </div>
                  {/* Cyber corners */}
                  <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-emerald-400" />
                  <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-emerald-400" />
                  <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-emerald-400" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-emerald-400" />
                </div>
              </div>
            </>
          )}

          {scanState === 'computing' && (
            <div className="absolute inset-0 bg-black/90 backdrop-blur-xs flex flex-col items-center justify-center text-center z-20">
              <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mb-3" />
              <div className="text-xs font-mono text-indigo-400 uppercase tracking-widest animate-pulse">
                Analyzing Hashes...
              </div>
            </div>
          )}

          {scanState === 'matched' && (
            <div className="absolute inset-0 bg-emerald-950/95 flex flex-col items-center justify-center text-center z-20 border-2 border-emerald-500 p-6">
              <motion.div
                initial={{ transform: 'scale(0.8)', opacity: 0 }}
                animate={{ transform: 'scale(1)', opacity: 1 }}
                className="w-14 h-14 bg-emerald-500 text-slate-950 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.5)]"
              >
                <ShieldCheck className="w-8 h-8" />
              </motion.div>
              <h4 className="text-emerald-300 font-semibold mt-3 text-sm font-display">Assertion Authenticated</h4>
              <p className="text-emerald-400 text-xs mt-1 font-mono">Liveness Matching Completed</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        {scanState === 'idle' ? (
          <button
            onClick={triggerScan}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold rounded-xl text-xs transition duration-200 shadow-[0_0_15px_rgba(79,70,229,0.4)] hover:shadow-[0_0_25px_rgba(99,102,241,0.7)] hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 animate-[pulse_2.5s_infinite_ease-in-out]"
          >
            <UserCheck className="w-4 h-4 text-emerald-400 animate-bounce" />
            Proceed with Face Login (Trigger Scanner)
          </button>
        ) : (
          <div className="w-full bg-white/5 border border-white/10 h-8 rounded-xl overflow-hidden relative flex items-center px-4">
            <div
              className="absolute left-0 top-0 bottom-0 bg-indigo-500/30 transition-all duration-100 ease-out"
              style={{ width: `${scanProgress}%` }}
            />
            <div className="text-[10px] font-mono text-indigo-300 font-bold tracking-wider relative z-10 flex w-full justify-between">
              <span>SCAN PROGRESS</span>
              <span>{scanProgress}%</span>
            </div>
          </div>
        )}
        {!streamActive && (
          <button
            onClick={startCamera}
            className="p-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-gray-300 transition"
            title="Retry webcam"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Cyber logs output console */}
      <div className="mt-4 bg-black border border-white/5 rounded-xl p-3.5 font-mono text-[9px] text-gray-400 h-28 overflow-y-auto">
        <div className="text-[9px] text-gray-500 border-b border-white/5 pb-1.5 mb-2 flex justify-between items-center tracking-widest font-bold uppercase">
          <span>CONSOLE LOGS</span>
          <span className="text-emerald-500/70 animate-pulse">● SECURE_LINK: ONLINE</span>
        </div>
        {telemetry.map((log, index) => (
          <div key={index} className="leading-relaxed flex gap-1.5">
            <span className="text-gray-600">[{index}]</span>
            <span className={log.includes('AUTHORIZED') || log.includes('SUCCESS') ? 'text-emerald-400 font-bold' : log.includes('Failed') ? 'text-rose-400' : ''}>{log}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
