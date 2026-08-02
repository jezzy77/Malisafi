export interface Review {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  latitude: number;
  longitude: number;
  sellerName: string;
  sellerRep: string;
  sellerAddress: string;
  sellerLevel?: "Silver Verified" | "Gold Arbitrated" | "Elite Merchant" | "Verified Member";
  sellerStars?: number;
  status: string;
  imageUrl: string;
  imageUrls?: string[];
  createdAt: string;
  distanceKm?: number;
  reviews?: Review[];
  // Contact & Social links
  sellerPhone?: string;
  sellerEmail?: string;
  sellerTiktok?: string;
  sellerFacebook?: string;
  sellerWhatsapp?: string;
  sellerInstagram?: string;
  sellerTwitter?: string;
  // Premium features
  premiumTier?: "None" | "Basic" | "Premium" | "VIP" | "VIP Gold";
  isCameraCaptured?: boolean; // True if physically captured via camera-only protocol
  requiresHighValueKyc?: boolean; // True if high-value item like vehicle/land
  highValueKycVerified?: boolean; // True if biometric + ID KYC passed
  // Jiji specifications attributes for sub-filtering
  brand?: string;
  ram?: string;
  storage?: string;
  processor?: string;
  condition?: string;
  transmission?: string;
  year?: number;
  fuelType?: string;
  type?: string;
  material?: string;
  gender?: string;
}

export interface EscrowTransaction {
  txId: string;
  channel: "M-PESA" | "POLYGON";
  phoneNumber?: string;
  txHash?: string;
  amount: number;
  listingId: string;
  listingTitle: string;
  buyerName: string;
  sellerName: string;
  state: "Created" | "Locked" | "Released" | "Refunded" | "Disputed";
  timestamp: string;
  releasedAt?: string;
  disputedAt?: string;
  refundedAt?: string;
  disputeReason?: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  content: string;
  listingId: string;
  timestamp: string;
  isSystem?: boolean;
}
