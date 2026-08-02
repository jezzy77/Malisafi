import React, { useState } from "react";
import { 
  X, 
  Car, 
  Home, 
  Smartphone, 
  Laptop, 
  Sofa, 
  Shirt, 
  Wrench, 
  Briefcase, 
  Factory, 
  Bike, 
  Baby, 
  Dog, 
  Gift,
  ChevronDown,
  ChevronUp,
  Heart,
  Leaf,
  Hammer,
  BookOpen
} from "lucide-react";

interface CategoryMenuProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategory: string;
  onSelectCategory: (category: string, subcategory?: string) => void;
}

export const CATEGORIES = [
  { 
    name: "Vehicles", 
    icon: Car, 
    sub: [
      "Cars", 
      "Motorcycles & Scooters", 
      "Vehicle Parts & Accessories", 
      "Buses & Microbuses", 
      "Trucks & Trailers", 
      "Watercraft & Boats",
      "Heavy Equipment"
    ] 
  },
  { 
    name: "Property", 
    icon: Home, 
    sub: [
      "Houses & Apartments for Rent", 
      "Houses & Apartments for Sale", 
      "Land & Plots", 
      "Commercial Property", 
      "Short Lease Properties"
    ] 
  },
  { 
    name: "Phones & Tablets", 
    icon: Smartphone, 
    sub: [
      "Mobile Phones", 
      "Accessories", 
      "Tablets", 
      "Smart Watches & Trackers"
    ] 
  },
  { 
    name: "Electronics", 
    icon: Laptop, 
    sub: [
      "TV & Video Equipment", 
      "Laptops & Computers", 
      "Audio & Music Equipment", 
      "Photo & Video Cameras", 
      "Headphones", 
      "Video Game Consoles", 
      "Security & Surveillance", 
      "Accessories & Supplies for Electronics",
      "Networking Products", 
      "Printers & Scanners",
      "Software"
    ] 
  },
  { 
    name: "Home, Furniture & Appliances", 
    icon: Sofa, 
    sub: [
      "Furniture", 
      "Household Appliances", 
      "Home Decor", 
      "Kitchen & Dining", 
      "Household Materials", 
      "Garden & Outdoor"
    ] 
  },
  { 
    name: "Health & Beauty", 
    icon: Heart, 
    sub: [
      "Makeup & Cosmetics", 
      "Hair Beauty", 
      "Skin Care", 
      "Vitamins & Supplements", 
      "Fragrances", 
      "Tools & Accessories",
      "Sexual Wellness",
      "Bath & Body"
    ] 
  },
  { 
    name: "Fashion", 
    icon: Shirt, 
    sub: [
      "Clothing", 
      "Shoes", 
      "Bags", 
      "Watches", 
      "Jewelry & Accessories",
      "Underwear & Sleepwear",
      "Wedding Wear & Accessories"
    ] 
  },
  { 
    name: "Sports, Arts & Outdoors", 
    icon: Bike, 
    sub: [
      "Sports Equipment", 
      "Hobbies, Art & Sport", 
      "Bicycles", 
      "Camping Gear", 
      "Gym & Fitness Equipment", 
      "Travel Luggage", 
      "Musical Instruments"
    ] 
  },
  { 
    name: "Services", 
    icon: Wrench, 
    sub: [
      "IT & Computer Services", 
      "Automotive Services", 
      "Cleaning Services", 
      "Building & Trade Services", 
      "Legal & Financial Services", 
      "Classes & Training",
      "Travel & Tourism",
      "Recruitment Services"
    ] 
  },
  { 
    name: "Jobs", 
    icon: Briefcase, 
    sub: [
      "CVs", 
      "Job Vacancies"
    ] 
  },
  { 
    name: "Business & Industrial", 
    icon: Factory, 
    sub: [
      "Equipment & Tools", 
      "Commercial Printing", 
      "Industrial Materials", 
      "Restaurant & Catering Supplies", 
      "Medical Equipment"
    ] 
  },
  { 
    name: "Animals & Pets", 
    icon: Dog, 
    sub: [
      "Dogs & Puppies", 
      "Cats & Kittens", 
      "Birds & Fish", 
      "Pet Food & Accessories", 
      "Livestock"
    ] 
  },
  { 
    name: "Kids & Babies", 
    icon: Baby, 
    sub: [
      "Toys & Games", 
      "Baby Clothing & Shoes", 
      "Baby Strollers & Carriages", 
      "Maternity & Nursing Items",
      "Kids' Furniture",
      "Baby Care"
    ] 
  },
  { 
    name: "Agriculture & Food", 
    icon: Leaf, 
    sub: [
      "Farm Machinery & Equipment", 
      "Food & Drinks", 
      "Seeds & Plants", 
      "Feed & Supplements"
    ] 
  },
  { 
    name: "Free Stuff", 
    icon: Gift, 
    sub: [
      "Gently Used Clothes", 
      "Old Textbooks", 
      "Leftover Paint", 
      "Household Scratchpads"
    ] 
  },
  {
    name: "Construction & Building Materials",
    icon: Hammer,
    sub: [
      "Cement & Concrete",
      "Timber & Wood",
      "Bricks & Blocks",
      "Roofing Materials",
      "Electrical Cables & Fittings",
      "Plumbing Pipes & Fixtures",
      "Tools & Hardware"
    ]
  },
  {
    name: "Education, Books & Learning",
    icon: BookOpen,
    sub: [
      "Primary & Secondary Textbooks",
      "University & College Books",
      "Revision Guides & Exam Papers",
      "Novels & Fiction",
      "Stationery & Notebooks",
      "Professional Training Courses"
    ]
  },
  {
    name: "Commercial Supplies & Machinery",
    icon: Factory,
    sub: [
      "Manufacturing Machinery",
      "Office Stationery & Supplies",
      "Shop Fittings & Displays",
      "Catering & Restaurant Equipment",
      "Solar & Power Generators",
      "Medical Supplies"
    ]
  }
];

export default function CategoryMenu({
  isOpen,
  onClose,
  selectedCategory,
  onSelectCategory
}: CategoryMenuProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleCategory = (name: string) => {
    if (expandedCategory === name) {
      setExpandedCategory(null);
    } else {
      setExpandedCategory(name);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />

      {/* Drawer Container */}
      <div className="absolute inset-y-0 left-0 w-80 max-w-full bg-slate-950 border-r border-slate-850 shadow-2xl flex flex-col justify-between">
        
        {/* Header */}
        <div className="bg-slate-900 border-b border-slate-850 px-5 py-4.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center font-black text-slate-950 text-sm">
              M
            </div>
            <span className="font-extrabold text-xs tracking-wider text-slate-100 uppercase">Browse Categories</span>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-850 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Categories List */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
          
          {/* Default 'All Categories' Button */}
          <button
            onClick={() => {
              onSelectCategory("All");
              onClose();
            }}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-black transition flex items-center justify-between ${
              selectedCategory === "All" 
                ? "bg-orange-500 text-slate-950 shadow-md" 
                : "bg-slate-900 hover:bg-slate-850 text-slate-300"
            }`}
          >
            <span>All Kenya Categories</span>
            <span className="text-[10px] bg-slate-950/20 px-2 py-0.5 rounded font-mono">13</span>
          </button>

          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.name;
            const isExpanded = expandedCategory === cat.name;

            return (
              <div key={cat.name} className="space-y-1.5">
                <div
                  className={`w-full rounded-xl p-0.5 transition flex items-center justify-between ${
                    isSelected ? "bg-orange-500/10 border border-orange-500/30" : ""
                  }`}
                >
                  <button
                    onClick={() => {
                      toggleCategory(cat.name);
                      onSelectCategory(cat.name);
                    }}
                    className={`flex-1 text-left px-3 py-2.5 rounded-lg text-xs font-black transition flex items-center gap-2.5 ${
                      isSelected ? "text-orange-400" : "text-slate-300 hover:text-slate-100"
                    }`}
                  >
                    <Icon className={`w-4.5 h-4.5 ${isSelected ? "text-orange-500" : "text-slate-400"}`} />
                    <span>{cat.name}</span>
                  </button>

                  <button
                    onClick={() => toggleCategory(cat.name)}
                    className="p-2 text-slate-500 hover:text-slate-300 transition shrink-0"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                {isExpanded && (
                  <div className="pl-9 pr-2 py-1 space-y-1 bg-slate-900/40 rounded-xl border border-slate-850/40">
                    <button
                      onClick={() => {
                        onSelectCategory(cat.name);
                        onClose();
                      }}
                      className="w-full text-left py-1.5 text-[11px] font-black text-orange-400 hover:text-orange-300 transition uppercase tracking-wider"
                    >
                      ✦ View All in {cat.name}
                    </button>
                    {cat.sub.map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          onSelectCategory(cat.name, s);
                          onClose();
                        }}
                        className="w-full text-left py-1.5 text-[11px] text-slate-400 hover:text-slate-200 transition"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="bg-slate-900 border-t border-slate-850 p-4 text-center">
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Malisafi Kenya Group Ltd</p>
        </div>

      </div>
    </div>
  );
}
