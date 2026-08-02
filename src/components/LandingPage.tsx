import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, ShieldCheck, ArrowRight } from "lucide-react";

interface LandingPageProps {
  onComplete: () => void;
}

export default function LandingPage({ onComplete }: LandingPageProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onComplete();
          }, 400); // Small delay for the final step
          return 100;
        }
        return prev + 2;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [onComplete]);

  const furnitureImages = [
    {
      url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80",
      title: "Chesterfield Sofa",
      price: "KSh 135,000"
    },
    {
      url: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=400&q=80",
      title: "Nordic Lounge",
      price: "KSh 42,000"
    },
    {
      url: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=400&q=80",
      title: "Solid Oak Table",
      price: "KSh 85,000"
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between overflow-hidden font-sans select-none">
      {/* Background Subtle Accent Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[50%] rounded-full bg-orange-600/10 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[50%] rounded-full bg-indigo-600/10 blur-[120px]" />

      {/* Top Brand Bar */}
      <div className="pt-8 px-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-orange-500 flex items-center justify-center font-black text-slate-950 text-base shadow-lg shadow-orange-500/20">
            M
          </div>
          <span className="font-extrabold text-sm tracking-widest text-slate-100 uppercase">Malisafi</span>
        </div>
        <button
          onClick={onComplete}
          className="text-[10px] font-black text-slate-400 hover:text-orange-500 tracking-wider uppercase bg-slate-900/60 border border-slate-800/80 px-3.5 py-1.5 rounded-full transition flex items-center gap-1"
        >
          <span>Skip</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Centerpiece Showcase of Furniture Items */}
      <div className="my-auto px-6 max-w-lg mx-auto w-full z-10 flex flex-col items-center">
        {/* Animated Brand Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-1.5 bg-orange-500/10 border border-orange-500/20 px-3.5 py-1.5 rounded-full text-[10px] font-black text-orange-400 tracking-wider uppercase mb-3 shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-orange-400 animate-spin" />
            <span>Kenya's Safest Escrow Classifieds</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-none">
            MALISAFI
          </h1>
          <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">
            Kenyans for Kenyans: promoting our local economy securely. Complete KYC, opt for escrow, and trade verified assets across Kenya safely.
          </p>
        </motion.div>

        {/* Staggered Floating Cards of Premium Furniture */}
        <div className="grid grid-cols-3 gap-3.5 w-full mb-8">
          {furnitureImages.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.2 + idx * 0.15, duration: 0.6, ease: "easeOut" }}
              className="bg-slate-900/60 border border-slate-800/60 rounded-2xl p-2 relative group hover:border-orange-500/30 transition shadow-xl"
            >
              <div className="h-24 sm:h-28 rounded-xl overflow-hidden bg-slate-950 relative">
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="mt-2 px-1 text-left">
                <h4 className="text-[9px] font-extrabold text-slate-300 truncate">{item.title}</h4>
                <p className="text-[8px] font-black text-orange-500 mt-0.5">{item.price}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Loading Progress Container */}
      <div className="pb-10 px-6 max-w-sm mx-auto w-full z-10 space-y-4">
        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-[9px] font-bold text-slate-500 tracking-wider uppercase">
            <span>Synchronizing Secure Catalog</span>
            <span className="font-mono text-slate-300">{progress}%</span>
          </div>
          <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800/50">
            <motion.div
              className="h-full bg-gradient-to-r from-orange-500 to-amber-400"
              style={{ width: `${progress}%` }}
              transition={{ ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Safety Note */}
        <div className="flex justify-center items-center gap-1.5 text-slate-500 text-[9px] uppercase tracking-widest font-extrabold text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
          <span>Active Escrow Security Protection Tunnel</span>
        </div>
      </div>
    </div>
  );
}
