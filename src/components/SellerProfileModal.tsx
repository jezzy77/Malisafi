import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Calendar, 
  Award, 
  Star, 
  ShoppingBag, 
  ShieldCheck, 
  MapPin, 
  ChevronRight, 
  TrendingUp, 
  Smartphone, 
  Mail,
  Heart
} from "lucide-react";
import { Listing, EscrowTransaction } from "../types";

interface SellerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  sellerName: string;
  listings: Listing[];
  transactions: EscrowTransaction[];
  currentUser: any;
  kycStatus: string;
  favoritesList: Listing[];
  handleToggleFavorite: (id: string) => void;
  onSelectListing: (listing: Listing) => void;
  isDarkMode: boolean;
  calculateTrustScore: (l: Listing, currentUser: any, kycStatus: string) => number;
}

export default function SellerProfileModal({
  isOpen,
  onClose,
  sellerName,
  listings,
  transactions,
  currentUser,
  kycStatus,
  favoritesList,
  handleToggleFavorite,
  onSelectListing,
  isDarkMode,
  calculateTrustScore
}: SellerProfileModalProps) {
  if (!isOpen) return null;

  // 1. Generate stable deterministic metadata for the seller
  const charSum = Array.from(sellerName).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  const years = [2021, 2022, 2023, 2024, 2025];
  const months = [
    "January", "February", "March", "April", "May", "June", 
    "July", "August", "September", "October", "November", "December"
  ];
  
  const joinYear = years[charSum % years.length];
  const joinMonth = months[(charSum * 7) % months.length];
  const joinDay = (charSum % 28) + 1;
  const formattedJoinDate = `${joinMonth} ${joinDay}, ${joinYear}`;

  // 2. Compute dynamic base trades count and add live escrow successes
  // Find first listing by this seller to parse base trades if available
  const sampleListing = listings.find(l => l.sellerName?.toLowerCase() === sellerName?.toLowerCase());
  let baseTrades = 0;
  if (sampleListing && sampleListing.sellerRep) {
    const match = sampleListing.sellerRep.match(/\((\d+)\s+trades\)/);
    if (match) {
      baseTrades = parseInt(match[1]);
    }
  }
  if (baseTrades === 0) {
    baseTrades = (charSum % 65) + 14; // ranges between 14 and 78 trades
  }

  // Count actually completed escrow transactions for this seller
  const liveEscrowCount = transactions.filter(
    t => t.sellerName?.toLowerCase() === sellerName?.toLowerCase() && t.state === "Released"
  ).length;

  const totalSuccessfulTransactions = baseTrades + liveEscrowCount;

  // 3. Tailor bio based on keywords in seller's name
  let sellerBio = "Verified Malisafi classifieds trader. Dedicated to safe transactions, premium quality items, and lightning-fast escrow handovers.";
  const nameLower = (sellerName || "").toLowerCase();
  if (nameLower.includes("motors") || nameLower.includes("auto") || nameLower.includes("car") || nameLower.includes("boda")) {
    sellerBio = "Authorized automotive dealer on Malisafi. Delivering verified logbooks, secure escrow transactions, and certified vehicle inspections across all Kenyan counties.";
  } else if (nameLower.includes("estates") || nameLower.includes("home") || nameLower.includes("plaza") || nameLower.includes("furniture") || nameLower.includes("living") || nameLower.includes("carpentry") || nameLower.includes("woodworks")) {
    sellerBio = "Bespoke home lifestyle, property, and woodwork specialist. Complying strictly with Malisafi Escrow Protection for high-end furnishing and secure land title deeds.";
  } else if (nameLower.includes("laptops") || nameLower.includes("gadgets") || nameLower.includes("smart") || nameLower.includes("tech") || nameLower.includes("electronics") || nameLower.includes("sound")) {
    sellerBio = "Direct technology importer and authorized retailer on Malisafi. Quality laptops, high-performance electronics, and premium mobile devices backed by escrow security.";
  }

  // 4. Find all active listings for this seller
  const activeSellerListings = listings.filter(
    l => l.sellerName?.toLowerCase() === sellerName?.toLowerCase() && l.status === "active"
  );

  const cardClass = isDarkMode 
    ? "bg-slate-950 border-slate-800 text-slate-100" 
    : "bg-white border-slate-250 text-slate-800 shadow-sm";

  const modalBgClass = isDarkMode 
    ? "bg-slate-900 text-slate-100 border-slate-800" 
    : "bg-slate-50 text-slate-800 border-slate-200 shadow-xl";

  const textMutedClass = isDarkMode ? "text-slate-400" : "text-slate-500";
  const pillBgClass = isDarkMode ? "bg-slate-950/60 border-slate-800/80 text-slate-300" : "bg-white border-slate-200 text-slate-700 shadow-xs";

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto flex items-center justify-center p-4 sm:p-6 font-sans">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/85 backdrop-blur-md" 
        onClick={onClose} 
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={`relative rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh] border ${modalBgClass}`}
      >
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-900 bg-slate-100/50 dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-orange-500" />
            <div>
              <h3 className="font-extrabold text-xs uppercase tracking-wider">Malisafi Trader Directory</h3>
              <p className="text-[8px] text-slate-500 font-mono uppercase">Verified Merchant Profile</p>
            </div>
          </div>
          <button 
            id="close-seller-profile"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 transition bg-slate-900/10 hover:bg-slate-900/20 dark:bg-slate-950/40 dark:hover:bg-slate-950/80"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Scroll Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* Main Seller Bio / Hero Area */}
          <div className={`p-4 rounded-xl border flex flex-col md:flex-row gap-4 items-start md:items-center justify-between bg-gradient-to-br ${isDarkMode ? 'from-slate-950 to-slate-900/40 border-slate-800' : 'from-white to-slate-50 border-slate-200'}`}>
            <div className="flex items-center gap-4">
              {/* Large Avatar */}
              <div className="w-16 h-16 rounded-2xl bg-orange-500 hover:bg-orange-600 transition flex items-center justify-center font-black text-slate-950 text-2xl shadow-md shrink-0 relative">
                {sellerName.charAt(0).toUpperCase()}
                <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 border border-white dark:border-slate-950">
                  <ShieldCheck className="w-3.5 h-3.5 fill-emerald-500 text-white" />
                </span>
              </div>
              
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-sm font-black tracking-tight leading-none text-slate-900 dark:text-white uppercase">{sellerName}</h2>
                </div>
                
                {/* Level Tag & Ratings */}
                <div className="flex items-center gap-2 flex-wrap pt-0.5">
                  <span className="text-[8px] font-mono font-black text-orange-500 uppercase tracking-widest bg-orange-500/5 px-2 py-0.5 rounded border border-orange-500/15">
                    {sampleListing?.sellerLevel || "Verified Trader"}
                  </span>
                  
                  <div className="flex items-center text-amber-500 gap-0.5">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                      {sampleListing?.sellerStars || "4.8"}
                    </span>
                  </div>
                </div>

                <p className={`text-[11px] leading-relaxed max-w-md ${textMutedClass}`}>
                  {sellerBio}
                </p>
              </div>
            </div>

            {/* Dynamic Trust Score Ring/Gauge */}
            {sampleListing && (
              <div className="flex flex-col items-center justify-center self-center bg-orange-500/5 border border-orange-500/10 p-3 rounded-2xl shrink-0 text-center w-full md:w-max">
                <div className="text-[16px] font-black text-orange-500 font-mono tracking-tight leading-none">
                  {calculateTrustScore(sampleListing, currentUser, kycStatus)}%
                </div>
                <div className="text-[7px] font-black uppercase text-slate-500 dark:text-slate-400 tracking-widest mt-1">
                  Algorithmic Trust
                </div>
              </div>
            )}
          </div>

          {/* Seller Statistics Blocks */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Stat 1: Join Date */}
            <div className={`p-3.5 rounded-xl border flex items-center gap-3 bg-slate-50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-850`}>
              <Calendar className="w-5 h-5 text-orange-500 shrink-0" />
              <div>
                <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider block">Joined Platform</span>
                <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{formattedJoinDate}</span>
              </div>
            </div>

            {/* Stat 2: Successful Escrow Transactions */}
            <div className={`p-3.5 rounded-xl border flex items-center gap-3 bg-slate-50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-850`}>
              <TrendingUp className="w-5 h-5 text-emerald-500 shrink-0" />
              <div>
                <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider block">Escrow Trades Completed</span>
                <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{totalSuccessfulTransactions} Successful</span>
              </div>
            </div>

            {/* Stat 3: Total Active Listings */}
            <div className={`p-3.5 rounded-xl border flex items-center gap-3 bg-slate-50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-850`}>
              <ShoppingBag className="w-5 h-5 text-orange-500 shrink-0" />
              <div>
                <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider block">Currently Selling</span>
                <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{activeSellerListings.length} Active Classifieds</span>
              </div>
            </div>
          </div>

          {/* Verification Badge Bar */}
          <div className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-850`}>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span className="font-extrabold text-[10px] uppercase text-slate-700 dark:text-slate-300">Security Credentials Verified</span>
            </div>
            
            <div className="flex gap-2">
              <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/15 text-[8px] font-mono font-black px-2.5 py-1 rounded uppercase tracking-wider">
                ID Approved ✓
              </span>
              <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/15 text-[8px] font-mono font-black px-2.5 py-1 rounded uppercase tracking-wider">
                Escrow Enrolled ✓
              </span>
              {totalSuccessfulTransactions >= 40 && (
                <span className="bg-orange-500/10 text-orange-500 border border-orange-500/15 text-[8px] font-mono font-black px-2.5 py-1 rounded uppercase tracking-wider">
                  Top Trader ★
                </span>
              )}
            </div>
          </div>

          {/* Active Listings Section */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-2">
              <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-orange-500" />
                <span>Active Listings by this Trader ({activeSellerListings.length})</span>
              </h4>
              <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">Click any listing to view details</p>
            </div>

            {activeSellerListings.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <p className={`text-xs italic ${textMutedClass}`}>
                  This user currently has no other active listings.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {activeSellerListings.map((l) => (
                  <div
                    key={l.id}
                    id={`seller-listing-${l.id}`}
                    onClick={() => {
                      onSelectListing(l);
                      onClose();
                    }}
                    className={`border rounded-xl overflow-hidden p-3 cursor-pointer transition flex flex-col justify-between hover:border-orange-500/40 relative group ${cardClass}`}
                  >
                    {/* Favorite Bookmark Button */}
                    <button
                      id={`fav-btn-profile-${l.id}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(l.id);
                      }}
                      className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-orange-500 transition cursor-pointer"
                      title="Bookmark item"
                    >
                      <Heart className={`w-3 h-3 ${favoritesList.some(fav => fav.id === l.id) ? "fill-orange-500 text-orange-500" : ""}`} />
                    </button>

                    <div className="flex gap-3">
                      {/* Left Thumbnail */}
                      <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-900 shrink-0 relative">
                        <img 
                          src={l.imageUrl} 
                          alt={l.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-350" 
                          referrerPolicy="no-referrer" 
                        />
                      </div>

                      {/* Right Text Fields */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[7px] font-black text-orange-500 bg-orange-500/5 px-1.5 py-0.5 rounded border border-orange-500/10 uppercase tracking-wide truncate max-w-[90px]">
                              {l.category}
                            </span>
                            <div className="flex items-center text-amber-500 gap-0.5 shrink-0">
                              <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                              <span className="text-[8px] font-bold">{l.sellerStars || "4.8"}</span>
                            </div>
                          </div>
                          
                          <h4 className="font-extrabold text-[11px] text-slate-900 dark:text-slate-100 line-clamp-1 group-hover:text-orange-500 transition-colors duration-200">
                            {l.title}
                          </h4>
                        </div>

                        <div className="flex items-end justify-between gap-1.5">
                          <span className="text-[11px] font-black text-orange-500 font-mono">
                            KSh {l.price.toLocaleString()}
                          </span>
                          <span className="text-orange-500 font-bold uppercase text-[8px] flex items-center shrink-0 group-hover:translate-x-0.5 transition-transform duration-250">
                            <span>Details</span>
                            <ChevronRight className="w-2.5 h-2.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100/50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-900 px-5 py-3 flex justify-end">
          <button
            id="close-profile-footer"
            onClick={onClose}
            className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-950 dark:hover:bg-slate-900 text-slate-300 hover:text-white font-extrabold text-[10px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-850 transition"
          >
            Close Directory
          </button>
        </div>
      </motion.div>
    </div>
  );
}
