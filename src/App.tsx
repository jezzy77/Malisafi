import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { 
  Plus, 
  Heart, 
  User, 
  Settings, 
  LayoutGrid,
  List,
  LogOut, 
  RefreshCw, 
  Bot, 
  Search, 
  Compass, 
  MessageSquare, 
  Smartphone, 
  Phone,
  Coins, 
  Filter,
  SlidersHorizontal, 
  ChevronRight, 
  ChevronLeft, 
  ArrowRight, 
  MapPin, 
  Activity,
  ShieldCheck,
  Sparkles,
  Award,
  Menu,
  Sun,
  Moon,
  Star,
  MessageCircle,
  X,
  Map,
  Download,
  Home as HomeIcon,
  Sofa,
  Share2,
  QrCode,
  Copy,
  ExternalLink,
  Camera,
  Trash2,
  ShieldAlert
} from "lucide-react";
import { Listing, EscrowTransaction, ChatMessage, Review } from "./types";
import { 
  SOL_CODE, 
  FLUTTER_MAP_CODE, 
  FLUTTER_PAYMENT_CODE, 
  NODE_LISTING_CODE, 
  NODE_ESCROW_CODE 
} from "./codeData";

// Modular Sub-Components
import LandingPage from "./components/LandingPage";
import CategoryMenu, { CATEGORIES } from "./components/CategoryMenu";
import InboxModal from "./components/InboxModal";
import SettingsDrawer from "./components/SettingsDrawer";
import EscrowModal from "./components/EscrowModal";
import FavoritesTab from "./components/FavoritesTab";
import ProfileTab from "./components/ProfileTab";
import LeafletMap from "./components/LeafletMap";
import SellerProfileModal from "./components/SellerProfileModal";

// Helper function to calculate seller trust score out of 100 based on reviews, rating, and KYC verification
export function calculateTrustScore(
  l: Listing,
  currentUser: any,
  kycStatus: string
): number {
  // 1. Average Rating contribution (out of 5 stars): Up to 40 points
  const stars = l.sellerStars || 4.5;
  const ratingPoints = Math.round((stars / 5) * 40);

  // 2. Reviews contribution: Up to 30 points
  // Baseline reviews if empty: fallback to a consistent value based on ID or name
  const reviewsCount = l.reviews ? l.reviews.length : (Math.abs(l.id.charCodeAt(0) % 4) + 1);
  const reviewPoints = Math.min(reviewsCount * 7.5, 30);

  // 3. KYC Verified contribution: Up to 30 points
  const isCurrentUser = currentUser && (
    l.sellerName === "You" || 
    l.sellerName?.toLowerCase() === currentUser.fullName?.split(" ")[0]?.toLowerCase()
  );

  let isKycVerified = false;
  if (isCurrentUser) {
    isKycVerified = currentUser?.verified || kycStatus === "VERIFIED";
  } else {
    isKycVerified = !!(
      l.highValueKycVerified ||
      l.sellerLevel?.toLowerCase().includes("verified") ||
      l.sellerLevel?.toLowerCase().includes("arbitrated") ||
      l.sellerLevel?.toLowerCase().includes("merchant")
    );
  }

  const kycPoints = isKycVerified ? 30 : 10;

  return Math.round(Math.min(Math.max(ratingPoints + reviewPoints + kycPoints, 35), 100));
}

export default function App() {
  // Intro Landing state
  const [showLanding, setShowLanding] = useState(true);

  // App Theme state
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Category Drawer Sidebar toggle
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);

  // Filter expansion state
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(false);

  // Header auto-hide states on scroll
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollY = React.useRef(0);

  // Inbox Dialog toggle
  const [isInboxOpen, setIsInboxOpen] = useState(false);

  // Product Detailed Overlay state
  const [viewingListing, setViewingListing] = useState<Listing | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // Seller Profile Modal states
  const [isSellerProfileOpen, setIsSellerProfileOpen] = useState(false);
  const [selectedSellerName, setSelectedSellerName] = useState("");

  // New review form states inside detail overlay
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isReviewSubmitting, setIsReviewSubmitting] = useState(false);

  // App Navigation
  const [activeTab, setActiveTab] = useState<"home" | "explore" | "msp" | "sell" | "favorites" | "profile">("home");

  // JWT Authentication & Profile State
  const [token, setToken] = useState<string | null>(localStorage.getItem("malisafi_token"));
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authFullName, setAuthFullName] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authBio, setAuthBio] = useState("");
  const [authWallet, setAuthWallet] = useState("");
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Profile Edit fields
  const [editFullName, setEditFullName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editWallet, setEditWallet] = useState("");
  const [editWhatsapp, setEditWhatsapp] = useState("");
  const [editTiktok, setEditTiktok] = useState("");
  const [editFacebook, setEditFacebook] = useState("");
  const [editInstagram, setEditInstagram] = useState("");
  const [editTwitter, setEditTwitter] = useState("");

  // Favorites List
  const [favoritesList, setFavoritesList] = useState<Listing[]>([]);

  // AI Smart Search State
  const [aiSearchQuery, setAiSearchQuery] = useState("");
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [aiSearchAnalysis, setAiSearchAnalysis] = useState<any>(null);

  // AI Support Chatbot state
  const [chatbotMessages, setChatbotMessages] = useState<any[]>([
    {
      id: "bot_start",
      sender: "Malisafi AI Arbitrator",
      content: "Sasa! I am the Malisafi AI Escrow Arbitrator & Platform Concierge. Ask me anything about connecting your Web3 wallet, setting up M-Pesa STK lockups, publishing geo-ads, or verifying your National ID compliance!",
      timestamp: new Date()
    }
  ]);
  const [chatbotInput, setChatbotInput] = useState("");
  const [isChatbotLoading, setIsChatbotLoading] = useState(false);

  // Settings Panel Side Drawer toggle
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Device Sensing, View Modes & Settings States
  const [productViewMode, setProductViewMode] = useState<"grid" | "list">("grid");
  const [gridPage, setGridPage] = useState<number>(1);
  const [isMobileDevice, setIsMobileDevice] = useState<boolean>(false);
  const [forcedDeviceMode, setForcedDeviceMode] = useState<"auto" | "mobile" | "desktop">("auto");
  const [deviceDiagnostics, setDeviceDiagnostics] = useState<any>({
    width: typeof window !== "undefined" ? window.innerWidth : 1200,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "Unknown",
    touchSupported: typeof window !== "undefined" ? ("ontouchstart" in window || navigator.maxTouchPoints > 0) : false,
    language: typeof navigator !== "undefined" ? navigator.language : "en-US",
    platform: typeof navigator !== "undefined" ? navigator.platform : "Unknown"
  });

  // Sharing listing state
  const [isSharing, setIsSharing] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [phoneCopied, setPhoneCopied] = useState(false);

  // State managers
  const [listings, setListings] = useState<Listing[]>([]);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);

  const isSearchActive = aiSearchQuery.trim().length > 0;
  const mapGridListings = isSearchActive 
    ? filteredListings.filter(l => {
        const q = aiSearchQuery.toLowerCase();
        return (l.title?.toLowerCase() || "").includes(q) || 
               (l.description?.toLowerCase() || "").includes(q) || 
               (l.category?.toLowerCase() || "").includes(q) ||
               (l.locationName?.toLowerCase() || "").includes(q);
      }) 
    : [];

  const gridItemsPerPage = 8;
  const totalGridPages = Math.ceil(filteredListings.length / gridItemsPerPage) || 1;
  const displayedListings = productViewMode === "grid"
    ? filteredListings.slice((gridPage - 1) * gridItemsPerPage, gridPage * gridItemsPerPage)
    : filteredListings;
  const [transactions, setTransactions] = useState<EscrowTransaction[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  
  // Filtering & Geolocation State
  const [searchRadius, setSearchRadius] = useState<number>(600);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  
  // Jiji-style Category Specifications Filters
  const [categoryFilters, setCategoryFilters] = useState<{
    brand: string;
    ram: string;
    storage: string;
    processor: string;
    condition: string;
    transmission: string;
    year: string;
    fuelType: string;
    type: string;
    material: string;
    gender: string;
  }>({
    brand: "All",
    ram: "All",
    storage: "All",
    processor: "All",
    condition: "All",
    transmission: "All",
    year: "All",
    fuelType: "All",
    type: "All",
    material: "All",
    gender: "All"
  });

  const resetCategoryFilters = () => {
    setCategoryFilters({
      brand: "All",
      ram: "All",
      storage: "All",
      processor: "All",
      condition: "All",
      transmission: "All",
      year: "All",
      fuelType: "All",
      type: "All",
      material: "All",
      gender: "All"
    });
  };

  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(50000000);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number }>({ lat: -1.2921, lng: 36.8219 }); // Nairobi CBD
  const [mapCursorLoc, setMapCursorLoc] = useState<{ lat: number; lng: number }>({ lat: -1.2921, lng: 36.8219 });
  
  const [activeCounty, setActiveCounty] = useState<string>("Nairobi");
  const [isSensingLocation, setIsSensingLocation] = useState(false);

  const countyCoordinates: Record<string, { lat: number; lng: number }> = {
    "Nairobi": { lat: -1.2921, lng: 36.8219 },
    "Mombasa": { lat: -4.0435, lng: 39.6682 },
    "Kisumu": { lat: -0.0917, lng: 34.7680 },
    "Nakuru": { lat: -0.3031, lng: 36.0800 },
    "Uasin Gishu": { lat: 0.5143, lng: 35.2698 },
    "Kiambu": { lat: -1.0396, lng: 37.0900 },
    "Machakos": { lat: -1.5177, lng: 37.2634 },
    "Kajiado": { lat: -1.8478, lng: 36.7937 },
    "Meru": { lat: 0.0515, lng: 37.6456 },
    "Nyeri": { lat: -0.4201, lng: 36.9476 },
    "Kilifi": { lat: -3.6307, lng: 39.8499 },
    "Kwale": { lat: -4.1741, lng: 39.4606 }
  };

  const handleCountyChange = (countyName: string) => {
    setActiveCounty(countyName);
    const coords = countyCoordinates[countyName];
    if (coords) {
      setUserLocation(coords);
      showToast(`Malisafi GPS Center relocated to: ${countyName} County (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`);
    }
  };

  const triggerGeolocationSensing = () => {
    setIsSensingLocation(true);
    showToast("Pinging satellites... Reading device cell-tower & GPS coordinates...");
    
    setTimeout(() => {
      const coords = countyCoordinates[activeCounty] || countyCoordinates["Nairobi"];
      const randomizedLat = coords.lat + (Math.random() - 0.5) * 0.05;
      const randomizedLng = coords.lng + (Math.random() - 0.5) * 0.05;
      
      setUserLocation({ lat: randomizedLat, lng: randomizedLng });
      setIsSensingLocation(false);
      showToast(`Malisafi GPS Sensed! Locked onto: ${activeCounty} County (${randomizedLat.toFixed(4)}, ${randomizedLng.toFixed(4)})`);
    }, 1500);
  };

  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  // Listing creation form state
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState("Electronics");
  const [formSubcategory, setFormSubcategory] = useState("");
  const [formCondition, setFormCondition] = useState("Used");
  const [formPrice, setFormPrice] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formLat, setFormLat] = useState("-1.2921");
  const [formLng, setFormLng] = useState("36.8219");
  const [formImgUrl, setFormImgUrl] = useState("");
  const [formImgUrls, setFormImgUrls] = useState<string[]>([]);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiTidbit, setAiTidbit] = useState("");

  // Escrow simulation states
  const [escrowTargetItem, setEscrowTargetItem] = useState<Listing | null>(null);
  const [isEscrowModalOpen, setIsEscrowModalOpen] = useState(false);
  
  // M-Pesa Escrow Workflow
  const [mpesaPhone, setMpesaPhone] = useState("0712345678");
  const [isMpesaPushing, setIsMpesaPushing] = useState(false);
  const [isMpesaPhoneUnlocked, setIsMpesaPhoneUnlocked] = useState(false);
  const [mpesaPin, setMpesaPin] = useState("");
  const [mpesaStatus, setMpesaStatus] = useState<"IDLE" | "PENDING_PIN" | "LOCKED" | "COMPLETED">("IDLE");

  // Crypto / Polygon Escrow Workflow
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [cryptoStatus, setCryptoStatus] = useState<"IDLE" | "CONNECT_PROMPT" | "CONNECTED" | "SIGNING" | "LOCKED" | "RELEASED">("IDLE");
  const [contractEventLog, setContractEventLog] = useState<string[]>([]);
  const [cryptoTxHash, setCryptoTxHash] = useState("");

  // Chat Interface state
  const [activeChatSeller, setActiveChatSeller] = useState<string>("Brian_Verified_KE");
  const [chatInput, setChatInput] = useState("");

  // Code copy helper
  const [copiedTab, setCopiedTab] = useState<string | null>(null);
  const [activeCodeTab, setActiveCodeTab] = useState<"sol" | "flutter_map" | "flutter_pay" | "node_list" | "node_escrow">("sol");

  // KYC Scan States
  const [kycStatus, setKycStatus] = useState<"UNVERIFIED" | "SCANNING" | "VERIFIED">("UNVERIFIED");
  const [kycResult, setKycResult] = useState<any>(null);

  // UI Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Kenyan major hubs for the custom SVG interactive Map
  const neighborhoods = [
    { name: "Eldoret", cx: 120, cy: 70, lat: 0.5143, lng: 35.2698, desc: "North Rift Agricultural & Athletics Hub" },
    { name: "Kisumu", cx: 80, cy: 120, lat: -0.0917, lng: 34.7680, desc: "Lakeside Port City" },
    { name: "Nakuru", cx: 180, cy: 140, lat: -0.3031, lng: 36.0800, desc: "Rift Valley Commercial Hub" },
    { name: "Naivasha", cx: 200, cy: 170, lat: -0.7172, lng: 36.4310, desc: "Leisure Lakeside Resort Town" },
    { name: "Nairobi", cx: 230, cy: 200, lat: -1.2921, lng: 36.8219, desc: "Capital City Anchor" },
    { name: "Thika", cx: 250, cy: 185, lat: -1.0396, lng: 37.0900, desc: "Industrial & Agricultural Hub" },
    { name: "Mombasa", cx: 430, cy: 370, lat: -4.0435, lng: 39.6682, desc: "Coastal Port City" }
  ];

  // Load and sync databases from Backend
  useEffect(() => {
    fetchListings();
    fetchTransactions();
    fetchChats();
  }, []);

  // Dynamic device sensing and browser settings tracking
  useEffect(() => {
    const handleResizeAndSensing = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const touchSupported = "ontouchstart" in window || navigator.maxTouchPoints > 0;
      const ua = navigator.userAgent;
      
      setDeviceDiagnostics({
        width,
        height,
        userAgent: ua,
        touchSupported,
        language: navigator.language || "en-US",
        platform: navigator.platform || "Unknown"
      });

      // Simple heuristic for mobile vs desktop: width < 768 is mobile, >= 768 is desktop
      const isSmallScreen = width < 768;
      
      if (forcedDeviceMode === "auto") {
        setIsMobileDevice(isSmallScreen);
      } else if (forcedDeviceMode === "mobile") {
        setIsMobileDevice(true);
      } else {
        setIsMobileDevice(false);
      }
    };

    handleResizeAndSensing();
    window.addEventListener("resize", handleResizeAndSensing);
    return () => window.removeEventListener("resize", handleResizeAndSensing);
  }, [forcedDeviceMode]);

  // Auth Profile Sync Effect
  useEffect(() => {
    if (token) {
      fetchUserProfile();
      fetchFavorites();
    } else {
      setCurrentUser(null);
      setFavoritesList([]);
    }
  }, [token]);

  // Automatically sync form coordinates with user location (sensed by device)
  useEffect(() => {
    if (userLocation) {
      setFormLat(userLocation.lat.toFixed(5));
      setFormLng(userLocation.lng.toFixed(5));
    }
  }, [userLocation]);

  // Reset sharing states when listing detail modal is closed
  useEffect(() => {
    setCurrentImageIndex(0);
    setIsLightboxOpen(false);
    if (!viewingListing) {
      setIsSharing(false);
      setLinkCopied(false);
    }
  }, [viewingListing]);

  // Save/remember authenticated user account locally
  useEffect(() => {
    if (currentUser && currentUser.email) {
      try {
        const saved = localStorage.getItem("malisafi_saved_accounts");
        let list = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(list)) list = [];
        const emailLower = currentUser.email.toLowerCase().trim();
        const idx = list.findIndex((a: any) => a.email?.toLowerCase() === emailLower);
        const acc = {
          email: emailLower,
          fullName: currentUser.fullName || emailLower.split("@")[0],
          avatarUrl: currentUser.avatarUrl || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80`
        };
        if (idx > -1) {
          list[idx] = acc;
        } else {
          list.push(acc);
        }
        localStorage.setItem("malisafi_saved_accounts", JSON.stringify(list));
      } catch (e) {
        console.error("Failed to remember account:", e);
      }
    }
  }, [currentUser]);

  // Handle header auto-hide on scroll
  const handleMainScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const currentScrollY = e.currentTarget.scrollTop;
    // Hide header if scrolling down, show if scrolling up (allow a small buffer of 50px)
    if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
      setIsHeaderVisible(false);
    } else {
      setIsHeaderVisible(true);
    }
    lastScrollY.current = currentScrollY;
  };

  const fetchUserProfile = async () => {
    try {
      const res = await fetch("/api/auth/profile", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        setEditFullName(data.user.fullName);
        setEditEmail(data.user.email || "");
        setEditPhone(data.user.phone || "");
        setEditBio(data.user.bio || "");
        setEditWallet(data.user.walletAddress || "");
        setEditWhatsapp(data.user.whatsapp || "");
        setEditTiktok(data.user.tiktok || "");
        setEditFacebook(data.user.facebook || "");
        setEditInstagram(data.user.instagram || "");
        setEditTwitter(data.user.twitter || "");
        
        if (data.user.verified) {
          setKycStatus("VERIFIED");
        }
      } else {
        handleLogout();
      }
    } catch (e) {
      console.error("Auth profile fetch failed:", e);
    }
  };

  const fetchFavorites = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/auth/favorites", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.favorites) {
        setFavoritesList(data.favorites);
      }
    } catch (e) {
      console.error("Failed to fetch favorites:", e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      showToast("Please enter email and password.");
      return;
    }
    setIsAuthLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("malisafi_token", data.token);
        setToken(data.token);
        setCurrentUser(data.user);
        showToast(data.message || "Welcome back to Malisafi!");
        setAuthPassword("");
        setActiveTab("home");
      } else {
        showToast(data.message || "Login failed.");
      }
    } catch (e) {
      showToast("Login error. Please try again.");
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword || !authFullName) {
      showToast("Email, Password and Full Name are required.");
      return;
    }
    setIsAuthLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: authEmail,
          password: authPassword,
          fullName: authFullName,
          phone: authPhone,
          bio: authBio,
          walletAddress: authWallet
        })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("malisafi_token", data.token);
        setToken(data.token);
        setCurrentUser(data.user);
        showToast(data.message || "Account Registered successfully!");
        setAuthPassword("");
        setActiveTab("home");
      } else {
        showToast(data.message || "Registration failed.");
      }
    } catch (e) {
      showToast("Registration error.");
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("malisafi_token");
    setToken(null);
    setCurrentUser(null);
    setFavoritesList([]);
    showToast("Session cleared successfully.");
  };

  const handleLogoClick = () => {
    setActiveTab("home");
    setSelectedCategory("All");
    setViewingListing(null);
    setAiSearchQuery("");
    resetCategoryFilters();
    setIsFiltersExpanded(false);
    setIsCategoryMenuOpen(false);
    if ((window as any).triggerMalisafiHaptic) {
      (window as any).triggerMalisafiHaptic("light");
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent, customFields?: any) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await fetch("/api/auth/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          fullName: editFullName,
          email: editEmail,
          phone: editPhone,
          bio: editBio,
          walletAddress: editWallet,
          whatsapp: editWhatsapp,
          tiktok: editTiktok,
          facebook: editFacebook,
          instagram: editInstagram,
          twitter: editTwitter,
          ...customFields
        })
      });
      const data = await res.json();
      if (data.success) {
        setCurrentUser(data.user);
        showToast("Profile Updated and Authenticated successfully!");
      } else {
        showToast(data.message || "Profile update failed.");
      }
    } catch (err) {
      showToast("Error updating profile.");
    }
  };

  const handleToggleFavorite = async (id: string) => {
    if (!token) {
      showToast("Please login or create an account to save favorites!");
      setActiveTab("profile");
      return;
    }
    try {
      const isFav = favoritesList.some(f => f.id === id);
      const endpoint = isFav ? "/api/auth/favorites/remove" : "/api/auth/favorites/add";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ listingId: id })
      });
      const data = await res.json();
      if (data.success) {
        fetchFavorites();
        showToast(isFav ? "Removed from Favorites" : "Added to Favorites!");
      }
    } catch (e) {
      showToast("Error updating favorites.");
    }
  };

  const handleAiSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiSearchQuery.trim()) return;
    setIsAiSearching(true);
    try {
      const res = await fetch("/api/gemini/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: aiSearchQuery })
      });
      const data = await res.json();
      if (data.success && data.analysis) {
        setAiSearchAnalysis(data.analysis);
        
        // Execute dynamic filtering parameters
        if (data.analysis.categoriesMatched && data.analysis.categoriesMatched.length > 0) {
          setSelectedCategory(data.analysis.categoriesMatched[0]);
        }
        if (data.analysis.budgetCeiling) {
          const budget = data.analysis.budgetCeiling;
          const matchedListings = listings.filter(l => l.price <= budget);
          setFilteredListings(matchedListings);
        }
        showToast(`AI analysis completed: filtered on intent ${data.analysis.intent}`);
      }
    } catch (e) {
      showToast("AI search service offline.");
    } finally {
      setIsAiSearching(false);
    }
  };

  const handleSendChatbotMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatbotInput.trim()) return;
    
    const userMsg = {
      id: `user_${Date.now()}`,
      sender: currentUser ? currentUser.fullName.split(" ")[0] : "Kiprono_User",
      content: chatbotInput,
      timestamp: new Date()
    };
    
    setChatbotMessages(prev => [...prev, userMsg]);
    const inputPayload = chatbotInput;
    setChatbotInput("");
    setIsChatbotLoading(true);

    try {
      const res = await fetch("/api/gemini/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: inputPayload })
      });
      const data = await res.json();
      if (data.success) {
        setChatbotMessages(prev => [...prev, {
          id: `bot_${Date.now()}`,
          sender: "Malisafi AI Arbitrator",
          content: data.reply,
          timestamp: new Date()
        }]);
      }
    } catch (err) {
      showToast("Chatbot offline.");
    } finally {
      setIsChatbotLoading(false);
    }
  };

  useEffect(() => {
    // Recalculate filtered items based on radius, category, and price range
    let filtered = listings.map(l => {
      const dist = getDistance(userLocation.lat, userLocation.lng, l.latitude, l.longitude);
      return { ...l, distanceKm: parseFloat(dist.toFixed(1)) };
    });

    filtered = filtered.filter(l => l.distanceKm! <= searchRadius);

    if (selectedCategory !== "All") {
      filtered = filtered.filter(l => l.category?.toLowerCase() === selectedCategory.toLowerCase());
      
      // Jiji sub-category specs filtering
      if (categoryFilters.brand !== "All") {
        filtered = filtered.filter(l => l.brand === categoryFilters.brand);
      }
      if (categoryFilters.ram !== "All") {
        filtered = filtered.filter(l => l.ram === categoryFilters.ram);
      }
      if (categoryFilters.storage !== "All") {
        filtered = filtered.filter(l => l.storage === categoryFilters.storage);
      }
      if (categoryFilters.processor !== "All") {
        filtered = filtered.filter(l => l.processor === categoryFilters.processor);
      }
      if (categoryFilters.condition !== "All") {
        filtered = filtered.filter(l => l.condition === categoryFilters.condition);
      }
      if (categoryFilters.transmission !== "All") {
        filtered = filtered.filter(l => l.transmission === categoryFilters.transmission);
      }
      if (categoryFilters.year !== "All") {
        filtered = filtered.filter(l => l.year?.toString() === categoryFilters.year);
      }
      if (categoryFilters.fuelType !== "All") {
        filtered = filtered.filter(l => l.fuelType === categoryFilters.fuelType);
      }
      if (categoryFilters.type !== "All") {
        filtered = filtered.filter(l => l.type === categoryFilters.type);
      }
      if (categoryFilters.material !== "All") {
        filtered = filtered.filter(l => l.material === categoryFilters.material);
      }
      if (categoryFilters.gender !== "All") {
        const targetGender = categoryFilters.gender.toLowerCase();
        filtered = filtered.filter(l => {
          if (!l.gender) return false;
          const lg = l.gender.toLowerCase();
          if (targetGender === "male" || targetGender === "men") {
            return lg === "male" || lg === "men" || lg === "boy" || lg === "gentleman";
          }
          if (targetGender === "female" || targetGender === "women") {
            return lg === "female" || lg === "women" || lg === "girl" || lg === "lady";
          }
          if (targetGender === "children" || targetGender === "kids") {
            return lg === "children" || lg === "kids" || lg === "child" || lg === "baby";
          }
          if (targetGender === "unisex") {
            return lg === "unisex" || lg === "neutral";
          }
          return lg === targetGender;
        });
      }
    }

    if (aiSearchQuery.trim()) {
      const q = aiSearchQuery.toLowerCase();
      filtered = filtered.filter(l => 
        (l.title?.toLowerCase() || "").includes(q) || 
        (l.description?.toLowerCase() || "").includes(q) || 
        (l.category?.toLowerCase() || "").includes(q) ||
        (l.brand && l.brand.toLowerCase().includes(q))
      );
    }

    const min = isNaN(minPrice) ? 0 : minPrice;
    const max = isNaN(maxPrice) ? Infinity : maxPrice;
    filtered = filtered.filter(l => l.price >= min && l.price <= max);

    setFilteredListings(filtered);
    setGridPage(1);
  }, [listings, searchRadius, selectedCategory, userLocation, minPrice, maxPrice, categoryFilters, aiSearchQuery]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchListings = async () => {
    try {
      const res = await fetch("/api/listings/all");
      const data = await res.json();
      if (data.success) {
        setListings(data.listings);
        if (data.listings.length > 0) {
          setEscrowTargetItem(data.listings[0]);
        }
        
        // Deep linking check for shared listings via QR codes/links
        const params = new URLSearchParams(window.location.search);
        const urlListingId = params.get("listing") || params.get("id");
        if (urlListingId) {
          const match = data.listings.find((l: any) => String(l.id) === urlListingId);
          if (match) {
            setViewingListing(match);
          }
        }
      }
    } catch (e) {
      console.error("Listing fetch error:", e);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await fetch("/api/escrow/transactions");
      const data = await res.json();
      if (data.success) {
        setTransactions(data.results || data.transactions || []);
      }
    } catch (e) {
      console.error("Tx fetch error:", e);
    }
  };

  const fetchChats = async () => {
    try {
      const res = await fetch("/api/chats");
      const data = await res.json();
      if (data.success) {
        setChatMessages(data.chats || []);
      }
    } catch (e) {
      console.error("Chat fetch error:", e);
    }
  };

  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const sliderToPrice = (val: number, maxVal: number = 50000000): number => {
    if (val === 0) return 0;
    if (val === 100) return maxVal;
    return Math.round(maxVal * Math.pow(val / 100, 3.5));
  };

  const priceToSlider = (price: number, maxVal: number = 50000000): number => {
    if (price <= 0) return 0;
    if (price >= maxVal) return 100;
    return Math.round(Math.pow(price / maxVal, 1 / 3.5) * 100);
  };

  const handleTitleChange = (val: string) => {
    setFormTitle(val);
    
    if (!val.trim()) return;

    // Smart client-side real-time sensing of categories & subcategories
    const t = val.toLowerCase();
    
    // Vehicles
    if (
      t.includes("toyota") || t.includes("nissan") || t.includes("subaru") || t.includes("mazda") || 
      t.includes("honda") || t.includes("mercedes") || t.includes("benz") || t.includes("bmw") || 
      t.includes("audi") || t.includes("ford") || t.includes("car") || t.includes("vehicle") || 
      t.includes("vitz") || t.includes("demio") || t.includes("fielder") || t.includes("prado") ||
      t.includes("premio") || t.includes("axio") || t.includes("harrier") || t.includes("ranger") ||
      t.includes("hilux") || t.includes("isuzu") || t.includes("mitsubishi") || t.includes("probox")
    ) {
      setFormCategory("Vehicles");
      setFormSubcategory("Cars");
      return;
    }
    if (t.includes("motorcycle") || t.includes("scooter") || t.includes("boda") || t.includes("boxer") || t.includes("tvs") || t.includes("yamaha") || t.includes("bike")) {
      setFormCategory("Vehicles");
      setFormSubcategory("Motorcycles & Scooters");
      return;
    }
    if (t.includes("bus") || t.includes("matatu") || t.includes("coaster") || t.includes("microbus")) {
      setFormCategory("Vehicles");
      setFormSubcategory("Buses & Microbuses");
      return;
    }
    if (t.includes("truck") || t.includes("trailer") || t.includes("lorry") || t.includes("actros") || t.includes("fuso")) {
      setFormCategory("Vehicles");
      setFormSubcategory("Trucks & Trailers");
      return;
    }
    if (t.includes("spare part") || t.includes("bumper") || t.includes("headlight") || t.includes("logbook") || t.includes("rims") || t.includes("engine oil") || t.includes("car battery")) {
      setFormCategory("Vehicles");
      setFormSubcategory("Vehicle Parts & Accessories");
      return;
    }
    if (t.includes("tractor") || t.includes("forklift") || t.includes("excavator") || t.includes("heavy equipment")) {
      setFormCategory("Vehicles");
      setFormSubcategory("Heavy Equipment");
      return;
    }

    // Phones & Tablets
    if (t.includes("iphone") || t.includes("tecno") || t.includes("infinix") || t.includes("samsung") || t.includes("oppo") || t.includes("huawei") || t.includes("xiaomi") || t.includes("redmi") || t.includes("oneplus") || t.includes("pixel") || t.includes("itel") || t.includes("phone")) {
      if (t.includes("tab") || t.includes("ipad") || t.includes("tablet")) {
        setFormCategory("Phones & Tablets");
        setFormSubcategory("Tablets");
        return;
      }
      setFormCategory("Phones & Tablets");
      setFormSubcategory("Mobile Phones");
      return;
    }
    if (t.includes("airpods") || t.includes("earbuds") || t.includes("charger") || t.includes("power bank") || t.includes("phone case") || t.includes("tempered glass")) {
      setFormCategory("Phones & Tablets");
      setFormSubcategory("Accessories");
      return;
    }
    if (t.includes("smart watch") || t.includes("apple watch") || t.includes("fitbit") || t.includes("smart band")) {
      setFormCategory("Phones & Tablets");
      setFormSubcategory("Smart Watches & Trackers");
      return;
    }

    // Electronics
    if (t.includes("laptop") || t.includes("desktop") || t.includes("macbook") || t.includes("computer") || t.includes("thinkpad") || t.includes("hp elitebook") || t.includes("dell latitude") || t.includes("lenovo")) {
      setFormCategory("Electronics");
      setFormSubcategory("Laptops & Computers");
      return;
    }
    if (t.includes("television") || t.includes("tv") || t.includes("smart tv") || t.includes("hdtv") || t.includes("oled") || t.includes("qled") || t.includes("dstv") || t.includes("decoder")) {
      setFormCategory("Electronics");
      setFormSubcategory("TV & Video Equipment");
      return;
    }
    if (t.includes("speaker") || t.includes("subwoofer") || t.includes("home theater") || t.includes("soundbar") || t.includes("amplifier") || t.includes("music system")) {
      setFormCategory("Electronics");
      setFormSubcategory("Audio & Music Equipment");
      return;
    }
    if (t.includes("camera") || t.includes("canon") || t.includes("nikon") || t.includes("dslr") || t.includes("gopro") || t.includes("lens")) {
      setFormCategory("Electronics");
      setFormSubcategory("Photo & Video Cameras");
      return;
    }
    if (t.includes("headphones") || t.includes("headset") || t.includes("earphones") || t.includes("beats")) {
      setFormCategory("Electronics");
      setFormSubcategory("Headphones");
      return;
    }
    if (t.includes("playstation") || t.includes("ps5") || t.includes("ps4") || t.includes("xbox") || t.includes("nintendo") || t.includes("console") || t.includes("gaming console")) {
      setFormCategory("Electronics");
      setFormSubcategory("Video Game Consoles");
      return;
    }
    if (t.includes("cctv") || t.includes("security camera") || t.includes("spy cam") || t.includes("alarm system") || t.includes("surveillance")) {
      setFormCategory("Electronics");
      setFormSubcategory("Security & Surveillance");
      return;
    }
    if (t.includes("router") || t.includes("wifi") || t.includes("modem") || t.includes("switch") || t.includes("ethernet") || t.includes("access point")) {
      setFormCategory("Electronics");
      setFormSubcategory("Networking Products");
      return;
    }
    if (t.includes("printer") || t.includes("scanner") || t.includes("photocopier") || t.includes("toner") || t.includes("cartridge")) {
      setFormCategory("Electronics");
      setFormSubcategory("Printers & Scanners");
      return;
    }

    // Home, Furniture & Appliances
    if (t.includes("sofa") || t.includes("chair") || t.includes("bed") || t.includes("table") || t.includes("couch") || t.includes("wardrobe") || t.includes("mattress") || t.includes("sideboard") || t.includes("stool") || t.includes("furniture") || t.includes("dining table") || t.includes("coffee table")) {
      setFormCategory("Home, Furniture & Appliances");
      setFormSubcategory("Furniture");
      return;
    }
    if (t.includes("fridge") || t.includes("refrigerator") || t.includes("cooker") || t.includes("microwave") || t.includes("washing machine") || t.includes("dispenser") || t.includes("oven") || t.includes("blender") || t.includes("kettle") || t.includes("vacuum cleaner")) {
      setFormCategory("Home, Furniture & Appliances");
      setFormSubcategory("Household Appliances");
      return;
    }
    if (t.includes("carpet") || t.includes("curtain") || t.includes("bedsheets") || t.includes("duvet") || t.includes("mirror") || t.includes("vase") || t.includes("painting") || t.includes("decor") || t.includes("wall art")) {
      setFormCategory("Home, Furniture & Appliances");
      setFormSubcategory("Home Decor");
      return;
    }
    if (t.includes("plates") || t.includes("cups") || t.includes("pan") || t.includes("pot") || t.includes("cutlery") || t.includes("knife") || t.includes("kitchen") || t.includes("dining")) {
      setFormCategory("Home, Furniture & Appliances");
      setFormSubcategory("Kitchen & Dining");
      return;
    }
    if (t.includes("mower") || t.includes("shears") || t.includes("hose") || t.includes("outdoor chair") || t.includes("garden") || t.includes("plants") || t.includes("potting soil")) {
      setFormCategory("Home, Furniture & Appliances");
      setFormSubcategory("Garden & Outdoor");
      return;
    }

    // Property
    if (t.includes("apartment") || t.includes("house") || t.includes("bedsitter") || t.includes("studio") || t.includes("flat") || t.includes("mansion") || t.includes("villa") || t.includes("townhouse")) {
      if (t.includes("sale") || t.includes("buy") || t.includes("selling")) {
        setFormCategory("Property");
        setFormSubcategory("Houses & Apartments for Sale");
        return;
      }
      setFormCategory("Property");
      setFormSubcategory("Houses & Apartments for Rent");
      return;
    }
    if (t.includes("land") || t.includes("plot") || t.includes("acre") || t.includes("survey") || t.includes("parcel")) {
      setFormCategory("Property");
      setFormSubcategory("Land & Plots");
      return;
    }
    if (t.includes("office space") || t.includes("commercial") || t.includes("shop space") || t.includes("godown") || t.includes("warehouse")) {
      setFormCategory("Property");
      setFormSubcategory("Commercial Property");
      return;
    }
    if (t.includes("airbnb") || t.includes("short lease") || t.includes("vacation") || t.includes("cottage")) {
      setFormCategory("Property");
      setFormSubcategory("Short Lease Properties");
      return;
    }

    // Health & Beauty
    if (t.includes("perfume") || t.includes("fragrance") || t.includes("cologne") || t.includes("scent") || t.includes("body splash")) {
      setFormCategory("Health & Beauty");
      setFormSubcategory("Fragrances");
      return;
    }
    if (t.includes("makeup") || t.includes("lipstick") || t.includes("eyeliner") || t.includes("foundation") || t.includes("cosmetics") || t.includes("eyeshadow")) {
      setFormCategory("Health & Beauty");
      setFormSubcategory("Makeup & Cosmetics");
      return;
    }
    if (t.includes("cream") || t.includes("serum") || t.includes("lotion") || t.includes("skincare") || t.includes("sunscreen") || t.includes("cleanser") || t.includes("moisturizer")) {
      setFormCategory("Health & Beauty");
      setFormSubcategory("Skin Care");
      return;
    }
    if (t.includes("wig") || t.includes("hair") || t.includes("extensions") || t.includes("weave") || t.includes("braids")) {
      setFormCategory("Health & Beauty");
      setFormSubcategory("Hair Beauty");
      return;
    }

    // Fashion
    if (t.includes("shoe") || t.includes("sneakers") || t.includes("boots") || t.includes("heels") || t.includes("sandals") || t.includes("loafers")) {
      setFormCategory("Fashion");
      setFormSubcategory("Shoes");
      return;
    }
    if (t.includes("watch") || t.includes("rolex") || t.includes("casio") || t.includes("fossil")) {
      setFormCategory("Fashion");
      setFormSubcategory("Watches");
      return;
    }
    if (t.includes("bag") || t.includes("handbag") || t.includes("backpack") || t.includes("wallet") || t.includes("purse") || t.includes("luggage")) {
      setFormCategory("Fashion");
      setFormSubcategory("Bags");
      return;
    }
    if (t.includes("dress") || t.includes("skirt") || t.includes("blouse") || t.includes("gown") || t.includes("women's") || t.includes("shirt") || t.includes("t-shirt") || t.includes("jacket") || t.includes("jeans") || t.includes("trousers") || t.includes("suit") || t.includes("coat") || t.includes("hoodie") || t.includes("shorts") || t.includes("clothes") || t.includes("clothing")) {
      setFormCategory("Fashion");
      setFormSubcategory("Clothing");
      return;
    }
    if (t.includes("jewelry") || t.includes("ring") || t.includes("necklace") || t.includes("earrings") || t.includes("bracelet") || t.includes("gold") || t.includes("silver")) {
      setFormCategory("Fashion");
      setFormSubcategory("Jewelry");
      return;
    }
  };

  const handleAiAutoFill = async () => {
    if (!formTitle) {
      showToast("Please enter a short title first (e.g. 'Sofa set')");
      return;
    }
    setIsAiGenerating(true);
    try {
      const response = await fetch("/api/gemini/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: formTitle, condition: formCondition })
      });
      const result = await response.json();
      if (result.success && result.data) {
        setFormDescription(result.data.description);
        setFormCategory(result.data.category);
        
        // Smart matching of subcategory from CATEGORIES
        const matchedCat = result.data.category ? CATEGORIES.find(c => c.name.toLowerCase() === result.data.category.toLowerCase()) : null;
        if (matchedCat) {
          const foundSub = matchedCat.sub.find(s => 
            (result.data.description?.toLowerCase() || "").includes(s.toLowerCase()) || 
            (formTitle?.toLowerCase() || "").includes(s.toLowerCase())
          );
          if (foundSub) {
            setFormSubcategory(foundSub);
          } else {
            setFormSubcategory("");
          }
        } else {
          setFormSubcategory("");
        }

        setFormPrice(Math.round((result.data.suggestedPriceMin + result.data.suggestedPriceMax) / 2).toString());
        setAiTidbit(result.data.safetyTidbit);
        showToast("Gemini Auto-Fill Completed!");
      }
    } catch (e) {
      showToast("Gemini Auto-Fill failed. Loaded default safe parameters.");
    } finally {
      setIsAiGenerating(false);
    }
  };

  const startInAppCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Camera access failed", err);
      setCameraError("Unable to access live stream. Please use 'Capture with Device Camera' fallback button.");
    }
  };

  const stopInAppCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const captureSnapshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setFormImgUrls(prev => [...prev, dataUrl]);
        if (!formImgUrl) {
          setFormImgUrl(dataUrl);
        }
        showToast("Photo captured from live camera stream!");
      }
      stopInAppCamera();
    }
  };

  const handleNativeCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const resultStr = reader.result as string;
        setFormImgUrls(prev => [...prev, resultStr]);
        if (!formImgUrl) {
          setFormImgUrl(resultStr);
        }
        showToast("Photo captured directly from camera hardware!");
      };
      reader.readAsDataURL(file);
    }
  };

  const removeCapturedPhoto = (index: number) => {
    setFormImgUrls(prev => {
      const updated = prev.filter((_, i) => i !== index);
      if (index === 0) {
        setFormImgUrl(updated[0] || "");
      }
      return updated;
    });
    showToast("Photo removed.");
  };

  const handlePublishListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formPrice || !formLat || !formLng) {
      showToast("Please complete all fields first.");
      return;
    }

    const priceVal = parseFloat(formPrice) || 0;
    const isKycRequired = formCategory === "Vehicles" || formCategory === "Property" || priceVal >= 200000;

    // 1. Enforce KYC constraint
    if (isKycRequired && kycStatus !== "VERIFIED") {
      showToast("🚫 KYC Identity Verification is MANDATORY to sell Cars, Properties, or any items over KSh 200,000.");
      return;
    }

    // 1.5 Enforce Subcategory selection
    if (!formSubcategory) {
      showToast("🚫 Please select a subcategory to classify your product correctly!");
      return;
    }

    // 2. Enforce description constraint
    if (!formDescription || !formDescription.trim()) {
      showToast("🚫 Product description is mandatory to post!");
      return;
    }

    // 3. Enforce photos constraint (user must upload photos of product directly from camera)
    if (formImgUrls.length === 0) {
      showToast("🚫 At least one product photo captured directly from your camera is mandatory!");
      return;
    }

    const firstImage = formImgUrls[0] || formImgUrl;

    try {
      const response = await fetch("/api/listings/create", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          title: formTitle,
          description: formDescription,
          price: priceVal,
          category: formCategory,
          type: formSubcategory,
          latitude: parseFloat(formLat),
          longitude: parseFloat(formLng),
          sellerName: currentUser ? currentUser.fullName.split(" ")[0] : "Kiprono_User",
          imageUrl: firstImage,
          imageUrls: formImgUrls,
          isCameraCaptured: true,
          requiresHighValueKyc: isKycRequired,
          highValueKycVerified: kycStatus === "VERIFIED"
        })
      });
      const result = await response.json();
      if (result.success) {
        showToast("Classified Successfully Posted Near You!");
        fetchListings();
        setFormTitle("");
        setFormDescription("");
        setFormPrice("");
        setFormSubcategory("");
        setFormImgUrl("");
        setFormImgUrls([]);
        setActiveTab("explore");
      } else {
        showToast(result.message || "Error publishing listing.");
      }
    } catch (e) {
      showToast("Error publishing listing.");
    }
  };

  const handleKycScan = async () => {
    setKycStatus("SCANNING");
    setTimeout(async () => {
      try {
        const dummyBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
        const res = await fetch("/api/gemini/kyc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ docImageBase64: dummyBase64, docType: "National ID" })
        });
        const data = await res.json();
        if (data.success && data.verification) {
          setKycResult(data.verification);
          setKycStatus("VERIFIED");
          showToast("KYC Verification Approved! Status: VERIFIED");
        }
      } catch (e) {
        setKycStatus("UNVERIFIED");
        showToast("KYC scan failed.");
      }
    }, 2000);
  };

  const handleMapGridClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const mapWidth = 500;
    const mapHeight = 400;
    
    const latMin = 1.0;
    const latMax = -4.5;
    const lngMin = 34.0;
    const lngMax = 40.5;

    const computedLat = latMin + (y / mapHeight) * (latMax - latMin);
    const computedLng = lngMin + (x / mapWidth) * (lngMax - lngMin);

    setMapCursorLoc({ lat: computedLat, lng: computedLng });
    
    if (activeTab === "sell") {
      setFormLat(computedLat.toFixed(5));
      setFormLng(computedLng.toFixed(5));
      showToast(`Ad Coordinates Set: ${computedLat.toFixed(4)}, ${computedLng.toFixed(4)}`);
    } else {
      setUserLocation({ lat: computedLat, lng: computedLng });
      showToast(`Search Center relocated to: ${computedLat.toFixed(4)}, ${computedLng.toFixed(4)}`);
    }
  };

  const startEscrowFlow = (item: Listing) => {
    if (kycStatus !== "VERIFIED") {
      showToast("Access Denied: Safe Escrow lockup requires National ID scan first!");
      setActiveTab("profile");
      return;
    }
    setEscrowTargetItem(item);
    setIsEscrowModalOpen(true);
  };

  const triggerMpesaLock = async () => {
    if (!escrowTargetItem) return;
    setIsMpesaPushing(true);
    setMpesaStatus("PENDING_PIN");
    
    setTimeout(() => {
      setIsMpesaPhoneUnlocked(true);
    }, 1500);
  };

  const submitMpesaPin = async () => {
    if (!mpesaPin || mpesaPin.length < 4) {
      showToast("Please enter a valid 4-digit M-Pesa PIN.");
      return;
    }
    
    setIsMpesaPushing(true);
    try {
      const res = await fetch("/api/escrow/mpesa/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: mpesaPhone,
          amount: escrowTargetItem!.price,
          listingId: escrowTargetItem!.id,
          buyerName: currentUser ? currentUser.fullName.split(" ")[0] : "Kiprono_User"
        })
      });
      const data = await res.json();
      if (data.success) {
        setMpesaStatus("LOCKED");
        setIsMpesaPhoneUnlocked(false);
        fetchTransactions();
        showToast(`M-Pesa STK Verified. KSh ${escrowTargetItem!.price.toLocaleString()} secured in Ledger.`);
        
        const autoMsg = `Malisafi Escrow Status: [STK PIN Verified] KSh ${escrowTargetItem!.price.toLocaleString()} has been safely locked in the platform ledger. Seller (${escrowTargetItem!.sellerName}) is authorized to dispatch the item safely!`;
        await fetch("/api/chats/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sender: "Malisafi Escrow",
            content: autoMsg,
            listingId: escrowTargetItem!.id
          })
        });
        fetchChats();
      }
    } catch (e) {
      showToast("Failed to lock ledger escrow.");
    } finally {
      setIsMpesaPushing(false);
    }
  };

  const connectMockWallet = () => {
    setCryptoStatus("CONNECT_PROMPT");
    setTimeout(() => {
      const mockAddr = "0x7a3E" + Math.random().toString(16).slice(2, 6) + "..." + Math.random().toString(16).slice(2, 6) + "f1b";
      setWalletAddress(mockAddr);
      setIsWalletConnected(true);
      setCryptoStatus("CONNECTED");
      showToast("Crypto Wallet Connected Successfully!");
    }, 1500);
  };

  const triggerCryptoContractLock = async () => {
    if (!escrowTargetItem || !isWalletConnected) return;
    setCryptoStatus("SIGNING");
    setContractEventLog(prev => [...prev, "Constructing createEscrow transaction payload...", `Target Seller: ${escrowTargetItem.sellerAddress}`]);

    setTimeout(async () => {
      const mockHash = "0x" + Math.random().toString(16).slice(2, 34);
      setCryptoTxHash(mockHash);
      setContractEventLog(prev => [
        ...prev, 
        "Transaction signed via MetaMask.",
        `Broadcast Hash: ${mockHash.slice(0, 16)}...`,
        "Waiting for Block confirmation...",
        "Event emitted: FundLocked(txId: 0, buyer: Kiprono_User, seller: " + escrowTargetItem.sellerName + ", amount: value)"
      ]);
      setCryptoStatus("LOCKED");

      try {
        const maticVal = (escrowTargetItem.price / 130).toFixed(2);
        await fetch("/api/escrow/crypto/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            txHash: mockHash,
            listingId: escrowTargetItem.id,
            buyerAddress: walletAddress,
            amountEth: parseFloat(maticVal)
          })
        });
        fetchTransactions();

        const autoMsg = `Malisafi Web3 Escrow System: [Blockchain confirmed] ${maticVal} MATIC locked in contract. Safe transfer is guaranteed.`;
        await fetch("/api/chats/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sender: "Malisafi Blockchain",
            content: autoMsg,
            listingId: escrowTargetItem.id
          })
        });
        fetchChats();
      } catch (e) {
        console.error("Failed to register Web3 transaction.");
      }
    }, 2500);
  };

  const handleReleaseEscrow = async (txId: string) => {
    try {
      const res = await fetch("/api/escrow/confirm-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txId })
      });
      const data = await res.json();
      if (data.success) {
        showToast("Funds successfully released and transferred to the seller!");
        fetchTransactions();
      }
    } catch (e) {
      showToast("Failed to release funds.");
    }
  };

  const handleRaiseDispute = async (txId: string) => {
    try {
      const res = await fetch("/api/escrow/dispute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txId, reason: "Item did not match description, or delivery was not executed." })
      });
      const data = await res.json();
      if (data.success) {
        showToast("Dispute Raised. Malisafi Support has locked funds pending audit.");
        fetchTransactions();
      }
    } catch (e) {
      showToast("Error raising dispute.");
    }
  };

  const handleAdminRefund = async (txId: string) => {
    try {
      const res = await fetch("/api/escrow/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txId })
      });
      const data = await res.json();
      if (data.success) {
        showToast("Arbitrator successfully refunded the buyer.");
        fetchTransactions();
      }
    } catch (e) {
      showToast("Error processing refund.");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    try {
      const res = await fetch("/api/chats/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: currentUser ? currentUser.fullName.split(" ")[0] : "Kiprono_User",
          content: chatInput,
          listingId: escrowTargetItem ? escrowTargetItem.id : "all"
        })
      });
      const data = await res.json();
      if (data.success) {
        setChatInput("");
        fetchChats();
      }
    } catch (err) {
      showToast("Error sending message.");
    }
  };

  const handleCopyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTab(label);
    setTimeout(() => setCopiedTab(null), 2000);
    showToast(`${label} copied to clipboard!`);
  };

  const getActiveCodeText = () => {
    switch (activeCodeTab) {
      case "sol": return SOL_CODE;
      case "flutter_map": return FLUTTER_MAP_CODE;
      case "flutter_pay": return FLUTTER_PAYMENT_CODE;
      case "node_list": return NODE_LISTING_CODE;
      case "node_escrow": return NODE_ESCROW_CODE;
    }
  };

  // Submit dynamic rating/review comments for product & seller
  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingListing) return;
    if (!reviewComment.trim()) {
      showToast("Please write a review comment first.");
      return;
    }
    setIsReviewSubmitting(true);
    try {
      const res = await fetch(`/api/listings/${viewingListing.id}/reviews/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewerName: currentUser ? currentUser.fullName : "Nairobi Trader",
          rating: reviewStars,
          comment: reviewComment
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast("Review submitted successfully!");
        setReviewComment("");
        // Reload listings and refresh current viewing list details
        const listRes = await fetch("/api/listings/all");
        const listData = await listRes.json();
        if (listData.success) {
          setListings(listData.listings);
          const updated = listData.listings.find((item: Listing) => item.id === viewingListing.id);
          if (updated) setViewingListing(updated);
        }
      } else {
        showToast("Failed to publish review.");
      }
    } catch (err) {
      showToast("Failed to save review.");
    } finally {
      setIsReviewSubmitting(false);
    }
  };

  // If initial entry landing page is active
  if (showLanding) {
    return <LandingPage onComplete={() => setShowLanding(false)} />;
  }

  // Choose styling backgrounds dynamically based on Light vs Dark Mode
  const bgClass = isDarkMode ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-800";
  const cardClass = isDarkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-white border-slate-250 text-slate-800 shadow-sm";
  const headerClass = isDarkMode ? "bg-slate-950 border-slate-850" : "bg-white border-slate-200 shadow-xs text-slate-800";
  const inputBgClass = isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100 focus:border-orange-500" : "bg-slate-100 border-slate-300 text-slate-800 focus:border-orange-500 focus:bg-white";

  const shouldShowHeader = isHeaderVisible && !viewingListing;

  return (
    <div className={`min-h-screen font-sans flex flex-col selection:bg-orange-500 selection:text-slate-950 ${isMobileDevice ? "pb-28" : "pb-6"} ${bgClass} transition-colors duration-300`}>
      
      {/* Dynamic Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 bg-orange-600 text-slate-950 px-5 py-3.5 rounded-xl font-black shadow-2xl flex items-center gap-3 border border-orange-400 text-xs"
          >
            <Sparkles className="w-4 h-4 animate-pulse text-slate-950" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER BAR */}
      <header className={`px-3 sm:px-4 flex items-center justify-between sticky top-0 z-40 border-b ${headerClass} transition-all duration-350 ease-in-out ${shouldShowHeader ? "translate-y-0 opacity-100 py-1.5 sm:py-2 h-14 sm:h-16" : "-translate-y-full opacity-0 pointer-events-none h-0 py-0 border-none overflow-hidden"}`}>
        
        {/* Farthest Left: 3Bar Menu Button */}
        <button 
          onClick={() => setIsCategoryMenuOpen(true)}
          className={`p-1.5 rounded-lg transition shrink-0 ${isDarkMode ? "hover:bg-slate-900 text-slate-400 hover:text-white" : "hover:bg-slate-100 text-slate-600"}`}
          title="Browse classified categories"
        >
          <Menu className="w-4.5 h-4.5" />
        </button>
        
        {/* Center/Left: Smaller Asymmetrical Malisafi Logo */}
        <div className="flex-1 flex justify-start pl-1.5 sm:pl-3">
          <button 
            type="button"
            onClick={handleLogoClick}
            className="flex items-center gap-2 sm:gap-2.5 text-left focus:outline-none hover:opacity-95 transition group cursor-pointer"
          >
            {/* Highly asymmetrical shape (rotated, mismatched corners) */}
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-tr-2xl rounded-bl-2xl rounded-tl-lg rounded-br-lg bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 rotate-[-4deg] hover:rotate-[2deg] transition-all flex items-center justify-center text-slate-950 shadow-md relative overflow-hidden shrink-0 group-hover:scale-105 duration-300">
              <Sofa className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950" />
              <div className="absolute -bottom-0.5 text-[5px] sm:text-[6px] font-black uppercase tracking-wider bg-slate-950 text-orange-400 px-1 py-0.1 rounded">
                Mali
              </div>
            </div>
            <div>
              <h1 className="text-xs sm:text-base font-black tracking-tight flex items-center gap-0.5 uppercase leading-none text-slate-900 dark:text-white">
                Malisafi <span className="text-[7px] sm:text-[9px] font-mono text-orange-500 lowercase font-extrabold">.co.ke</span>
              </h1>
              <p className={`text-[8px] sm:text-[9px] font-medium hidden lg:block ${isDarkMode ? "text-slate-400" : "text-slate-500"} mt-1`}>
                Classifieds Protected by Securing Escrows
              </p>
            </div>
          </button>
        </div>

        {/* DESKTOP/TABLET NAVIGATION (Website Mode - Shown only when not mobile) */}
        {!isMobileDevice && (
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 rounded-lg mx-2">
            <button
              onClick={() => setActiveTab("home")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[9px] uppercase tracking-wider font-extrabold transition ${activeTab === "home" ? "bg-orange-500 text-slate-950 shadow-sm rounded-tr-lg rounded-bl-lg rounded-tl-xs rounded-br-xs" : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/40"}`}
            >
              <HomeIcon className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <button
              onClick={() => setActiveTab("msp")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[9px] uppercase tracking-wider font-extrabold transition ${activeTab === "msp" ? "bg-orange-500 text-slate-950 shadow-sm rounded-tr-lg rounded-bl-lg rounded-tl-xs rounded-br-xs" : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/40"}`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Map Grid</span>
            </button>
            <button
              onClick={() => setActiveTab("sell")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[9px] uppercase tracking-wider font-extrabold transition ${activeTab === "sell" ? "bg-orange-500 text-slate-950 shadow-sm rounded-tr-lg rounded-bl-lg rounded-tl-xs rounded-br-xs" : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/40"}`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Sell</span>
            </button>
            <button
              onClick={() => setActiveTab("favorites")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[9px] uppercase tracking-wider font-extrabold transition relative ${activeTab === "favorites" ? "bg-orange-500 text-slate-950 shadow-sm rounded-tr-lg rounded-bl-lg rounded-tl-xs rounded-br-xs" : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/40"}`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Favorites</span>
              {favoritesList.length > 0 && (
                <span className="bg-orange-600 text-white font-black text-[8px] px-1 py-0.1 rounded-full ml-1">
                  {favoritesList.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[9px] uppercase tracking-wider font-extrabold transition ${activeTab === "profile" ? "bg-orange-500 text-slate-950 shadow-sm rounded-tr-lg rounded-bl-lg rounded-tl-xs rounded-br-xs" : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/40"}`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>
          </div>
        )}

        {/* Dynamic Slanted Divider for Asymmetry */}
        <div className="h-5 w-px bg-slate-300 dark:bg-slate-800 transform rotate-12 mx-1 sm:mx-1.5 hidden sm:block opacity-60" />

        {/* Right Header actions (Compact, asymmetrical small elements) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          
          {/* Download App compact button */}
          <div className="relative group">
            <button 
              className={`flex items-center gap-0.5 border px-1.5 py-0.5 rounded-md transition text-[8px] uppercase tracking-wider font-black ${isDarkMode ? "bg-slate-900 border-slate-800 text-orange-400 hover:border-orange-500/50" : "bg-slate-100 border-slate-250 text-orange-600 hover:border-orange-400"}`}
              title="Download Malisafi App (APK & PWA)"
            >
              <Smartphone className="w-2.5 h-2.5" />
              <Download className="w-2 h-2 text-orange-500 animate-bounce" />
              <span className="hidden md:inline">Get App</span>
            </button>
            
            {/* Compact Hover Menu */}
            <div className={`absolute right-0 top-full mt-1 w-32 rounded-lg border p-1.5 shadow-xl opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto transition duration-200 z-50 ${isDarkMode ? "bg-slate-950 border-slate-850" : "bg-white border-slate-200"}`}>
              <button 
                onClick={() => {
                  showToast("PWA Mobile Web version cached for offline use!");
                }}
                className={`w-full text-left px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded flex items-center gap-1 ${isDarkMode ? "hover:bg-slate-900 text-slate-300" : "hover:bg-slate-100 text-slate-700"}`}
              >
                <Smartphone className="w-2.5 h-2.5 text-orange-500" />
                <span>PWA App</span>
              </button>
              <button 
                onClick={() => {
                  showToast("Downloading Malisafi Android APK bundle (3.2 MB)...");
                }}
                className={`w-full text-left px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded flex items-center gap-1 ${isDarkMode ? "hover:bg-slate-900 text-slate-300" : "hover:bg-slate-100 text-slate-700"}`}
              >
                <Download className="w-2.5 h-2.5 text-indigo-400" />
                <span>Android APK</span>
              </button>
            </div>
          </div>

          {/* Theme switcher */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`p-1 rounded-md border transition ${isDarkMode ? "bg-slate-900 border-slate-800 text-yellow-400 hover:bg-slate-800" : "bg-slate-100 border-slate-250 text-indigo-600 hover:bg-slate-200"}`}
            title="Switch Dark/Light Theme"
          >
            {isDarkMode ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
          </button>

          {/* Inbox messages drawer */}
          <button
            onClick={() => {
              setIsInboxOpen(true);
              (window as any).triggerMalisafiHaptic?.("light");
            }}
            className={`p-1 rounded-md border transition relative ${isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200" : "bg-slate-100 border-slate-250 text-slate-600 hover:bg-slate-200"}`}
            title="Direct Seller Inbox Messages"
          >
            <MessageSquare className="w-3 h-3" />
            <span className="absolute -top-0.5 -right-0.5 bg-orange-500 text-slate-950 text-[6px] font-black w-2.5 h-2.5 rounded-full flex items-center justify-center shadow">
              {chatMessages.length > 0 ? chatMessages.length : "0"}
            </span>
          </button>

          {/* Settings panel gear drawer */}
          <button
            onClick={() => {
              setIsSettingsOpen(true);
              (window as any).triggerMalisafiHaptic?.("medium");
            }}
            className={`p-1 rounded-md border transition ${isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-white" : "bg-slate-100 border-slate-250 text-slate-600 hover:bg-slate-200"}`}
            title="Malisafi Settings & Code Vault"
          >
            <Settings className="w-3 h-3" />
          </button>
        </div>
      </header>
      {/* CORE FRAME LAYOUT */}
      <main 
        onScroll={handleMainScroll}
        className="flex-1 p-4 sm:p-6 overflow-y-auto max-w-7xl mx-auto w-full"
      >
        
        {/* TAB 0: MERGED JIJI-STYLE MARKETPLACE DASHBOARD */}
        {activeTab === "home" && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Upgraded AI & Smart Search Control Center */}
            {selectedCategory === "All" && (
              <div className={`p-5 sm:p-6 rounded-2xl border ${cardClass} space-y-4 shadow-sm`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Left: AI Search description/indicator */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20 text-orange-500 shrink-0">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                        AI Smart Assistant Search
                      </h2>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">
                        Powered by Gemini AI Semantic Intent
                      </p>
                    </div>
                  </div>

                  {/* Right: GPS Location Selector */}
                  <div className="flex items-center gap-2 self-start md:self-auto">
                    <div className="relative">
                      <select
                        value={activeCounty}
                        onChange={(e) => handleCountyChange(e.target.value)}
                        className={`text-[10px] font-black uppercase tracking-wider border rounded-xl pl-3 pr-7 py-2.5 cursor-pointer focus:outline-none focus:border-orange-500 ${isDarkMode ? "bg-slate-900 border-slate-800 text-slate-200" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                      >
                        <option value="Nairobi">Nairobi County (Capital)</option>
                        <option value="Mombasa">Mombasa County (Coast)</option>
                        <option value="Kisumu">Kisumu County (Lakeside)</option>
                        <option value="Nakuru">Nakuru County (Rift Valley)</option>
                        <option value="Uasin Gishu">Uasin Gishu (Eldoret)</option>
                        <option value="Kiambu">Kiambu County (Central)</option>
                        <option value="Machakos">Machakos County (Eastern)</option>
                        <option value="Kajiado">Kajiado County (Southern)</option>
                        <option value="Meru">Meru County (Mt Kenya)</option>
                        <option value="Nyeri">Nyeri County (Central)</option>
                        <option value="Kilifi">Kilifi County (North Coast)</option>
                        <option value="Kwale">Kwale County (South Coast)</option>
                      </select>
                    </div>

                    <button
                      onClick={triggerGeolocationSensing}
                      disabled={isSensingLocation}
                      className={`h-9 px-3 rounded-xl border font-black text-[10px] uppercase tracking-wider transition-all flex items-center gap-1 shrink-0 ${
                        isSensingLocation 
                          ? "bg-slate-900 border-orange-500 text-orange-400 animate-pulse" 
                          : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-850 dark:border-slate-800 dark:text-emerald-300 hover:text-orange-500 hover:border-orange-500/30 active:scale-[0.98]"
                      }`}
                      title="Sense Device Location via GPS satellites"
                    >
                      <MapPin className="w-3.5 h-3.5 text-orange-500" />
                      <span>{isSensingLocation ? "Sensing..." : "GPS"}</span>
                    </button>
                  </div>
                </div>

                {/* AI Semantic Search Form */}
                <form onSubmit={handleAiSearch} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="What are you looking for today? e.g. 'HP laptop' or 'sofa under 100k'..." 
                      value={aiSearchQuery}
                      onChange={(e) => setAiSearchQuery(e.target.value)}
                      className={`w-full rounded-2xl pl-10 pr-4 py-3 text-xs focus:outline-none border font-medium ${isDarkMode ? "bg-slate-900/60 border-slate-800 text-white placeholder-slate-500" : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"}`}
                    />
                  </div>
                  <button 
                    type="submit"
                    disabled={isAiSearching}
                    className="bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-slate-950 font-black text-xs px-5 rounded-2xl transition flex items-center gap-1.5 shadow-md shrink-0 cursor-pointer"
                  >
                    {isAiSearching ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                        <span>AI Search</span>
                      </>
                    )}
                  </button>
                </form>

                {/* GENDER FILTERS BAR - "Male, female, children, unisex filter too" */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <span>👤 Target Gender Filter:</span>
                      {categoryFilters.gender !== "All" && (
                        <span className="text-[9px] font-bold text-orange-500 lowercase bg-orange-500/10 px-1.5 py-0.2 rounded font-mono">
                          {categoryFilters.gender} active
                        </span>
                      )}
                    </span>
                    
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { value: "All", label: "All Genders", emoji: "🌈" },
                        { value: "Male", label: "Male", emoji: "🙋‍♂️" },
                        { value: "Female", label: "Female", emoji: "🙋‍♀️" },
                        { value: "Children", label: "Children", emoji: "👶" },
                        { value: "Unisex", label: "Unisex", emoji: "⚧" }
                      ].map((item) => {
                        const isSelected = categoryFilters.gender.toLowerCase() === item.value.toLowerCase() || 
                                           (item.value === "Male" && categoryFilters.gender.toLowerCase() === "men") || 
                                           (item.value === "Female" && categoryFilters.gender.toLowerCase() === "women") ||
                                           (item.value === "Children" && categoryFilters.gender.toLowerCase() === "kids");
                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => {
                              setCategoryFilters(prev => ({ ...prev, gender: item.value }));
                              showToast(`Gender Filter: ${item.label}`);
                              if ((window as any).triggerMalisafiHaptic) {
                                (window as any).triggerMalisafiHaptic("light");
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 border cursor-pointer ${
                              isSelected 
                                ? "bg-orange-500 text-slate-950 border-orange-400 shadow-sm" 
                                : isDarkMode 
                                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800" 
                                  : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-950 hover:bg-slate-100"
                            }`}
                          >
                            <span>{item.emoji}</span>
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Gemini Semantic Analysis results */}
                {aiSearchAnalysis && (
                  <div className={`p-3 rounded-xl flex items-start gap-2 text-[10px] border ${isDarkMode ? "bg-slate-900/60 border-slate-800 text-slate-300" : "bg-slate-50 border-slate-150 text-slate-600"}`}>
                    <Sparkles className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        Gemini Semantic Analysis: <span className="text-orange-500">"{aiSearchAnalysis.intent}"</span>
                      </p>
                      <p className="text-slate-500">
                        Category Match: <span className="font-mono text-emerald-500 dark:text-emerald-300 font-bold">{aiSearchAnalysis.categoriesMatched?.join(", ")}</span> | Suggested Budget Ceiling: <span className="font-mono text-orange-500 font-bold">KSh {aiSearchAnalysis.budgetCeiling?.toLocaleString() || "No budget specified"}</span>
                      </p>
                    </div>
                  </div>
                )}

                {/* Popular Tags */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px]">
                  <span className="font-black text-slate-400 uppercase tracking-wider">Popular tags:</span>
                  {[
                    { label: "💻 HP Laptop", query: "HP Laptop", cat: "Electronics" },
                    { label: "🎮 Video game consoles", query: "console", cat: "Electronics" },
                    { label: "👟 Men's Shoes", query: "shoes", cat: "Fashion" },
                    { label: "📱 Mobile Phones", query: "phone", cat: "Phones & Tablets" },
                    { label: "🛋️ Chairs & Sofas", query: "sofa", cat: "Home, Furniture & Appliances" }
                  ].map((tag, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setAiSearchQuery(tag.query);
                        setSelectedCategory(tag.cat);
                        showToast(`Filtering by tag: "${tag.label}"`);
                      }}
                      className={`px-3 py-1.5 rounded-full font-bold transition active:scale-[0.98] border text-[9px] cursor-pointer ${isDarkMode ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white" : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-950"}`}
                    >
                      {tag.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Jiji-style Categories Bento Grid with Beautiful Custom Icons */}
            {selectedCategory === "All" && (
              <div className="space-y-3">
                <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Explore Categories</h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {[
                    { label: "Furniture & Sofa", icon: "🛋️", cat: "Home, Furniture & Appliances" },
                    { label: "Electronics & Tech", icon: "💻", cat: "Electronics" },
                    { label: "Vehicles & Bikes", icon: "🚗", cat: "Vehicles" },
                    { label: "Phones & Tablets", icon: "📱", cat: "Phones & Tablets" },
                    { label: "Fashion & Wear", icon: "👚", cat: "Fashion" },
                    { label: "Health & Beauty", icon: "💄", cat: "Health & Beauty" },
                    { label: "Services & Repair", icon: "🛠️", cat: "Services" },
                    { label: "Kids & Babies", icon: "👶", cat: "Kids & Babies" },
                    { label: "Agriculture & Food", icon: "🚜", cat: "Agriculture & Food" },
                    { label: "Animals & Pets", icon: "🐶", cat: "Animals & Pets" },
                    { label: "Jobs & CVs", icon: "💼", cat: "Jobs" },
                    { label: "Business & Industrial", icon: "🏗️", cat: "Business & Industrial" }
                  ].map((item, idx) => {
                    const isActive = selectedCategory.toLowerCase() === item.cat.toLowerCase();
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedCategory(item.cat);
                          setAiSearchQuery("");
                          resetCategoryFilters();
                          showToast(`Selected Category: ${item.label}`);
                        }}
                        className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition hover:border-orange-500/30 group ${cardClass} ${isActive ? "border-orange-500 bg-orange-500/5 text-orange-500" : ""}`}
                      >
                        <span className="text-2xl mb-2 group-hover:scale-110 transition duration-150">{item.icon}</span>
                        <span className="text-[9px] font-black uppercase text-center tracking-wider text-slate-300 group-hover:text-slate-100">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Active Category Segment Navigation Header when a Category is Active */}
            {selectedCategory !== "All" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-br ${isDarkMode ? 'from-slate-950 to-slate-900 border-slate-800' : 'from-white to-slate-50 border-slate-200'}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20 text-orange-500 font-black shrink-0 text-lg">
                    ✦
                  </div>
                  <div>
                    <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Current Marketplace Segment</span>
                    <h2 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight flex items-center gap-1.5">
                      <span>{selectedCategory}</span>
                      {aiSearchQuery && (
                        <span className="text-[10px] font-mono font-bold text-orange-500 bg-orange-500/10 border border-orange-500/15 px-2 py-0.5 rounded uppercase">
                          {aiSearchQuery}
                        </span>
                      )}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Left Menu Button Prompt */}
                  <button
                    onClick={() => {
                      setIsCategoryMenuOpen(true);
                      if ((window as any).triggerMalisafiHaptic) {
                        (window as any).triggerMalisafiHaptic("light");
                      }
                    }}
                    className="px-3.5 py-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider bg-slate-900 hover:bg-slate-800 dark:bg-slate-950 dark:hover:bg-slate-900 text-slate-300 border border-slate-250 dark:border-slate-800 transition flex items-center gap-1.5 cursor-pointer"
                    title="Change category using sidebar menu"
                  >
                    <Menu className="w-4 h-4 text-orange-500" />
                    <span>Change Category (Sidebar Menu)</span>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedCategory("All");
                      setAiSearchQuery("");
                      resetCategoryFilters();
                      showToast("Returned to all Kenyan categories");
                      if ((window as any).triggerMalisafiHaptic) {
                        (window as any).triggerMalisafiHaptic("light");
                      }
                    }}
                    className="px-3.5 py-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider bg-orange-500 hover:bg-orange-600 text-slate-950 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Clear Category ✕</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* JIJI-STYLE DYNAMIC SUBCATEGORIES POP-UP PANEL */}
            {selectedCategory !== "All" && (
              (() => {
                const activeCategoryData = CATEGORIES.find(c => c.name.toLowerCase() === selectedCategory.toLowerCase());
                if (!activeCategoryData) return null;
                return (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -10 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    className={`p-4 rounded-2xl border border-orange-500/10 bg-gradient-to-br from-slate-950/80 to-slate-900/80 backdrop-blur-md shadow-lg space-y-3`}
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-base">✨</span>
                        <div>
                          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-200">
                            {selectedCategory} Subcategories
                          </h3>
                          <p className="text-[9px] text-slate-500 font-medium">Click a subcategory to instantly filter listings</p>
                        </div>
                      </div>
                      {aiSearchQuery && (
                        <button
                          onClick={() => {
                            setAiSearchQuery("");
                            showToast(`Showing all in ${selectedCategory}`);
                          }}
                          className="text-[9px] font-black uppercase text-orange-500 hover:text-orange-400 bg-orange-500/10 hover:bg-orange-500/15 border border-orange-500/20 px-2.5 py-1 rounded transition"
                        >
                          Clear Filter ✕
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setAiSearchQuery("");
                          showToast(`Showing all in ${selectedCategory}`);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition ${
                          !aiSearchQuery 
                            ? "bg-orange-500 text-slate-950 shadow-md font-black" 
                            : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        All {selectedCategory}
                      </button>
                      {activeCategoryData.sub.map((sub) => {
                        const isActive = aiSearchQuery.toLowerCase() === sub.toLowerCase();
                        return (
                          <button
                            key={sub}
                            onClick={() => {
                              setAiSearchQuery(sub);
                              showToast(`Filtering by: ${sub}`);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-[9px] font-bold uppercase tracking-wider transition hover:scale-[1.02] active:scale-[0.98] ${
                              isActive 
                                ? "bg-orange-500 text-slate-950 shadow-md font-black animate-pulse border border-orange-400" 
                                : "bg-slate-900/60 border border-slate-850 text-slate-300 hover:text-white"
                            }`}
                          >
                            {sub}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                );
              })()
            )}

            {/* COMPACT FILTER TOGGLE BAR WITH FILTER LOGO */}
            <div className={`border p-3 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3.5 ${cardClass}`}>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="w-9 h-9 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                  <Filter className="w-4 h-4 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-extrabold text-xs uppercase tracking-wider">Search & Radius Filters</h3>
                  <p className="text-[9px] text-slate-500 uppercase tracking-wider">
                    {isFiltersExpanded ? "Custom inputs active" : "Hidden under Filter Logo • Click to open"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                {/* Active Filter Indicators (Pills to show state even when collapsed) */}
                <div className="flex items-center gap-1.5 overflow-x-auto max-w-[280px] sm:max-w-xs scrollbar-none">
                  <span className="bg-slate-900/60 border border-slate-800 text-[8px] font-mono font-black text-slate-300 px-2 py-1 rounded uppercase">
                    Radius: {searchRadius}km
                  </span>
                  {(minPrice > 0 || maxPrice < 50000000) && (
                    <span className="bg-slate-900/60 border border-slate-800 text-[8px] font-mono font-black text-orange-400 px-2 py-1 rounded uppercase">
                      Price: KSh {minPrice >= 1000 ? `${(minPrice/1000).toFixed(0)}k` : minPrice} - {maxPrice >= 50000000 ? "Max" : (maxPrice >= 1000 ? `${(maxPrice/1000).toFixed(0)}k` : maxPrice)}
                    </span>
                  )}
                  {Object.values(categoryFilters).some(v => v !== "All") && (
                    <span className="bg-orange-500/10 border border-orange-500/25 text-[8px] font-mono font-black text-orange-500 px-2 py-1 rounded uppercase">
                      Specs Set
                    </span>
                  )}
                </div>

                <button
                  id="toggle-filters-panel"
                  onClick={() => {
                    setIsFiltersExpanded(!isFiltersExpanded);
                    if ((window as any).triggerMalisafiHaptic) {
                      (window as any).triggerMalisafiHaptic("light");
                    }
                  }}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 active:scale-[0.98] transition-all text-slate-950 rounded-xl font-extrabold text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-md shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-950" />
                  <span>{isFiltersExpanded ? "Hide Filters ✕" : "Refine Search ✦"}</span>
                </button>
              </div>
            </div>

            <AnimatePresence>
              {isFiltersExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="space-y-4 overflow-hidden"
                >
                  {/* Filter controls Strip (Radius & Fast Category Switch) */}
                  <div className={`border p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 ${cardClass}`}>
              <div className="flex items-center gap-3 w-full md:w-auto">
                <Compass className="w-5 h-5 text-orange-500 shrink-0" />
                <div>
                  <h2 className="font-extrabold text-xs uppercase tracking-wider">Discover Kenya Ads</h2>
                  <p className="text-[9px] text-slate-500">Browse verified listings within range</p>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full md:w-auto flex-wrap justify-between md:justify-end">
                <div className="w-full md:w-48">
                  <label className="text-[10px] font-black block mb-1 uppercase tracking-wider text-slate-500">
                    Search Radius: <span className="text-orange-500">{searchRadius} km</span>
                  </label>
                  <input 
                    type="range" 
                    min="10" 
                    max="800" 
                    value={searchRadius} 
                    onChange={(e) => setSearchRadius(parseInt(e.target.value))}
                    className="w-full accent-orange-500 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer" 
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black block mb-1 uppercase tracking-wider text-slate-500">Selected Category</label>
                  <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    {["All", "Electronics", "Phones & Tablets", "Vehicles", "Home, Furniture & Appliances", "Fashion", "Services"].map((cat) => (
                      <button 
                        key={cat}
                        onClick={() => {
                          setSelectedCategory(cat);
                          resetCategoryFilters();
                        }}
                        className={`text-[9px] font-black uppercase px-2.5 py-1 rounded transition ${selectedCategory.toLowerCase() === cat.toLowerCase() ? "bg-orange-500 text-slate-950 animate-pulse" : "text-slate-500 hover:text-slate-200"}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Price Range Slider & Preset Filters Panel */}
            <div className={`border p-4 rounded-2xl flex flex-col gap-4 -mt-2 ${cardClass}`}>
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div className="flex items-center gap-3 w-full lg:w-auto">
                  <Coins className="w-5 h-5 text-orange-500 shrink-0" />
                  <div>
                    <h2 className="font-extrabold text-xs uppercase tracking-wider">Price Range (KSh)</h2>
                    <p className="text-[10px] font-mono font-bold text-orange-500">
                      KSh {minPrice.toLocaleString()} – {maxPrice >= 50000000 ? "Any Price" : `KSh ${maxPrice.toLocaleString()}`}
                    </p>
                  </div>
                </div>

                {/* Quick Budget Presets */}
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-[9px] font-black uppercase text-slate-500 mr-1.5">Presets:</span>
                  {[
                    { label: "All Prices", min: 0, max: 50000000 },
                    { label: "Under 25K", min: 0, max: 25000 },
                    { label: "Under 100K", min: 0, max: 100000 },
                    { label: "Under 500K", min: 0, max: 500000 },
                    { label: "Under 2M", min: 0, max: 2000000 },
                    { label: "Under 10M", min: 0, max: 10000000 },
                  ].map((preset) => {
                    const isCurrent = minPrice === preset.min && maxPrice === preset.max;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setMinPrice(preset.min);
                          setMaxPrice(preset.max);
                          showToast(`Set budget: ${preset.label}`);
                        }}
                        className={`text-[9px] font-bold uppercase px-2 py-1 rounded-md transition border ${
                          isCurrent
                            ? "bg-orange-500 text-slate-950 border-orange-500"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sliders & Numeric Inputs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-3">
                {/* Min Price Slider Block */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Min Price</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-500">KSh</span>
                      <input
                        type="number"
                        min="0"
                        max="50000000"
                        value={minPrice}
                        onChange={(e) => {
                          const val = Math.max(0, parseInt(e.target.value) || 0);
                          setMinPrice(val);
                          if (val > maxPrice) setMaxPrice(val);
                        }}
                        className="w-28 bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-[10px] font-mono text-slate-200 focus:outline-none focus:border-orange-500 text-right"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono text-slate-500">KSh 0</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={priceToSlider(minPrice)}
                      onChange={(e) => {
                        const val = sliderToPrice(parseInt(e.target.value));
                        setMinPrice(val);
                        if (val > maxPrice) {
                          setMaxPrice(val);
                        }
                      }}
                      className="flex-1 accent-orange-500 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                    />
                    <span className="text-[9px] font-mono text-slate-500">50M</span>
                  </div>
                </div>

                {/* Max Price Slider Block */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Max Price</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-500">KSh</span>
                      <input
                        type="number"
                        min="0"
                        max="50000000"
                        value={maxPrice}
                        onChange={(e) => {
                          const val = Math.max(0, parseInt(e.target.value) || 0);
                          setMaxPrice(val);
                          if (val < minPrice) setMinPrice(val);
                        }}
                        className="w-28 bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-[10px] font-mono text-slate-200 focus:outline-none focus:border-orange-500 text-right"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono text-slate-500">KSh 0</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={priceToSlider(maxPrice)}
                      onChange={(e) => {
                        const val = sliderToPrice(parseInt(e.target.value));
                        setMaxPrice(val);
                        if (val < minPrice) {
                          setMinPrice(val);
                        }
                      }}
                      className="flex-1 accent-orange-500 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                    />
                    <span className="text-[9px] font-mono text-slate-500">50M</span>
                  </div>
                </div>
              </div>
            </div>

            {/* JIJI.KE STYLE DYNAMIC SPECIFICATIONS SUB-FILTERS PANEL */}
            {selectedCategory !== "All" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`border p-4 rounded-2xl flex flex-col gap-3.5 -mt-2 ${cardClass}`}
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-orange-500 animate-spin-slow animate-pulse" />
                    <div>
                      <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-200">
                        Filter {selectedCategory} by Specifications
                      </h3>
                      <p className="text-[9px] text-slate-500 font-medium">Jiji.ke style specialized filters</p>
                    </div>
                  </div>
                  
                  {/* Clean reset button */}
                  {(categoryFilters.brand !== "All" ||
                    categoryFilters.ram !== "All" ||
                    categoryFilters.storage !== "All" ||
                    categoryFilters.processor !== "All" ||
                    categoryFilters.condition !== "All" ||
                    categoryFilters.transmission !== "All" ||
                    categoryFilters.year !== "All" ||
                    categoryFilters.fuelType !== "All" ||
                    categoryFilters.type !== "All" ||
                    categoryFilters.material !== "All" ||
                    categoryFilters.gender !== "All") && (
                    <button
                      onClick={resetCategoryFilters}
                      className="text-[9px] font-black uppercase text-orange-500 hover:text-orange-400 bg-orange-500/10 hover:bg-orange-500/15 border border-orange-500/20 px-2.5 py-1 rounded transition"
                    >
                      Clear Specs ✕
                    </button>
                  )}
                </div>

                {/* Dynamic Subcategories filter pills in Specifications Panel */}
                {(() => {
                  const activeCategoryData = CATEGORIES.find(c => c.name.toLowerCase() === selectedCategory.toLowerCase());
                  if (!activeCategoryData) return null;
                  return (
                    <div className="space-y-1.5 pb-3 border-b border-slate-100 dark:border-slate-800/40">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-500 block">
                        Browse Subcategories
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setAiSearchQuery("");
                            showToast(`Showing all in ${selectedCategory}`);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition ${
                            !aiSearchQuery 
                              ? "bg-orange-500 text-slate-950 font-black shadow" 
                              : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          All {selectedCategory}
                        </button>
                        {activeCategoryData.sub.map((sub) => {
                          const isActive = aiSearchQuery.toLowerCase() === sub.toLowerCase();
                          return (
                            <button
                              key={sub}
                              type="button"
                              onClick={() => {
                                setAiSearchQuery(sub);
                                showToast(`Filtering by subcategory: ${sub}`);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition ${
                                isActive 
                                  ? "bg-orange-500 text-slate-950 font-black shadow border border-orange-400" 
                                  : "bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-slate-200"
                              }`}
                            >
                              {sub}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {/* Category: Electronics / Laptops Specs */}
                  {selectedCategory === "Electronics" && (
                    <>
                      {/* Brand Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Make / Brand</label>
                        <select
                          value={categoryFilters.brand}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, brand: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Brands</option>
                          {["HP", "Lenovo", "Dell", "Apple", "Asus", "Acer", "Microsoft"].map(b => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </div>

                      {/* RAM Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">RAM Size</label>
                        <select
                          value={categoryFilters.ram}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, ram: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All RAMs</option>
                          {["8GB", "16GB", "32GB"].map(r => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </div>

                      {/* Storage Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Storage</label>
                        <select
                          value={categoryFilters.storage}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, storage: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Storages</option>
                          {["256GB SSD", "512GB SSD", "1TB SSD"].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>

                      {/* Processor Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Processor</label>
                        <select
                          value={categoryFilters.processor}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, processor: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Processors</option>
                          {["Core i5", "Core i7", "Core i9", "Ryzen 5", "Ryzen 7", "Apple M1", "Apple M2"].map(p => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>

                      {/* Condition Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Condition</label>
                        <select
                          value={categoryFilters.condition}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, condition: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Conditions</option>
                          {["Brand New", "Refurbished", "Used"].map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {/* Category: Phones & Tablets Specs */}
                  {selectedCategory === "Phones & Tablets" && (
                    <>
                      {/* Brand Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Make / Brand</label>
                        <select
                          value={categoryFilters.brand}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, brand: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Brands</option>
                          {["Apple", "Samsung", "Tecno", "Infinix", "Oppo", "Xiaomi", "Realme"].map(b => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </div>

                      {/* RAM Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">RAM Size</label>
                        <select
                          value={categoryFilters.ram}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, ram: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All RAMs</option>
                          {["4GB", "6GB", "8GB", "12GB"].map(r => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </div>

                      {/* Storage Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Storage</label>
                        <select
                          value={categoryFilters.storage}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, storage: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Storages</option>
                          {["64GB", "128GB", "256GB", "512GB"].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>

                      {/* Condition Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Condition</label>
                        <select
                          value={categoryFilters.condition}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, condition: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Conditions</option>
                          {["Brand New", "Refurbished", "Used"].map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {/* Category: Vehicles Specs */}
                  {selectedCategory === "Vehicles" && (
                    <>
                      {/* Brand Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Make / Brand</label>
                        <select
                          value={categoryFilters.brand}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, brand: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Brands</option>
                          {["Toyota", "Nissan", "Subaru", "Mazda", "Honda", "Isuzu", "Mitsubishi", "Mercedes", "BMW", "Volkswagen"].map(b => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </div>

                      {/* Transmission Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Transmission</label>
                        <select
                          value={categoryFilters.transmission}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, transmission: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Types</option>
                          {["Automatic", "Manual"].map(t => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>

                      {/* Fuel Type Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Fuel Type</label>
                        <select
                          value={categoryFilters.fuelType}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, fuelType: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Fuels</option>
                          {["Petrol", "Diesel", "Hybrid", "Electric"].map(f => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>

                      {/* Year Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Min Year</label>
                        <select
                          value={categoryFilters.year}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, year: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Years</option>
                          {[2012, 2014, 2015, 2016, 2017, 2018, 2019, 2020].map(y => (
                            <option key={y} value={y.toString()}>{y}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {/* Category: Furniture Specs */}
                  {selectedCategory === "Home, Furniture & Appliances" && (
                    <>
                      {/* Material Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Material</label>
                        <select
                          value={categoryFilters.material}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, material: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Materials</option>
                          {["Coastal Mahogany Wood", "Eldoret Cypress Wood", "Plush Tufted Velvet", "Full Grain Leather", "Polished Walnut Wood", "Treated Bamboo Fibers"].map(m => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </div>

                      {/* Type Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Item Type</label>
                        <select
                          value={categoryFilters.type}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, type: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Types</option>
                          {["Sofa", "Bed Frame", "Dining Set", "Wardrobe", "Refrigerator", "Cooker", "Table", "Mattress"].map(t => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {/* Category: Fashion Specs */}
                  {selectedCategory === "Fashion" && (
                    <>
                      {/* Brand Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Brand</label>
                        <select
                          value={categoryFilters.brand}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, brand: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Brands</option>
                          {["Nike", "Adidas", "Rolex", "Zara", "Gucci", "Local Artisan Crafts", "Kariokor Artisans"].map(b => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </div>

                      {/* Gender Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Gender</label>
                        <select
                          value={categoryFilters.gender}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, gender: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Genders</option>
                          {["Male", "Female", "Children", "Unisex"].map(g => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                      </div>

                      {/* Type Select */}
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Wear Type</label>
                        <select
                          value={categoryFilters.type}
                          onChange={(e) => setCategoryFilters(prev => ({ ...prev, type: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        >
                          <option value="All">All Types</option>
                          {["Shoes", "Dress", "Suits", "Watch", "Sneakers", "Bag", "Jacket", "Jeans"].map(t => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {/* All Other Categories: Custom Type Specs Filter */}
                  {!["Electronics", "Phones & Tablets", "Vehicles", "Home, Furniture & Appliances", "Fashion"].includes(selectedCategory) && (
                    <div className="col-span-2 sm:col-span-3 space-y-1">
                      <label className="text-[8px] font-black uppercase tracking-wider text-slate-500 block">Filter by Item Sub-Type</label>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          onClick={() => setCategoryFilters(prev => ({ ...prev, type: "All" }))}
                          className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition ${categoryFilters.type === "All" ? "bg-orange-500 text-slate-950" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"}`}
                        >
                          All Sub-types
                        </button>
                        {selectedCategory === "Health & Beauty" && ["Perfume", "Skincare", "Makeup", "Hair extensions", "Massage Oil", "Supplements"].map(t => (
                          <button
                            key={t}
                            onClick={() => setCategoryFilters(prev => ({ ...prev, type: t }))}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition ${categoryFilters.type === t ? "bg-orange-500 text-slate-950" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"}`}
                          >
                            {t}
                          </button>
                        ))}
                        {selectedCategory === "Services" && ["Repair", "Delivery", "Moving", "Cleaning", "Tailoring", "Plumbing", "Web Design", "Tax Consultancy"].map(t => (
                          <button
                            key={t}
                            onClick={() => setCategoryFilters(prev => ({ ...prev, type: t }))}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition ${categoryFilters.type === t ? "bg-orange-500 text-slate-950" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"}`}
                          >
                            {t}
                          </button>
                        ))}
                        {selectedCategory === "Kids & Babies" && ["Stroller", "Baby Toys", "Crib", "Diaper Bag", "Kids Clothes", "Car Seat"].map(t => (
                          <button
                            key={t}
                            onClick={() => setCategoryFilters(prev => ({ ...prev, type: t }))}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition ${categoryFilters.type === t ? "bg-orange-500 text-slate-950" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"}`}
                          >
                            {t}
                          </button>
                        ))}
                        {selectedCategory === "Agriculture & Food" && ["Potatoes", "Honey", "Chicken Feed", "Milking Machine", "Greenhouse Net", "Maize Seeds", "Compost", "Water Pump"].map(t => (
                          <button
                            key={t}
                            onClick={() => setCategoryFilters(prev => ({ ...prev, type: t }))}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition ${categoryFilters.type === t ? "bg-orange-500 text-slate-950" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"}`}
                          >
                            {t}
                          </button>
                        ))}
                        {selectedCategory === "Animals & Pets" && ["Dog", "Cat", "Bird", "Livestock", "Pet Food", "Kennel"].map(t => (
                          <button
                            key={t}
                            onClick={() => setCategoryFilters(prev => ({ ...prev, type: t }))}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition ${categoryFilters.type === t ? "bg-orange-500 text-slate-950" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"}`}
                          >
                            {t}
                          </button>
                        ))}
                        {selectedCategory === "Jobs" && ["CV Writing", "Graphic Designer", "Virtual Assistant", "Driver", "Sales Agent", "Accountant", "Home Tutor"].map(t => (
                          <button
                            key={t}
                            onClick={() => setCategoryFilters(prev => ({ ...prev, type: t }))}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition ${categoryFilters.type === t ? "bg-orange-500 text-slate-950" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"}`}
                          >
                            {t}
                          </button>
                        ))}
                        {selectedCategory === "Business & Industrial" && ["Solar Inverter", "Generator", "CCTV Cameras", "Tool Set", "Drill", "Welding Machine", "Concrete Mixer"].map(t => (
                          <button
                            key={t}
                            onClick={() => setCategoryFilters(prev => ({ ...prev, type: t }))}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition ${categoryFilters.type === t ? "bg-orange-500 text-slate-950" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"}`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* CLASSIC DECK CATALOG GRID */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-xs flex items-center gap-2 uppercase tracking-wider text-slate-400">
                  <Compass className="w-4 h-4 text-orange-500 animate-spin-slow" />
                  Verified Classifieds Deck ({filteredListings.length} ads nearby)
                </h3>
                
                {/* Product view modes toggle (Grid vs. List) */}
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 rounded-lg shrink-0">
                  <button
                    onClick={() => {
                      setProductViewMode("grid");
                      (window as any).triggerMalisafiHaptic?.("light");
                    }}
                    className={`p-1 rounded-md transition ${productViewMode === "grid" ? "bg-orange-500 text-slate-950 shadow-xs" : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`}
                    title="Grid View"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setProductViewMode("list");
                      (window as any).triggerMalisafiHaptic?.("light");
                    }}
                    className={`p-1 rounded-md transition ${productViewMode === "list" ? "bg-orange-500 text-slate-950 shadow-xs" : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`}
                    title="List View"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {filteredListings.length === 0 ? (
                <div className={`border p-12 rounded-2xl text-center text-xs text-slate-500 ${cardClass}`}>
                  No verified items found in this range. Relocate the search coordinates or reset category filters!
                </div>
              ) : (
                <div className="space-y-6">
                  <div className={productViewMode === "grid" ? "grid grid-cols-2 gap-4 md:gap-6" : "flex flex-col gap-3.5"}>
                    {displayedListings.map((l) => (
                      <div 
                        key={l.id}
                        onClick={() => setViewingListing(l)}
                        className={`border rounded-2xl overflow-hidden cursor-pointer transition relative group ${cardClass} ${viewingListing?.id === l.id ? "border-orange-500 ring-1 ring-orange-500/10" : ""} ${productViewMode === "grid" ? "p-3.5 flex flex-col justify-between hover:border-orange-500/40" : "p-3 sm:p-4 hover:border-orange-500/40"}`}
                      >
                        {productViewMode === "grid" ? (
                          /* GRID LAYOUT STYLE */
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleFavorite(l.id);
                              }}
                              className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-orange-500 transition"
                              title="Bookmark item"
                            >
                              <Heart className={`w-3.5 h-3.5 ${favoritesList.some(fav => fav.id === l.id) ? "fill-orange-500 text-orange-500" : ""}`} />
                            </button>

                            <div>
                              <div className="h-36 sm:h-48 md:h-56 rounded-xl overflow-hidden bg-slate-900 mb-3.5 relative">
                                <img src={l.imageUrl} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" referrerPolicy="no-referrer" />
                                <span className="absolute bottom-2 left-2 bg-slate-950/90 text-[8px] font-black text-slate-200 font-mono px-2 py-0.5 rounded-lg border border-slate-800 uppercase tracking-wide">
                                  📍 {l.distanceKm} km
                                </span>
                              </div>
                              
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[8px] font-black text-orange-500 bg-orange-500/5 px-2 py-0.5 rounded-md border border-orange-500/15 uppercase tracking-wide">
                                  {l.category}
                                </span>
                                <div className="flex items-center text-amber-500 gap-0.5">
                                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                  <span className="text-[9px] font-bold">{l.sellerStars || "4.8"}</span>
                                </div>
                              </div>

                              <h4 className="font-extrabold text-xs line-clamp-1 mt-2">{l.title}</h4>
                              <span className="text-sm font-black text-orange-500 block mt-1">KSh {l.price.toLocaleString()}</span>
                            </div>

                            <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-900 flex items-center justify-between text-[10px] text-slate-500 font-medium">
                              <div className="flex flex-col gap-1 min-w-0 flex-1 pr-1">
                                <span className="flex items-center gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                  <span className="truncate max-w-[80px] sm:max-w-[100px] font-bold text-slate-700 dark:text-slate-300">{l.sellerName}</span>
                                </span>
                                <span 
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-500 dark:text-orange-400 border border-orange-500/15 text-[8px] font-black tracking-wider uppercase font-mono w-fit"
                                  title="Seller Trust Score calculated via rating, reviews & identity KYC verification"
                                >
                                  <Award className="w-2.5 h-2.5 text-orange-500 shrink-0" />
                                  <span>{calculateTrustScore(l, currentUser, kycStatus)}% Trust</span>
                                </span>
                              </div>
                              <span className="text-orange-500 font-bold uppercase text-[9px] flex items-center gap-0.5 shrink-0">
                                <span>Details</span>
                                <ChevronRight className="w-3 h-3" />
                              </span>
                            </div>
                          </>
                        ) : (
                          /* LIST LAYOUT STYLE */
                          <div className="flex flex-col sm:flex-row gap-4 w-full items-start sm:items-center">
                            {/* Left: Thumbnail image with badge */}
                            <div className="w-full sm:w-44 h-28 rounded-xl overflow-hidden bg-slate-900 relative shrink-0">
                              <img src={l.imageUrl} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" referrerPolicy="no-referrer" />
                              <span className="absolute bottom-2 left-2 bg-slate-950/90 text-[8px] font-black text-slate-200 font-mono px-2 py-0.5 rounded-lg border border-slate-800 uppercase tracking-wide">
                                📍 {l.distanceKm} km
                              </span>
                            </div>

                            {/* Center: Details */}
                            <div className="flex-1 min-w-0 py-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[8px] font-black text-orange-500 bg-orange-500/5 px-2 py-0.5 rounded-md border border-orange-500/15 uppercase tracking-wide">
                                  {l.category}
                                </span>
                                <div className="flex items-center text-amber-500 gap-0.5">
                                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                  <span className="text-[9px] font-bold">{l.sellerStars || "4.8"}</span>
                                </div>
                                <span 
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-500 dark:text-orange-400 border border-orange-500/15 text-[8px] font-black tracking-wider uppercase font-mono"
                                  title="Seller Trust Score"
                                >
                                  <Award className="w-2.5 h-2.5 text-orange-500 shrink-0" />
                                  <span>{calculateTrustScore(l, currentUser, kycStatus)}% Trust</span>
                                </span>
                              </div>

                              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">{l.title}</h4>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                                {l.description}
                              </p>

                              <div className="flex flex-wrap items-center gap-3 text-[9px] text-slate-500 font-medium">
                                <span className="flex items-center gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                  <span className="font-bold text-slate-700 dark:text-slate-300">{l.sellerName}</span>
                                </span>
                                <span>•</span>
                                <span>📍 {l.locationName}</span>
                              </div>
                            </div>

                            {/* Right: Price & Call-To-Action */}
                            <div className="sm:border-l sm:border-slate-100 sm:dark:border-slate-900 sm:pl-4 py-1 flex sm:flex-col justify-between sm:justify-center items-center sm:items-end w-full sm:w-40 shrink-0 gap-2">
                              <div className="text-left sm:text-right">
                                <span className="text-slate-400 text-[8px] uppercase tracking-wider block">Price</span>
                                <span className="text-sm sm:text-base font-black text-orange-500">KSh {l.price.toLocaleString()}</span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleFavorite(l.id);
                                  }}
                                  className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-orange-500 transition"
                                  title="Bookmark item"
                                >
                                  <Heart className={`w-3.5 h-3.5 ${favoritesList.some(fav => fav.id === l.id) ? "fill-orange-500 text-orange-500" : ""}`} />
                                </button>

                                <span className="px-2.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-slate-950 font-black uppercase text-[9px] rounded-md flex items-center gap-0.5 transition shadow-xs">
                                  <span>Details</span>
                                  <ChevronRight className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Beautiful Pagination component for grid mode */}
                  {productViewMode === "grid" && totalGridPages > 1 && (
                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60 pt-4 mt-2">
                      <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Page <span className="text-orange-500 font-mono">{gridPage}</span> of <span className="font-mono">{totalGridPages}</span>
                        <span className="ml-2 font-normal text-slate-500 font-sans">({filteredListings.length} ads total)</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={gridPage === 1}
                          onClick={() => {
                            setGridPage(prev => Math.max(prev - 1, 1));
                            (window as any).triggerMalisafiHaptic?.("light");
                          }}
                          className={`px-3 py-1.5 rounded-xl border font-black text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            isDarkMode 
                              ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white" 
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <ChevronLeft className="w-3 h-3" />
                          <span>Prev</span>
                        </button>

                        <div className="hidden sm:flex items-center gap-1">
                          {Array.from({ length: totalGridPages }, (_, i) => i + 1).map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => {
                                setGridPage(p);
                                (window as any).triggerMalisafiHaptic?.("light");
                              }}
                              className={`w-7 h-7 rounded-lg text-[9px] font-mono font-black transition-all cursor-pointer ${
                                gridPage === p 
                                  ? "bg-orange-500 text-slate-950 shadow-sm" 
                                  : isDarkMode
                                    ? "bg-slate-900 text-slate-400 hover:bg-slate-800"
                                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              {p}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          disabled={gridPage === totalGridPages}
                          onClick={() => {
                            setGridPage(prev => Math.min(prev + 1, totalGridPages));
                            (window as any).triggerMalisafiHaptic?.("light");
                          }}
                          className={`px-3 py-1.5 rounded-xl border font-black text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            isDarkMode 
                              ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white" 
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <span>Next</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: GEOGRAPHICAL INTERACTIVE MAP & DETAILS PANEL */}
        {activeTab === "msp" && (
          <div className="space-y-6">
            
            {/* Range & Search controls */}
            <div className={`border p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 ${cardClass}`}>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-orange-500 animate-bounce" />
                <div>
                  <h2 className="font-extrabold text-xs uppercase tracking-wider">Kenya Map Grid Finder</h2>
                  <p className="text-[9px] text-slate-500">Radius: <strong className="text-orange-500">{searchRadius} km</strong></p>
                </div>
              </div>

              {/* Inline Search Input for Map */}
              <div className="flex-1 w-full max-w-sm">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Type keywords (e.g. 'phone', 'sofa', 'car') to plot..." 
                    value={aiSearchQuery}
                    onChange={(e) => setAiSearchQuery(e.target.value)}
                    className={`w-full text-xs font-semibold pl-9 pr-8 py-2 rounded-xl border focus:outline-none focus:ring-1 focus:ring-orange-500/30 ${isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-slate-100 border-slate-200 text-slate-800"}`}
                  />
                  {aiSearchQuery && (
                    <button 
                      onClick={() => setAiSearchQuery("")}
                      className="absolute right-3 top-2 text-[9px] font-black uppercase text-slate-500 hover:text-orange-500"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="w-full md:w-44 flex items-center gap-3">
                <span className="text-[10px] font-mono text-slate-400">10km</span>
                <input 
                  type="range" 
                  min="10" 
                  max="800" 
                  value={searchRadius} 
                  onChange={(e) => setSearchRadius(parseInt(e.target.value))}
                  className="w-full flex-1 accent-orange-500 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer" 
                />
                <span className="text-[10px] font-mono text-slate-400">800km</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Map block */}
              <div className={`lg:col-span-7 border rounded-2xl p-4 shadow-xl flex flex-col h-[400px] ${cardClass}`}>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-extrabold text-xs flex items-center gap-2 uppercase tracking-wider">
                    <Map className="w-4 h-4 text-orange-500 animate-pulse" />
                    Geographical Neighborhood Grid Map
                  </h3>
                  <span className="text-[8px] text-slate-500 font-mono">CLICK MAP TO PINPOINT</span>
                </div>

                <div className="flex-1 bg-slate-900 rounded-xl relative overflow-hidden border border-slate-800 flex items-center justify-center min-h-[320px]">
                  <LeafletMap
                    userLocation={userLocation}
                    searchRadius={searchRadius}
                    mapGridListings={mapGridListings}
                    selectedListing={selectedListing}
                    onSelectListing={(l) => {
                      setSelectedListing(l);
                      setViewingListing(l);
                      showToast(`Inspecting: ${l.title}`);
                    }}
                    onMapClick={(lat, lng) => {
                      setMapCursorLoc({ lat, lng });
                      setUserLocation({ lat, lng });
                      showToast(`Search relocated: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
                    }}
                  />

                  {/* Overlay warning if search is empty */}
                  {!isSearchActive && (
                    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 space-y-3 z-10">
                      <div className="w-12 h-12 rounded-full bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                        <Search className="w-5 h-5 text-orange-400 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-100">Map Grid Inactive</h4>
                        <p className="text-[10px] text-slate-400 max-w-xs mt-1.5 leading-relaxed">
                          Malisafi maps items strictly per search. Type a search term in the box above (e.g. <strong>"phone"</strong>, <strong>"sofa"</strong>, <strong>"car"</strong>) to plot verified active deals on the coordinates grid.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar detail HUD */}
              <div className={`lg:col-span-5 border rounded-2xl p-5 shadow-xl flex flex-col justify-between h-[400px] ${cardClass}`}>
                {isSearchActive && selectedListing && mapGridListings.some(item => item.id === selectedListing.id) ? (
                  <div className="flex-1 flex flex-col justify-between overflow-y-auto">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-2">
                        <span className="text-[8px] font-mono font-black text-orange-500 bg-orange-500/5 px-2 py-0.5 rounded-full border border-orange-500/10 uppercase">
                          📍 {selectedListing.distanceKm} km away
                        </span>
                      </div>

                      <div className="h-28 rounded-xl bg-slate-900 overflow-hidden relative border border-slate-800">
                        <img src={selectedListing.imageUrl} alt={selectedListing.title} className="w-full h-full object-cover" />
                      </div>

                      <h4 className="font-extrabold text-xs line-clamp-1">{selectedListing.title}</h4>
                      <p className="text-xs font-black text-orange-500">KSh {selectedListing.price.toLocaleString()}</p>
                      <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{selectedListing.description}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-900 mt-3.5 flex gap-2">
                      <button
                        onClick={() => {
                          setActiveChatSeller(selectedListing.sellerName);
                          setIsInboxOpen(true);
                        }}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-250 dark:border-slate-800 text-xs font-bold py-2 rounded-xl transition"
                      >
                        Send Message
                      </button>
                      <button
                        onClick={() => startEscrowFlow(selectedListing)}
                        className="flex-1 bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-xs py-2 rounded-xl transition flex items-center justify-center gap-1.5 shadow"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Lock Escrow</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-2">
                    <Compass className="w-10 h-10 text-slate-300 dark:text-slate-700 animate-bounce" />
                    <h4 className="font-extrabold text-xs text-slate-400">
                      {!isSearchActive ? "Awaiting Search Query" : "Select a Map Coordinates Pin"}
                    </h4>
                    <p className="text-[10px] text-slate-500 max-w-[200px]">
                      {!isSearchActive 
                        ? "Plots are hidden. Type a keyword above first to show active geographic matches."
                        : "Click on any active coordinate pin on the map to inspect prices and escrow status."}
                    </p>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* TAB 3: FAVORITES TAB */}
        {activeTab === "favorites" && (
          <FavoritesTab 
            favoritesList={favoritesList}
            handleToggleFavorite={handleToggleFavorite}
            setSelectedListing={(item) => {
              setSelectedListing(item);
              setViewingListing(item);
            }}
            setActiveTab={setActiveTab}
            getTrustScore={(l) => calculateTrustScore(l, currentUser, kycStatus)}
          />
        )}

        {/* TAB 4: SELL AD CREATION FORM */}
        {activeTab === "sell" && (
          <div className="max-w-3xl mx-auto space-y-6">
            
            {kycStatus !== "VERIFIED" ? (
              <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex items-center justify-between gap-3">
                <p className="text-[10px] text-slate-500 leading-normal flex-1">
                  ⚠️ <strong>KYC ID Verification Recommended:</strong> To access premium safe escrow checkouts and receive the verified shield badge, complete your document scan.
                </p>
                <button 
                  onClick={() => setActiveTab("profile")}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[9px] px-3.5 py-1.5 rounded-lg transition"
                >
                  Verify Now
                </button>
              </div>
            ) : (
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <div>
                  <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider">KYC Compliance Verified</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Your classified listing will automatically showcase the verified trade shield badge.</p>
                </div>
              </div>
            )}

            <div className={`border p-6 rounded-2xl shadow-xl ${cardClass}`}>
              <div className="border-b border-slate-100 dark:border-slate-900 pb-3 mb-4.5">
                <h2 className="text-base font-black flex items-center gap-1.5 uppercase tracking-wider">
                  <Plus className="w-5 h-5 text-orange-500" />
                  Publish Verified Geo-Classified Ad
                </h2>
                <p className="text-[9px] text-slate-500 uppercase tracking-wider mt-0.5">Protected by automated Gemini Optimization</p>
              </div>

              <form onSubmit={handlePublishListing} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider mb-1 text-slate-500">Ad Title</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="e.g. Chesterfield Leather Sofa Set" 
                        value={formTitle}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        className={`w-full rounded-xl pl-4 pr-24 py-2.5 text-xs focus:outline-none ${inputBgClass}`}
                        required
                      />
                      <button 
                        type="button"
                        onClick={handleAiAutoFill}
                        disabled={isAiGenerating}
                        className="absolute right-1.5 top-1.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-slate-950 font-black text-[9px] px-2.5 py-1.5 rounded-lg transition shadow"
                      >
                        {isAiGenerating ? "Thinking..." : "AI AutoFill"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider mb-1 text-slate-500">Condition</label>
                    <select 
                      value={formCondition}
                      onChange={(e) => setFormCondition(e.target.value)}
                      className={`w-full rounded-xl px-4 py-2.5 text-xs focus:outline-none ${inputBgClass}`}
                    >
                      <option>Used</option>
                      <option>Brand New</option>
                      <option>Refurbished</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider mb-1 text-slate-500">Category Selection</label>
                    <select 
                      value={formCategory}
                      onChange={(e) => {
                        setFormCategory(e.target.value);
                        setFormSubcategory("");
                      }}
                      className={`w-full rounded-xl px-4 py-2.5 text-xs focus:outline-none ${inputBgClass}`}
                    >
                      <option>Vehicles</option>
                      <option>Property</option>
                      <option>Phones & Tablets</option>
                      <option>Electronics</option>
                      <option>Home, Furniture & Appliances</option>
                      <option>Health & Beauty</option>
                      <option>Fashion</option>
                      <option>Sports, Arts & Outdoors</option>
                      <option>Services</option>
                      <option>Jobs</option>
                      <option>Business & Industrial</option>
                      <option>Animals & Pets</option>
                      <option>Kids & Babies</option>
                      <option>Agriculture & Food</option>
                      <option>Free Stuff</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider mb-1 text-slate-500">Selling Price (KSh)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 135000" 
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className={`w-full rounded-xl px-4 py-2.5 text-xs focus:outline-none ${inputBgClass}`}
                      required
                    />
                  </div>
                </div>

                {/* DYNAMIC SUBCATEGORY SELECTION PANEL FOR THE SELL FORM */}
                {formCategory && (
                  (() => {
                    const activeCatData = CATEGORIES.find(
                      c => c.name.toLowerCase() === formCategory.toLowerCase()
                    );
                    if (!activeCatData) return null;
                    return (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="p-4 rounded-xl border border-orange-500/10 bg-slate-950/40 backdrop-blur space-y-3"
                      >
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/40 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">✦</span>
                            <div>
                              <span className="block text-[10px] font-black uppercase tracking-wider text-slate-200">
                                Select Subcategory for {formCategory} (Mandatory)
                              </span>
                              <p className="text-[8px] text-slate-500 uppercase tracking-wider">
                                Choose the matching segment to optimize search relevance
                              </p>
                            </div>
                          </div>
                          {formSubcategory && (
                            <span className="bg-orange-500/15 text-orange-400 text-[8px] font-black px-2.5 py-1 rounded border border-orange-500/10 uppercase tracking-widest animate-pulse">
                              Active: {formSubcategory}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {activeCatData.sub.map((sub) => {
                            const isSelected = formSubcategory === sub;
                            return (
                              <button
                                type="button"
                                key={sub}
                                onClick={() => {
                                  setFormSubcategory(sub);
                                  showToast(`Selected Category: ${sub}`);
                                }}
                                className={`px-3 py-2 rounded-xl text-[9px] font-bold uppercase tracking-wider transition duration-250 hover:scale-[1.02] active:scale-[0.98] ${
                                  isSelected
                                    ? "bg-orange-500 text-slate-950 shadow-md font-black border border-orange-400"
                                    : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                                }`}
                              >
                                {sub}
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    );
                  })()
                )}

                {/* 1. SELLER KYC COMPLIANCE VERIFICATION CHECK AND REAL-TIME TRIGGER */}
                {(() => {
                  const priceVal = parseFloat(formPrice) || 0;
                  const isKycRequired = formCategory === "Vehicles" || formCategory === "Property" || priceVal >= 200000;
                  
                  if (!isKycRequired) return null;

                  return (
                    <div className="p-4 rounded-xl border transition-all duration-300 bg-slate-950/40 border-slate-800">
                      <div className="flex items-start gap-3">
                        <ShieldAlert className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                        <div className="flex-1 space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase text-orange-500 tracking-wider">
                              Malisafi Anti-Fraud KYC Protocol
                            </span>
                            <span className="bg-orange-500/10 text-orange-400 text-[8px] font-black px-2 py-0.5 rounded border border-orange-500/10 uppercase tracking-widest">
                              MANDATORY FOR THIS AD
                            </span>
                          </div>
                          <h4 className="text-xs font-black text-slate-200 uppercase tracking-wide">
                            Identity Verification Required
                          </h4>
                          <p className="text-[10px] text-slate-400 leading-relaxed">
                            To list a vehicle, housing property, or any asset valued at KSh 200,000 or above, Kenyan regulations and Malisafi's trust engine require verified national identification before publishing.
                          </p>

                          {kycStatus === "VERIFIED" ? (
                            <div className="mt-3 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-lg flex items-center gap-2">
                              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide">
                                Status Verified! You are fully compliant and authorized to post.
                              </span>
                            </div>
                          ) : kycStatus === "SCANNING" ? (
                            <div className="mt-3 bg-slate-900 border border-slate-800 px-4 py-3 rounded-lg flex flex-col items-center justify-center gap-2 text-center">
                              <div className="h-2.5 w-full bg-slate-850 rounded-full overflow-hidden relative">
                                <div className="absolute inset-y-0 bg-orange-500 animate-pulse w-2/3 rounded-full" />
                              </div>
                              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest animate-pulse mt-1">
                                Scanning National Document Registry... Please Wait...
                              </span>
                            </div>
                          ) : (
                            <div className="mt-3 bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-lg space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[9px] font-mono text-amber-500 font-bold uppercase tracking-wider">
                                  Current Status: UNVERIFIED
                                </span>
                                <span className="text-[8px] text-slate-400 uppercase">
                                  Takes only 2 seconds
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={handleKycScan}
                                className="w-full bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-[10px] py-2 px-4 rounded-lg uppercase tracking-wider transition shadow flex items-center justify-center gap-1.5"
                              >
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Run Instant KYC Document Scan Now
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 2. REAL-TIME CAMERA PHOTO CAPTURE MODULE */}
                <div className="p-4 rounded-xl border bg-slate-950/20 border-slate-200 dark:border-slate-850 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-2">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500">
                        Product Photo Captures (Mandatory)
                      </label>
                      <p className="text-[8px] text-slate-400 uppercase tracking-wide mt-0.5">
                        Real-time camera captures only • Gallery uploads strictly disabled
                      </p>
                    </div>
                    {formImgUrls.length > 0 && (
                      <span className="bg-orange-500/15 text-orange-500 text-[8px] font-black px-2 py-0.5 rounded border border-orange-500/10 uppercase tracking-widest">
                        {formImgUrls.length} Captured
                      </span>
                    )}
                  </div>

                  {/* Hidden native input for mobile device camera opening directly */}
                  <input 
                    type="file" 
                    accept="image/*" 
                    capture="environment" 
                    id="camera-file-input" 
                    className="hidden" 
                    onChange={handleNativeCameraCapture} 
                  />

                  {isCameraActive ? (
                    <div className="space-y-3">
                      {/* Live camera stream view */}
                      <div className="relative h-60 rounded-xl overflow-hidden bg-slate-950 border border-slate-850 flex items-center justify-center">
                        <video 
                          ref={videoRef} 
                          className="w-full h-full object-cover" 
                          playsInline 
                          muted 
                        />
                        <div className="absolute top-2 left-2 bg-slate-900/90 border border-slate-800 text-orange-500 text-[8px] font-mono px-2 py-0.5 rounded uppercase tracking-widest animate-pulse">
                          ● Live In-App Camera Feed
                        </div>
                        {cameraError && (
                          <div className="absolute inset-0 bg-slate-950/95 p-4 flex flex-col items-center justify-center text-center space-y-2 z-10">
                            <ShieldAlert className="w-8 h-8 text-orange-500" />
                            <p className="text-[10px] text-slate-400 max-w-xs">{cameraError}</p>
                            <button
                              type="button"
                              onClick={() => {
                                stopInAppCamera();
                                document.getElementById("camera-file-input")?.click();
                              }}
                              className="bg-orange-500 text-slate-950 font-black text-[9px] px-3 py-1.5 rounded-lg uppercase tracking-wider"
                            >
                              Use Hardware Camera Fallback
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={stopInAppCamera}
                          className="bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 font-bold text-[10px] px-3.5 py-1.5 rounded-lg uppercase tracking-wider transition"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={captureSnapshot}
                          className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-[10px] px-4 py-1.5 rounded-lg uppercase tracking-wider transition shadow flex items-center gap-1.5"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          Capture Snapshot
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {formImgUrls.length > 0 ? (
                        <div className="grid grid-cols-4 gap-2 pb-1.5">
                          {formImgUrls.map((img, idx) => (
                            <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-slate-800 bg-slate-900 group">
                              <img src={img} alt={`Capture ${idx + 1}`} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => removeCapturedPhoto(idx)}
                                className="absolute top-1 right-1 bg-slate-950/95 text-slate-400 hover:text-orange-500 p-1 rounded-full border border-slate-850 transition opacity-90 hover:scale-110"
                                title="Remove photo"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                              <span className="absolute bottom-1 left-1 bg-slate-950/80 text-[8px] font-mono text-slate-400 px-1 rounded">
                                #{idx + 1}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="h-28 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-850 flex flex-col items-center justify-center text-center p-4 bg-slate-100/30 dark:bg-slate-900/10">
                          <Camera className="w-6 h-6 text-slate-400 dark:text-slate-600 mb-1.5" />
                          <p className="text-[10px] text-slate-500 font-black uppercase tracking-wider leading-none">
                            No Product Photos Captured Yet
                          </p>
                          <p className="text-[9px] text-slate-400 mt-1 max-w-xs">
                            At least 1 direct camera snapshot is required to post your classified listing.
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 items-center justify-between">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={startInAppCamera}
                            className="bg-slate-900 hover:bg-orange-500 hover:text-slate-950 text-slate-200 border border-slate-800 font-bold text-[10px] px-3.5 py-1.5 rounded-lg uppercase tracking-wider transition flex items-center gap-1.5"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            Open In-App Camera
                          </button>

                          <button
                            type="button"
                            onClick={() => document.getElementById("camera-file-input")?.click()}
                            className="bg-slate-900 hover:bg-orange-500 hover:text-slate-950 text-slate-200 border border-slate-800 font-bold text-[10px] px-3.5 py-1.5 rounded-lg uppercase tracking-wider transition flex items-center gap-1.5"
                          >
                            <Smartphone className="w-3.5 h-3.5" />
                            Capture with Device Camera
                          </button>
                        </div>

                        {/* Geospatial GPS Location tag displayed in-line */}
                        <div className="bg-slate-100/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-850 px-2.5 py-1.5 rounded-lg flex items-center gap-2 h-7">
                          <span className="flex h-1.5 w-1.5 relative shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                          </span>
                          <span className="text-[7px] font-black uppercase tracking-widest text-slate-400">GPS SENSED</span>
                          <span className="text-[8px] font-mono font-bold text-slate-500 dark:text-slate-400 leading-none">
                            {parseFloat(formLat).toFixed(4)}, {parseFloat(formLng).toFixed(4)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider mb-1 text-slate-500">Product Description (Gemini Optimized)</label>
                  <textarea 
                    placeholder="Provide details of your product..." 
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className={`w-full rounded-xl p-3.5 text-xs h-24 resize-none focus:outline-none ${inputBgClass}`}
                    required
                  />
                </div>

                {aiTidbit && (
                  <div className="bg-orange-500/5 border border-orange-500/10 p-3.5 rounded-xl flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-orange-500 shrink-0" />
                    <p className="text-[9px] text-slate-500">AI Safety Audit: {aiTidbit}</p>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button 
                    type="submit"
                    className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-black px-6 py-2.5 rounded-xl transition shadow flex items-center gap-1.5 text-xs"
                  >
                    <span>Publish Classified Ad</span>
                  </button>
                </div>
              </form>
            </div>

          </div>
        )}

        {/* TAB 5: PROFILE AUTH / DETAILS / COMPLIANCE SCANNER */}
        {activeTab === "profile" && (
          <ProfileTab 
            currentUser={currentUser}
            token={token}
            authMode={authMode}
            setAuthMode={setAuthMode}
            authEmail={authEmail}
            setAuthEmail={setAuthEmail}
            authPassword={authPassword}
            setAuthPassword={setAuthPassword}
            authFullName={authFullName}
            setAuthFullName={setAuthFullName}
            authPhone={authPhone}
            setAuthPhone={setAuthPhone}
            authBio={authBio}
            setAuthBio={setAuthBio}
            authWallet={authWallet}
            setAuthWallet={setAuthWallet}
            isAuthLoading={isAuthLoading}
            handleLogin={handleLogin}
            handleRegister={handleRegister}
            handleLogout={handleLogout}
            editFullName={editFullName}
            setEditFullName={setEditFullName}
            editEmail={editEmail}
            setEditEmail={setEditEmail}
            editPhone={editPhone}
            setEditPhone={setEditPhone}
            editBio={editBio}
            setEditBio={setEditBio}
            editWallet={editWallet}
            setEditWallet={setEditWallet}
            editWhatsapp={editWhatsapp}
            setEditWhatsapp={setEditWhatsapp}
            editTiktok={editTiktok}
            setEditTiktok={setEditTiktok}
            editFacebook={editFacebook}
            setEditFacebook={setEditFacebook}
            editInstagram={editInstagram}
            setEditInstagram={setEditInstagram}
            editTwitter={editTwitter}
            setEditTwitter={setEditTwitter}
            handleUpdateProfile={handleUpdateProfile}
            kycStatus={kycStatus === "UNVERIFIED" ? "UNVERIFIED" : kycStatus === "SCANNING" ? "SCANNING" : "VERIFIED"}
            kycResult={kycResult}
            handleKycScan={handleKycScan}
            chatbotMessages={chatbotMessages}
            chatbotInput={chatbotInput}
            setChatbotInput={setChatbotInput}
            isChatbotLoading={isChatbotLoading}
            handleSendChatbotMessage={handleSendChatbotMessage}
            showToast={showToast}
            setToken={setToken}
            setCurrentUser={setCurrentUser}
            setActiveTab={setActiveTab}
          />
        )}

      </main>

      {/* DETAILED AD VIEW MODAL / OVERLAY DIALOG */}
      <AnimatePresence>
        {viewingListing && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 font-sans">
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setViewingListing(null)} />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`relative rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh] border ${cardClass}`}
            >
              {/* Header */}
              <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-900 bg-slate-50 dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-orange-500" />
                  <div>
                    <h3 className="font-extrabold text-xs uppercase tracking-wider">Verified Ad Specs</h3>
                    <p className="text-[8px] text-slate-500 font-mono uppercase">ID Verification Completed</p>
                  </div>
                </div>
                <button 
                  onClick={() => setViewingListing(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-200 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Main Contents Scroll Area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Visual Cover details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Image Area with Carousel */}
                  <div className="h-56 sm:h-64 rounded-xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800 relative group flex flex-col justify-between">
                    {/* Carousel Images with absolute transitions */}
                    <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-slate-950">
                      {(() => {
                        const images = viewingListing.imageUrls && viewingListing.imageUrls.length > 0
                          ? viewingListing.imageUrls
                          : [viewingListing.imageUrl];
                        const currentImg = images[currentImageIndex % images.length] || viewingListing.imageUrl;
                        return (
                          <div 
                            className="relative w-full h-full cursor-zoom-in select-none" 
                            onClick={() => setIsLightboxOpen(true)}
                            onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
                            onTouchEnd={(e) => {
                              if (touchStartX === null) return;
                              const touchEndX = e.changedTouches[0].clientX;
                              const diffX = touchStartX - touchEndX;
                              if (Math.abs(diffX) > 40) {
                                e.preventDefault();
                                if (diffX > 0) {
                                  setCurrentImageIndex((prev) => (prev + 1) % images.length);
                                } else {
                                  setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
                                }
                              }
                              setTouchStartX(null);
                            }}
                          >
                            <motion.img
                              key={currentImageIndex}
                              src={currentImg}
                              alt={`${viewingListing.title} - Image ${currentImageIndex + 1}`}
                              initial={{ opacity: 0, scale: 0.98 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.98 }}
                              transition={{ duration: 0.3 }}
                              className="w-full h-full object-cover select-none"
                            />
                            
                            {/* Hover Zoom overlay indicator */}
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition duration-300">
                              <span className="bg-slate-950/80 text-[10px] font-bold text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 border border-slate-800">
                                <Search className="w-3.5 h-3.5 text-orange-500" />
                                Click to Zoom
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Top bar with total image count indicator and camera-capture tag if applicable */}
                    <div className="absolute top-2 left-2 right-2 flex justify-between items-center z-10 pointer-events-none">
                      {viewingListing.imageUrls && viewingListing.imageUrls.length > 1 ? (
                        <span className="bg-slate-950/85 backdrop-blur-xs text-[9px] font-bold text-slate-300 px-2 py-1 rounded-md uppercase tracking-wider border border-slate-850">
                          {currentImageIndex + 1} / {viewingListing.imageUrls.length}
                        </span>
                      ) : <span />}
                      {viewingListing.isCameraCaptured && (
                        <span className="bg-orange-500 text-slate-950 text-[8px] font-black px-2 py-1 rounded-md uppercase tracking-wider">
                          ★ CAMERA CAPTURED
                        </span>
                      )}
                    </div>

                    {/* Navigation Chevrons */}
                    {(() => {
                      const images = viewingListing.imageUrls && viewingListing.imageUrls.length > 0
                        ? viewingListing.imageUrls
                        : [viewingListing.imageUrl];
                      if (images.length <= 1) return null;
                      
                      return (
                        <>
                          {/* Left Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
                            }}
                            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-slate-950/75 hover:bg-orange-500 hover:text-slate-950 p-1.5 rounded-full text-slate-200 transition opacity-0 group-hover:opacity-100 focus:opacity-100 shadow-md border border-slate-850 cursor-pointer"
                            aria-label="Previous Image"
                          >
                            <ChevronRight className="w-4 h-4 rotate-180" />
                          </button>

                          {/* Right Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentImageIndex((prev) => (prev + 1) % images.length);
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-slate-950/75 hover:bg-orange-500 hover:text-slate-950 p-1.5 rounded-full text-slate-200 transition opacity-0 group-hover:opacity-100 focus:opacity-100 shadow-md border border-slate-850 cursor-pointer"
                            aria-label="Next Image"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </>
                      );
                    })()}

                    {/* Price Tag & Pagination Dots */}
                    <div className="absolute bottom-2 left-2 right-2 flex justify-between items-end z-10 pointer-events-none">
                      <span className="bg-slate-950/90 text-[9px] font-black text-orange-500 px-2 py-1 rounded-lg uppercase tracking-wider border border-slate-800">
                        KSh {viewingListing.price.toLocaleString()}
                      </span>
                      
                      {/* Carousel Pagination Dots */}
                      {(() => {
                        const images = viewingListing.imageUrls && viewingListing.imageUrls.length > 0
                          ? viewingListing.imageUrls
                          : [viewingListing.imageUrl];
                        if (images.length <= 1) return null;
                        return (
                          <div className="flex gap-1 bg-slate-950/80 p-1 rounded-full border border-slate-800 backdrop-blur-xs pointer-events-auto">
                            {images.map((_, dotIdx) => (
                              <button
                                key={dotIdx}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCurrentImageIndex(dotIdx);
                                }}
                                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                  dotIdx === currentImageIndex % images.length
                                    ? "bg-orange-500 scale-125"
                                    : "bg-slate-500 hover:bg-slate-300"
                                }`}
                                aria-label={`Go to slide ${dotIdx + 1}`}
                              />
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="text-[8px] font-black text-orange-500 bg-orange-500/5 px-2 py-0.5 rounded border border-orange-500/10 uppercase tracking-widest block w-max">
                        {viewingListing.category}
                      </span>
                      <h2 className="text-sm font-black tracking-tight leading-tight">{viewingListing.title}</h2>
                      <p className="text-[11px] text-slate-400 leading-relaxed max-h-24 overflow-y-auto pr-1">
                        {viewingListing.description}
                      </p>
                    </div>

                    {/* Thumbnail slider for other images */}
                    {(() => {
                      const images = viewingListing.imageUrls && viewingListing.imageUrls.length > 0
                        ? viewingListing.imageUrls
                        : [viewingListing.imageUrl];
                      if (images.length <= 1) return null;
                      return (
                        <div className="pt-1.5 border-t border-slate-100 dark:border-slate-900">
                          <span className="text-[8px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                            Available Photos ({images.length})
                          </span>
                          <div className="flex gap-1.5 overflow-x-auto pb-1">
                            {images.map((img, thumbIdx) => (
                              <button
                                key={thumbIdx}
                                type="button"
                                onClick={() => setCurrentImageIndex(thumbIdx)}
                                className={`w-10 h-10 rounded-md overflow-hidden border-2 transition shrink-0 cursor-pointer ${
                                  thumbIdx === currentImageIndex % images.length
                                    ? "border-orange-500 scale-95"
                                    : "border-transparent hover:border-slate-400"
                                }`}
                              >
                                <img src={img} alt="" className="w-full h-full object-cover" />
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* JIJI-STYLE SPECIFICATIONS DETAIL SECTION */}
                {(viewingListing.brand || viewingListing.ram || viewingListing.storage || viewingListing.processor || viewingListing.condition || viewingListing.transmission || viewingListing.material || viewingListing.gender || viewingListing.type) && (
                  <div className="bg-slate-50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-800/60 p-4 rounded-xl space-y-2.5">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Product Verified Specifications
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {viewingListing.brand && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">Brand / Make</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.brand}</span>
                        </div>
                      )}
                      {viewingListing.condition && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">Condition</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.condition}</span>
                        </div>
                      )}
                      {viewingListing.ram && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">RAM size</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.ram}</span>
                        </div>
                      )}
                      {viewingListing.storage && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">Storage</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.storage}</span>
                        </div>
                      )}
                      {viewingListing.processor && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">Processor</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.processor}</span>
                        </div>
                      )}
                      {viewingListing.transmission && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">Transmission</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.transmission}</span>
                        </div>
                      )}
                      {viewingListing.year && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">Year</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.year}</span>
                        </div>
                      )}
                      {viewingListing.fuelType && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">Fuel Type</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.fuelType}</span>
                        </div>
                      )}
                      {viewingListing.material && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">Material</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.material}</span>
                        </div>
                      )}
                      {viewingListing.gender && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">Gender</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.gender}</span>
                        </div>
                      )}
                      {viewingListing.type && (
                        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-2 rounded-lg">
                          <span className="text-[8px] font-black uppercase text-slate-500 block">Item Sub-Type</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{viewingListing.type}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* SHARE LISTING & QR CODE CARD PANEL */}
                <AnimatePresence>
                  {isSharing && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/15 p-4 rounded-xl space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-[10px] font-black uppercase tracking-wider text-orange-500 flex items-center gap-1.5">
                            <QrCode className="w-4 h-4" />
                            <span>Share Verification & Product Link QR</span>
                          </h4>
                          <span className="text-[8px] font-mono font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                            ACTIVE DEEP LINK
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-5">
                          {/* QR Image Frame */}
                          <div className="relative bg-slate-950 p-3.5 rounded-xl border border-slate-800 shrink-0 shadow-inner group">
                            <img 
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(`${window.location.origin}${window.location.pathname}?listing=${viewingListing.id}`)}&color=f97316&bgcolor=020617`}
                              alt="Scan QR code for Listing Link"
                              className="w-28 h-28 object-contain rounded"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute -inset-0.5 bg-orange-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition duration-500 -z-10" />
                          </div>

                          {/* Share instructions & link box */}
                          <div className="flex-1 space-y-3 w-full text-center sm:text-left">
                            <p className="text-[11px] text-slate-400 leading-normal">
                              Buyers can scan this custom secure QR code with their mobile device camera to load this verified listing instantly and initiate secure escrow contracts.
                            </p>

                            <div className="space-y-1">
                              <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 font-mono block">Direct Ad URL:</span>
                              <div className="flex items-center gap-1.5">
                                <input 
                                  type="text" 
                                  readOnly 
                                  value={`${window.location.origin}${window.location.pathname}?listing=${viewingListing.id}`}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[10px] font-mono text-slate-400 select-all focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const shareUrl = `${window.location.origin}${window.location.pathname}?listing=${viewingListing.id}`;
                                    navigator.clipboard.writeText(shareUrl);
                                    setLinkCopied(true);
                                    if ((window as any).triggerMalisafiHaptic) {
                                      (window as any).triggerMalisafiHaptic("success");
                                    }
                                    showToast("Copied listing link!");
                                    setTimeout(() => setLinkCopied(false), 2000);
                                  }}
                                  className="bg-orange-500 hover:bg-orange-600 text-slate-950 p-2 rounded-lg transition shrink-0 flex items-center justify-center min-w-[36px] h-[30px]"
                                  title="Copy URL to clipboard"
                                >
                                  {linkCopied ? (
                                    <span className="text-[9px] font-black px-1 font-mono">COPIED</span>
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Seller & Verification block */}
                <div className="bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-850 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5">
                  <div>
                    <div className="flex items-center gap-3">
                      <div 
                        onClick={() => {
                          setSelectedSellerName(viewingListing.sellerName);
                          setIsSellerProfileOpen(true);
                          if ((window as any).triggerMalisafiHaptic) {
                            (window as any).triggerMalisafiHaptic("light");
                          }
                        }}
                        className="w-9 h-9 rounded-full bg-orange-500 hover:bg-orange-600 transition flex items-center justify-center font-black text-slate-950 text-sm shadow-sm shrink-0 cursor-pointer relative group/avatar"
                        title="Click to view seller profile"
                      >
                        {viewingListing.sellerName.charAt(0).toUpperCase()}
                        <div className="absolute -inset-1 rounded-full border border-orange-500/30 scale-100 group-hover/avatar:scale-110 opacity-0 group-hover/avatar:opacity-100 transition duration-300" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-black text-slate-800 dark:text-slate-200 leading-none">{viewingListing.sellerName}</span>
                          <span 
                            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20 text-[8px] font-extrabold font-mono uppercase tracking-wide cursor-help"
                            title="Malisafi algorithmic Trust Score incorporating KYC verified status, customer stars, and review comments history."
                          >
                            <Award className="w-2.5 h-2.5" />
                            {calculateTrustScore(viewingListing, currentUser, kycStatus)}% Trust Score
                          </span>

                          <button
                            id="view-seller-profile-btn"
                            onClick={() => {
                              setSelectedSellerName(viewingListing.sellerName);
                              setIsSellerProfileOpen(true);
                              if ((window as any).triggerMalisafiHaptic) {
                                (window as any).triggerMalisafiHaptic("light");
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[8px] font-black text-orange-500 bg-orange-500/10 hover:bg-orange-500/15 border border-orange-500/25 rounded-lg transition-all duration-200 cursor-pointer uppercase tracking-wider hover:border-orange-500/40"
                          >
                            View Profile ✦
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[8px] font-mono font-bold text-orange-500 uppercase tracking-wider bg-orange-500/5 px-1.5 py-0.5 rounded border border-orange-500/10">
                            {viewingListing.sellerLevel || "Silver Verified"}
                          </span>
                          <span className="text-[8px] font-mono font-semibold text-slate-400">
                            Verified KYC: {(() => {
                              const isCurrentUser = currentUser && (
                                viewingListing.sellerName === "You" || 
                                viewingListing.sellerName?.toLowerCase() === currentUser.fullName?.split(" ")[0]?.toLowerCase()
                              );
                              let isKycVerified = false;
                              if (isCurrentUser) {
                                isKycVerified = currentUser?.verified || kycStatus === "VERIFIED";
                              } else {
                                isKycVerified = !!(
                                  viewingListing.highValueKycVerified ||
                                  viewingListing.sellerLevel?.toLowerCase().includes("verified") ||
                                  viewingListing.sellerLevel?.toLowerCase().includes("arbitrated") ||
                                  viewingListing.sellerLevel?.toLowerCase().includes("merchant")
                                );
                              }
                              return isKycVerified ? "APPROVED ✓" : "PENDING 🔒";
                            })()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end text-left sm:text-right">
                    <span className="text-[8px] text-slate-500 font-bold uppercase block">Seller Reputation</span>
                    <div className="flex items-center text-amber-500 gap-0.5 mt-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      ))}
                      <span className="text-[10px] font-bold text-slate-500 ml-1">({viewingListing.sellerStars || "4.8"})</span>
                    </div>
                  </div>
                </div>

                {/* Seller Contacts & Social Media Links */}
                {(viewingListing.sellerPhone || viewingListing.sellerEmail || viewingListing.sellerWhatsapp || viewingListing.sellerTiktok || viewingListing.sellerFacebook || viewingListing.sellerInstagram || viewingListing.sellerTwitter) && (
                  <div className="bg-slate-50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-800/60 p-4 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-orange-500" />
                        <span>Seller Verified Contact & Social Links</span>
                      </h4>
                      <span className="text-[8px] font-mono font-black bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        KYC VERIFIED PHONE ✓
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap gap-2.5">
                      {viewingListing.sellerPhone && (
                        <div className="flex items-center gap-2 bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/15 px-3 py-2 rounded-xl text-xs flex-1 sm:flex-initial">
                          <Phone className="w-3.5 h-3.5 text-orange-500 animate-pulse shrink-0" />
                          <div className="flex flex-col min-w-0">
                            <span className="text-[8px] font-black uppercase text-orange-500 tracking-wider">Direct Verified Line</span>
                            <a 
                              href={`tel:${viewingListing.sellerPhone}`}
                              className="font-black text-slate-800 dark:text-slate-100 font-mono text-xs hover:underline decoration-orange-500 truncate"
                              title="Click to dial phone contact"
                            >
                              {viewingListing.sellerPhone}
                            </a>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigator.clipboard.writeText(viewingListing.sellerPhone);
                              setPhoneCopied(true);
                              showToast(`Copied Phone: ${viewingListing.sellerPhone}`);
                              if ((window as any).triggerMalisafiHaptic) {
                                (window as any).triggerMalisafiHaptic("success");
                              }
                              setTimeout(() => setPhoneCopied(false), 2000);
                            }}
                            className="ml-auto p-1 rounded hover:bg-orange-500/20 text-orange-500 transition cursor-pointer shrink-0"
                            title="Copy phone contact to clipboard"
                          >
                            {phoneCopied ? (
                              <span className="text-[8px] font-black font-mono">COPIED</span>
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      )}
                      
                      {viewingListing.sellerEmail && (
                        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 px-2.5 py-1.5 rounded-lg text-xs">
                          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Email:</span>
                          <span className="font-semibold text-slate-300 font-mono text-[11px]">{viewingListing.sellerEmail}</span>
                        </div>
                      )}
                      {viewingListing.sellerWhatsapp && (
                        <a 
                          href={viewingListing.sellerWhatsapp.startsWith("http") ? viewingListing.sellerWhatsapp : `https://wa.me/${viewingListing.sellerWhatsapp.replace(/\D/g, "")}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="flex items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 px-2.5 py-1.5 rounded-lg text-xs transition"
                        >
                          <span className="font-black text-[10px] tracking-wider uppercase">WhatsApp</span>
                          <span className="font-bold font-mono text-[11px]">{viewingListing.sellerWhatsapp}</span>
                        </a>
                      )}
                      {viewingListing.sellerTiktok && (
                        <a 
                          href={`https://tiktok.com/${viewingListing.sellerTiktok.startsWith("@") ? viewingListing.sellerTiktok : "@" + viewingListing.sellerTiktok}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="flex items-center gap-1.5 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 border border-fuchsia-500/30 text-fuchsia-400 px-2.5 py-1.5 rounded-lg text-xs transition"
                        >
                          <span className="font-black text-[10px] tracking-wider uppercase">TikTok</span>
                          <span className="font-bold font-mono text-[11px]">{viewingListing.sellerTiktok}</span>
                        </a>
                      )}
                      {viewingListing.sellerFacebook && (
                        <a 
                          href={viewingListing.sellerFacebook.startsWith("http") ? viewingListing.sellerFacebook : `https://facebook.com/${viewingListing.sellerFacebook}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="flex items-center gap-1.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 px-2.5 py-1.5 rounded-lg text-xs transition"
                        >
                          <span className="font-black text-[10px] tracking-wider uppercase">Facebook</span>
                          <span className="font-bold font-mono text-[11px]">{viewingListing.sellerFacebook}</span>
                        </a>
                      )}
                      {viewingListing.sellerInstagram && (
                        <a 
                          href={`https://instagram.com/${viewingListing.sellerInstagram.replace(/^@/, "")}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="flex items-center gap-1.5 bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30 text-pink-400 px-2.5 py-1.5 rounded-lg text-xs transition"
                        >
                          <span className="font-black text-[10px] tracking-wider uppercase">Instagram</span>
                          <span className="font-bold font-mono text-[11px]">{viewingListing.sellerInstagram}</span>
                        </a>
                      )}
                      {viewingListing.sellerTwitter && (
                        <a 
                          href={`https://x.com/${viewingListing.sellerTwitter.replace(/^@/, "")}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="flex items-center gap-1.5 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-400 px-2.5 py-1.5 rounded-lg text-xs transition"
                        >
                          <span className="font-black text-[10px] tracking-wider uppercase">X (Twitter)</span>
                          <span className="font-bold font-mono text-[11px]">{viewingListing.sellerTwitter}</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Seller comments and ratings */}
                <div className="space-y-3.5">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <MessageCircle className="w-4 h-4 text-orange-500" />
                    <span>Trader Review Comments ({viewingListing.reviews?.length || 0})</span>
                  </h4>

                  {/* Reviews List */}
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {!viewingListing.reviews || viewingListing.reviews.length === 0 ? (
                      <p className="text-[10px] text-slate-500 italic p-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                        No trade reviews published for this seller yet. Be the first to verify their service!
                      </p>
                    ) : (
                      viewingListing.reviews.map((r) => (
                        <div key={r.id} className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-xl space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-extrabold text-slate-300">{r.reviewerName}</span>
                            <div className="flex items-center text-amber-500 gap-0.5">
                              {Array.from({ length: r.rating }).map((_, i) => (
                                <Star key={i} className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                              ))}
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal">"{r.comment}"</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Review Submit Form */}
                  <form onSubmit={handleAddReview} className="bg-slate-50 dark:bg-slate-900/40 p-3.5 border border-slate-150 dark:border-slate-850 rounded-xl space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-500">Add Your Trade Experience:</label>
                      
                      {/* Interactive Stars select */}
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setReviewStars(s)}
                            className="p-0.5 text-amber-500 hover:scale-115 transition"
                          >
                            <Star className={`w-4 h-4 ${reviewStars >= s ? "fill-amber-500 text-amber-500" : "text-slate-600"}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Type review (e.g. 'Highly trustworthy seller, product is genuine!')"
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        className={`flex-1 rounded-xl px-3 py-2 text-xs focus:outline-none ${inputBgClass}`}
                        required
                      />
                      <button 
                        type="submit"
                        disabled={isReviewSubmitting || !reviewComment.trim()}
                        className="bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-slate-950 font-black text-[11px] px-4 rounded-xl transition"
                      >
                        Publish
                      </button>
                    </div>
                  </form>
                </div>

              </div>

              {/* Footer Actions */}
              <div className="bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-900 px-5 py-3 flex justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => handleToggleFavorite(viewingListing.id)}
                    className={`px-4 py-2 border rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:text-white" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"}`}
                  >
                    <Heart className={`w-4 h-4 ${favoritesList.some(fav => fav.id === viewingListing.id) ? "fill-orange-500 text-orange-500" : ""}`} />
                    <span>Favorite</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsSharing(!isSharing);
                      if ((window as any).triggerMalisafiHaptic) {
                        (window as any).triggerMalisafiHaptic("light");
                      }
                    }}
                    className={`px-4 py-2 border rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${isSharing ? "border-orange-500 bg-orange-500/10 text-orange-500 font-extrabold" : (isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:text-white" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100")}`}
                  >
                    <Share2 className="w-4 h-4 text-orange-500" />
                    <span>{isSharing ? "Hide Share" : "Share Ad"}</span>
                  </button>
                </div>

                <div className="flex gap-2 items-center flex-wrap sm:flex-nowrap">
                  {viewingListing.sellerPhone && (
                    <a
                      href={`tel:${viewingListing.sellerPhone}`}
                      className="px-4 py-2 border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 rounded-xl text-xs font-black transition flex items-center gap-1.5 h-9 shrink-0"
                      onClick={() => {
                        if ((window as any).triggerMalisafiHaptic) {
                          (window as any).triggerMalisafiHaptic("success");
                        }
                      }}
                      title="Direct phone call to seller"
                    >
                      <Phone className="w-3.5 h-3.5 animate-pulse text-emerald-500" />
                      <span>Call {viewingListing.sellerPhone}</span>
                    </a>
                  )}

                  <button
                    onClick={() => {
                      setActiveChatSeller(viewingListing.sellerName);
                      setViewingListing(null);
                      setIsInboxOpen(true);
                    }}
                    className={`px-4 py-2 border rounded-xl text-xs font-bold transition flex items-center gap-1.5 h-9 ${isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300 hover:text-white" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"}`}
                  >
                    <span>Direct Message</span>
                  </button>

                  <button
                    onClick={() => {
                      setViewingListing(null);
                      startEscrowFlow(viewingListing);
                    }}
                    className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-xs px-5 py-2 rounded-xl transition flex items-center gap-1.5 shadow h-9"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Buy with Escrow</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSellerProfileOpen && (
          <SellerProfileModal
            isOpen={isSellerProfileOpen}
            onClose={() => {
              setIsSellerProfileOpen(false);
              setSelectedSellerName("");
            }}
            sellerName={selectedSellerName}
            listings={listings}
            transactions={transactions}
            currentUser={currentUser}
            kycStatus={kycStatus}
            favoritesList={favoritesList}
            handleToggleFavorite={handleToggleFavorite}
            onSelectListing={(l) => {
              setViewingListing(l);
              setCurrentImageIndex(0);
            }}
            isDarkMode={isDarkMode}
            calculateTrustScore={calculateTrustScore}
          />
        )}
      </AnimatePresence>

      {/* FLOATING BOTTOM BAR NAVIGATION */}
      {isMobileDevice && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[96%] max-w-xl bg-slate-950/85 backdrop-blur-md border border-slate-800/80 rounded-2xl py-3 px-4 shadow-2xl flex items-center justify-between gap-1 text-slate-100">
        
        {/* Home Button */}
        <button
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition relative ${activeTab === "home" ? "text-orange-500 font-extrabold scale-110" : "text-slate-400 hover:text-slate-200"}`}
        >
          <HomeIcon className="w-5 h-5 mb-1 text-orange-500" />
          <span className="text-[8px] font-black uppercase tracking-wider">Home</span>
        </button>

        {/* Map Grid Button */}
        <button
          onClick={() => setActiveTab("msp")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition relative ${activeTab === "msp" ? "text-orange-500 font-extrabold scale-110" : "text-slate-400 hover:text-slate-200"}`}
        >
          <MapPin className="w-5 h-5 mb-1" />
          <span className="text-[8px] font-black uppercase tracking-wider">Map Grid</span>
        </button>

        {/* Sell Button - Prominent Centered Raised Circular Action */}
        <button
          onClick={() => {
            setActiveTab("sell");
            if (typeof window !== "undefined" && (window as any).triggerMalisafiHaptic) {
              (window as any).triggerMalisafiHaptic("light");
            }
          }}
          className="flex flex-col items-center justify-center flex-1 -mt-6 transition relative shrink-0"
        >
          <div className={`w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition duration-300 ${activeTab === "sell" ? "bg-orange-500 text-slate-950 scale-110 shadow-orange-500/30" : "bg-slate-900 text-slate-300 hover:text-white border border-slate-800"}`}>
            <Plus className="w-5.5 h-5.5 font-extrabold" />
          </div>
          <span className={`text-[8px] uppercase tracking-wider font-extrabold mt-1 ${activeTab === "sell" ? "text-orange-500 font-black" : "text-slate-400"}`}>Sell</span>
        </button>

        {/* Favorites Button */}
        <button
          onClick={() => setActiveTab("favorites")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition relative ${activeTab === "favorites" ? "text-orange-500 font-extrabold scale-110" : "text-slate-400 hover:text-slate-200"}`}
        >
          <Heart className="w-5 h-5 mb-1" />
          <span className="text-[8px] font-black uppercase tracking-wider">Favorites</span>
          {favoritesList.length > 0 && (
            <span className="absolute -top-1 right-2 bg-orange-500 text-slate-950 font-black text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center shadow">
              {favoritesList.length}
            </span>
          )}
        </button>

        {/* Profile Button */}
        <button
          onClick={() => setActiveTab("profile")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition relative ${activeTab === "profile" ? "text-orange-500 font-extrabold scale-110" : "text-slate-400 hover:text-slate-200"}`}
        >
          <User className="w-5 h-5 mb-1" />
          <span className="text-[8px] font-black uppercase tracking-wider">Profile</span>
          {currentUser && (currentUser.verified || kycStatus === "VERIFIED") && (
            <span className="absolute top-1 right-4 bg-emerald-500 w-1.5 h-1.5 rounded-full border border-slate-950" />
          )}
        </button>
      </div>
      )}

      {/* OVERLAY: CATEGORY SIDEBAR DRAWER */}
      <CategoryMenu 
        isOpen={isCategoryMenuOpen}
        onClose={() => setIsCategoryMenuOpen(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat, subcat) => {
          setSelectedCategory(cat);
          if (subcat) {
            setAiSearchQuery(subcat);
          } else {
            setAiSearchQuery("");
          }
          setActiveTab("home");
        }}
      />

      {/* OVERLAY: SECURE DIRECT INBOX MODAL */}
      <InboxModal 
        isOpen={isInboxOpen}
        onClose={() => setIsInboxOpen(false)}
        chatMessages={chatMessages}
        chatInput={chatInput}
        setChatInput={setChatInput}
        handleSendMessage={handleSendMessage}
        activeChatSeller={activeChatSeller}
        currentUser={currentUser}
      />

      {/* OVERLAY: SETTINGS DRAWER */}
      <SettingsDrawer 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isWalletConnected={isWalletConnected}
        walletAddress={walletAddress}
        connectMockWallet={connectMockWallet}
        deviceDiagnostics={deviceDiagnostics}
        forcedDeviceMode={forcedDeviceMode}
        setForcedDeviceMode={setForcedDeviceMode}
      />

      {/* OVERLAY: SECURE ESCROW MODAL DIALOG */}
      <EscrowModal 
        isOpen={isEscrowModalOpen}
        onClose={() => setIsEscrowModalOpen(false)}
        listing={escrowTargetItem}
        mpesaPhone={mpesaPhone}
        setMpesaPhone={setMpesaPhone}
        isMpesaPushing={isMpesaPushing}
        isMpesaPhoneUnlocked={isMpesaPhoneUnlocked}
        setIsMpesaPhoneUnlocked={setIsMpesaPhoneUnlocked}
        mpesaPin={mpesaPin}
        setMpesaPin={setMpesaPin}
        mpesaStatus={mpesaStatus}
        triggerMpesaLock={triggerMpesaLock}
        submitMpesaPin={submitMpesaPin}
        isWalletConnected={isWalletConnected}
        walletAddress={walletAddress}
        connectMockWallet={connectMockWallet}
        cryptoStatus={cryptoStatus}
        triggerCryptoContractLock={triggerCryptoContractLock}
        contractEventLog={contractEventLog}
        cryptoTxHash={cryptoTxHash}
        transactions={transactions}
        handleRaiseDispute={handleRaiseDispute}
        handleReleaseEscrow={handleReleaseEscrow}
        handleAdminRefund={handleAdminRefund}
        currentUser={currentUser}
      />

      {/* OVERLAY: LIGHTBOX ZOOM MODAL */}
      <AnimatePresence>
        {isLightboxOpen && viewingListing && (
          <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-md p-4 md:p-8 font-sans">
            {/* Backdrop Dismiss */}
            <div className="absolute inset-0 cursor-zoom-out" onClick={() => setIsLightboxOpen(false)} />
            
            {/* Top Toolbar */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 text-white pointer-events-none">
              <div className="bg-slate-900/95 border border-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-2 pointer-events-auto shadow-lg">
                <span className="text-[10px] font-black uppercase text-orange-500 tracking-wider">
                  Malisafi Zoom Protocol
                </span>
                <span className="text-[10px] text-slate-400 font-mono">|</span>
                <span className="text-[10px] font-bold text-slate-300 truncate max-w-[200px] sm:max-w-xs">
                  {viewingListing.title}
                </span>
              </div>
              
              <button
                onClick={() => setIsLightboxOpen(false)}
                className="p-2 rounded-xl bg-slate-900/95 hover:bg-orange-500 hover:text-slate-950 text-slate-300 border border-slate-800 transition pointer-events-auto shadow-lg cursor-pointer"
                aria-label="Close Zoom View"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Interactive Zoom Stage */}
            <div className="relative max-w-4xl w-full h-[70vh] md:h-[80vh] flex items-center justify-center z-10">
              {(() => {
                const images = viewingListing.imageUrls && viewingListing.imageUrls.length > 0
                  ? viewingListing.imageUrls
                  : [viewingListing.imageUrl];
                const currentImg = images[currentImageIndex % images.length] || viewingListing.imageUrl;
                return (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="relative max-w-full max-h-full rounded-2xl overflow-hidden shadow-2xl border border-slate-800 select-none"
                    onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
                    onTouchEnd={(e) => {
                      if (touchStartX === null) return;
                      const touchEndX = e.changedTouches[0].clientX;
                      const diffX = touchStartX - touchEndX;
                      if (Math.abs(diffX) > 40) {
                        e.preventDefault();
                        if (diffX > 0) {
                          setCurrentImageIndex((prev) => (prev + 1) % images.length);
                        } else {
                          setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
                        }
                      }
                      setTouchStartX(null);
                    }}
                  >
                    <img 
                      src={currentImg} 
                      alt={viewingListing.title} 
                      className="max-w-full max-h-[70vh] md:max-h-[80vh] object-contain mx-auto rounded-2xl select-none pointer-events-none"
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>
                );
              })()}

              {/* Lightbox chevrons if multiple images exist */}
              {(() => {
                const images = viewingListing.imageUrls && viewingListing.imageUrls.length > 0
                  ? viewingListing.imageUrls
                  : [viewingListing.imageUrl];
                if (images.length <= 1) return null;
                return (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
                      }}
                      className="absolute left-0 top-1/2 -translate-y-1/2 bg-slate-900/90 hover:bg-orange-500 hover:text-slate-950 p-3 rounded-full text-white border border-slate-800 transition shadow-lg cursor-pointer"
                      aria-label="Previous Image"
                    >
                      <ChevronRight className="w-6 h-6 rotate-180" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImageIndex((prev) => (prev + 1) % images.length);
                      }}
                      className="absolute right-0 top-1/2 -translate-y-1/2 bg-slate-900/90 hover:bg-orange-500 hover:text-slate-950 p-3 rounded-full text-white border border-slate-800 transition shadow-lg cursor-pointer"
                      aria-label="Next Image"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </>
                );
              })()}
            </div>

            {/* Bottom thumbnail selector & hint */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-col items-center gap-3 z-10 pointer-events-none">
              {(() => {
                const images = viewingListing.imageUrls && viewingListing.imageUrls.length > 0
                  ? viewingListing.imageUrls
                  : [viewingListing.imageUrl];
                if (images.length <= 1) {
                  return (
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black bg-slate-900/90 border border-slate-850 px-3 py-1.5 rounded-lg">
                      Click anywhere outside the image to exit zoom
                    </span>
                  );
                }
                return (
                  <div className="flex flex-col items-center gap-2 pointer-events-auto">
                    <div className="flex gap-2 bg-slate-900/80 backdrop-blur-xs p-2 rounded-xl border border-slate-800">
                      {images.map((img, thumbIdx) => (
                        <button
                          key={thumbIdx}
                          type="button"
                          onClick={() => setCurrentImageIndex(thumbIdx)}
                          className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                            thumbIdx === currentImageIndex % images.length
                              ? "border-orange-500 scale-95"
                              : "border-transparent hover:border-slate-500"
                          }`}
                        >
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                    <span className="text-[9px] text-slate-400 bg-slate-900/90 border border-slate-850 px-3 py-1.5 rounded-lg uppercase tracking-widest font-mono text-center">
                      Navigation Chevrons or Thumbnails to view | Click outside to dismiss
                    </span>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
