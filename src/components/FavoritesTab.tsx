import React from "react";
import { Heart, Compass, Trash2, ArrowRight } from "lucide-react";
import { Listing } from "../types";

interface FavoritesTabProps {
  favoritesList: Listing[];
  handleToggleFavorite: (id: string) => void;
  setSelectedListing: (listing: Listing) => void;
  setActiveTab: (tab: "home" | "messages" | "sell" | "favorites" | "profile") => void;
  getTrustScore?: (l: Listing) => number;
}

export default function FavoritesTab({
  favoritesList,
  handleToggleFavorite,
  setSelectedListing,
  setActiveTab,
  getTrustScore
}: FavoritesTabProps) {
  
  const handleInspectOnMap = (item: Listing) => {
    setSelectedListing(item);
    setActiveTab("home");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* Banner */}
      <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-100 flex items-center gap-2">
            <Heart className="w-5 h-5 text-orange-500 fill-orange-500/20" />
            Your Saved Bookmarks ({favoritesList.length})
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Browse and coordinate verified items in Kenya that you've pinned for escrow trades.
          </p>
        </div>
      </div>

      {favoritesList.length === 0 ? (
        <div className="bg-slate-950 border border-slate-800 p-12 rounded-2xl text-center space-y-4">
          <Heart className="w-12 h-12 text-slate-800 mx-auto" />
          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-300 text-sm">No Saved Favorites Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Browse listings on our custom Kenya map center and tap the heart icon in the corner of listings to bookmark them here.
            </p>
          </div>
          <button
            onClick={() => setActiveTab("home")}
            className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-xs px-4 py-2 rounded-xl transition inline-flex items-center gap-1.5"
          >
            <Compass className="w-4 h-4" />
            <span>Explore Kenya Market Map</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {favoritesList.map((item) => (
            <div 
              key={item.id}
              className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex gap-4 hover:border-orange-500/40 transition relative group"
            >
              {/* Delete from favorites */}
              <button
                onClick={() => handleToggleFavorite(item.id)}
                className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-red-400 transition border border-slate-800"
                title="Remove from favorites"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-900 shrink-0">
                <img 
                  src={item.imageUrl} 
                  alt={item.title} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="flex-1 flex flex-col justify-between pr-8">
                <div>
                  <span className="text-[9px] font-mono font-black text-orange-500 bg-orange-500/5 border border-orange-500/10 px-2 py-0.5 rounded uppercase">
                    {item.category}
                  </span>
                  <h3 className="font-bold text-xs text-slate-200 mt-1.5 line-clamp-1">{item.title}</h3>
                  <p className="text-xs font-black text-slate-200 mt-0.5">KSh {item.price.toLocaleString()}</p>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-slate-900 mt-2">
                  <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                    <span className="text-[9px] text-slate-500 font-bold truncate max-w-[120px]">By {item.sellerName}</span>
                    {getTrustScore && (
                      <span className="text-[8px] font-mono font-black text-orange-500/90 tracking-wider">
                        ★ {getTrustScore(item)}% Trust
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleInspectOnMap(item)}
                    className="text-orange-500 hover:text-orange-400 text-[10px] font-bold flex items-center gap-1 transition shrink-0"
                  >
                    <span>View on Map</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
