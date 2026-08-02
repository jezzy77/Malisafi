import React, { useState } from "react";
import { 
  X, 
  Smartphone, 
  Coins, 
  Lock, 
  CheckCircle2, 
  AlertTriangle,
  ShieldCheck,
  ArrowRight
} from "lucide-react";
import { Listing, EscrowTransaction } from "../types";

interface EscrowModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing | null;
  mpesaPhone: string;
  setMpesaPhone: (phone: string) => void;
  isMpesaPushing: boolean;
  isMpesaPhoneUnlocked: boolean;
  setIsMpesaPhoneUnlocked: (unlocked: boolean) => void;
  mpesaPin: string;
  setMpesaPin: (pin: string) => void;
  mpesaStatus: "IDLE" | "PENDING_PIN" | "LOCKED" | "COMPLETED";
  triggerMpesaLock: () => void;
  submitMpesaPin: () => void;
  isWalletConnected: boolean;
  walletAddress: string;
  connectMockWallet: () => void;
  cryptoStatus: "IDLE" | "CONNECT_PROMPT" | "CONNECTED" | "SIGNING" | "LOCKED" | "RELEASED";
  triggerCryptoContractLock: () => void;
  contractEventLog: string[];
  cryptoTxHash: string;
  transactions: EscrowTransaction[];
  handleRaiseDispute: (txId: string) => void;
  handleReleaseEscrow: (txId: string) => void;
  handleAdminRefund: (txId: string) => void;
  currentUser: any;
}

export default function EscrowModal({
  isOpen,
  onClose,
  listing,
  mpesaPhone,
  setMpesaPhone,
  isMpesaPushing,
  isMpesaPhoneUnlocked,
  setIsMpesaPhoneUnlocked,
  mpesaPin,
  setMpesaPin,
  mpesaStatus,
  triggerMpesaLock,
  submitMpesaPin,
  isWalletConnected,
  walletAddress,
  connectMockWallet,
  cryptoStatus,
  triggerCryptoContractLock,
  contractEventLog,
  cryptoTxHash,
  transactions,
  handleRaiseDispute,
  handleReleaseEscrow,
  handleAdminRefund,
  currentUser
}: EscrowModalProps) {
  const [activeSubTab, setActiveSubTab] = useState<"mpesa" | "polygon">("mpesa");

  if (!isOpen || !listing) return null;

  // Filter escrow trades related specifically to this product to render below
  const relatedTransactions = transactions.filter(t => t.listingId === listing.id);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 font-sans">
      {/* Backdrop overlay */}
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative bg-slate-950 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header bar */}
        <div className="bg-slate-900 border-b border-slate-800 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-orange-500 animate-pulse" />
            <div>
              <h3 className="font-extrabold text-sm text-slate-100 uppercase tracking-wider">Malisafi Hybrid Escrow Sandbox</h3>
              <p className="text-[10px] text-slate-400">Locking funds securely in escrow to protect buyer and seller</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target Item summary banner */}
        <div className="bg-slate-900/40 p-4 border-b border-slate-900 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img 
              src={listing.imageUrl} 
              alt={listing.title} 
              className="w-10 h-10 rounded-lg object-cover bg-slate-900" 
              referrerPolicy="no-referrer"
            />
            <div>
              <h4 className="font-bold text-xs text-slate-200 line-clamp-1">{listing.title}</h4>
              <span className="text-[10px] text-slate-500">Seller Wallet: {listing.sellerAddress || "N/A"}</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[9px] text-slate-500 font-bold block">Purchase Price</span>
            <span className="text-sm font-black text-orange-500">KSh {listing.price.toLocaleString()}</span>
          </div>
        </div>

        {/* Tab toggle */}
        <div className="grid grid-cols-3 bg-slate-950 border-b border-slate-900 p-1">
          <button
            onClick={() => setActiveSubTab("mpesa")}
            className={`py-2 text-[10px] font-black tracking-wider uppercase transition rounded-lg ${activeSubTab === "mpesa" ? "bg-slate-900 text-emerald-400 font-black border-b border-emerald-500" : "text-slate-400 hover:text-slate-200"}`}
          >
            M-Pesa Escrow
          </button>
          <button
            onClick={() => setActiveSubTab("polygon")}
            className={`py-2 text-[10px] font-black tracking-wider uppercase transition rounded-lg ${activeSubTab === "polygon" ? "bg-slate-900 text-indigo-400 font-black border-b border-indigo-500" : "text-slate-400 hover:text-slate-200"}`}
          >
            Crypto Escrow
          </button>
          <button
            onClick={() => setActiveSubTab("direct" as any)}
            className={`py-2 text-[10px] font-black tracking-wider uppercase transition rounded-lg ${(activeSubTab as any) === "direct" ? "bg-slate-900 text-orange-400 font-black border-b border-orange-500" : "text-slate-400 hover:text-slate-200"}`}
          >
            Direct Settle
          </button>
        </div>

        {/* Scrollable contents */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          
          {/* A. M-PESA DARAJA WORKFLOW PANEL */}
          {activeSubTab === "mpesa" && (
            <div className="space-y-4">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Sends an instant M-Pesa STK push request to your safaricom phone number. Money is held securely in the Malisafi Platform trust balance and is released via receipt confirmation.
              </p>

              <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl space-y-3.5">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Safaricom Phone Number</label>
                  <input 
                    type="text" 
                    value={mpesaPhone}
                    onChange={(e) => setMpesaPhone(e.target.value)}
                    placeholder="e.g. 0712345678"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs font-mono focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <button 
                  onClick={triggerMpesaLock}
                  disabled={isMpesaPushing || mpesaStatus === "LOCKED"}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-slate-950 font-black py-2.5 rounded-lg transition text-xs flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>{mpesaStatus === "LOCKED" ? "Funds Secured in Trust Balance" : "Execute M-Pesa STK Push"}</span>
                </button>
              </div>

              {/* STK Sim pop-up */}
              {isMpesaPhoneUnlocked && (
                <div className="border border-emerald-500/20 bg-slate-900/80 p-4 rounded-xl space-y-3 relative">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <h5 className="text-[11px] font-black text-slate-200">Simulated M-Pesa STK Prompt</h5>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Confirm payment of <strong>KSh {listing.price.toLocaleString()}</strong> for product <strong>{listing.title}</strong> to Malisafi Escrow Balance?
                  </p>
                  
                  <div className="flex items-center gap-3">
                    <input 
                      type="password" 
                      maxLength={4} 
                      placeholder="Enter 4-Digit PIN"
                      value={mpesaPin}
                      onChange={(e) => setMpesaPin(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded text-center py-2 w-32 tracking-widest text-slate-200 font-mono text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <div className="flex-1 flex gap-2">
                      <button 
                        onClick={() => setIsMpesaPhoneUnlocked(false)} 
                        className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 font-bold text-[10px] py-2 rounded"
                      >
                        Decline
                      </button>
                      <button 
                        onClick={submitMpesaPin} 
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-[10px] py-2 rounded"
                      >
                        Confirm Lockup
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {mpesaStatus === "LOCKED" && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-[11px] font-black text-emerald-400">Escrow Locked</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5"> Daraja transaction completed. Money sits securely in Malisafi holding trust balance.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* B. CRYPTO WALLET WORKFLOW PANEL */}
          {activeSubTab === "polygon" && (
            <div className="space-y-4">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Deploys payment directly inside our secure trust contract. Wallet confirmation signature is broadcast to the secure blockchain network.
              </p>

              <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl space-y-3.5">
                {!isWalletConnected ? (
                  <button 
                    onClick={connectMockWallet}
                    className="w-full bg-slate-950 hover:bg-slate-900 text-slate-100 border border-indigo-500/30 font-bold py-2.5 rounded-lg transition text-xs flex items-center justify-center gap-1.5"
                  >
                    <Coins className="w-4 h-4 text-indigo-400" />
                    <span>Connect Crypto Wallet (MetaMask)</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="bg-slate-950 border border-indigo-500/20 p-2.5 rounded-lg flex items-center justify-between">
                      <div>
                        <span className="text-[9px] text-slate-500 font-mono block">Signature Wallet Address:</span>
                        <span className="text-[10px] font-mono font-bold text-indigo-300">{walletAddress}</span>
                      </div>
                      <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-full">CONNECTED</span>
                    </div>

                    {cryptoStatus !== "LOCKED" && (
                      <button 
                        onClick={triggerCryptoContractLock}
                        disabled={cryptoStatus === "SIGNING"}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-slate-50 font-black py-2.5 rounded-lg transition text-xs flex items-center justify-center gap-1.5"
                      >
                        <Lock className="w-4 h-4 text-indigo-300" />
                        <span>{cryptoStatus === "SIGNING" ? "Deploying Smart Contract Call..." : "Execute secure escrow lock on Ledger"}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Event logging output */}
              {contractEventLog.length > 0 && (
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                  <h5 className="text-[9px] font-mono font-bold text-indigo-400 mb-1.5">Live Security Event Logging</h5>
                  <div className="space-y-1 max-h-24 overflow-y-auto font-mono text-[9px] text-slate-400">
                    {contractEventLog.map((log, i) => (
                      <div key={i} className="flex items-start gap-1">
                        <span className="text-indigo-500">&gt;</span>
                        <span className="leading-normal">{log}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {cryptoStatus === "LOCKED" && (
                <div className="bg-indigo-500/10 border border-indigo-500/20 p-3 rounded-lg space-y-1.5">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <h5 className="text-[11px] font-black text-indigo-400">Contract Locked</h5>
                      <p className="text-[10px] text-slate-400">Funds locked inside secure Escrow Contract successfully.</p>
                    </div>
                  </div>
                  <div className="text-[8px] font-mono text-indigo-400 truncate bg-slate-950 p-1.5 rounded select-all">
                    TxHash: {cryptoTxHash}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* C. DIRECT MEET & SETTLE CHANNEL PANEL */}
          {((activeSubTab as any) === "direct") && (
            <div className="space-y-4">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Opt to settle directly on your own when meeting physically. No platform funds are locked. Follow our strict safety guidelines and verify each other before exchanging goods.
              </p>

              <div className="bg-orange-500/5 border border-orange-500/20 p-4 rounded-xl space-y-3.5">
                <div className="flex items-center gap-1.5 text-orange-400 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Kenya Safe Meet Handshake Passcode</span>
                </div>
                
                <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-center">
                  <span className="text-[8px] text-slate-500 font-mono uppercase block">Mutual Verification Code</span>
                  <span className="text-xl font-mono tracking-widest font-black text-orange-500">MS-{Math.floor(1000 + Math.random() * 9000)}</span>
                  <span className="text-[8px] text-slate-400 mt-1 block">Verify this code on the other party's phone screen when meeting.</span>
                </div>

                <div className="space-y-2">
                  <h6 className="text-[10px] font-black text-slate-300 uppercase tracking-wider">Recommended Secure Meeting Spots (Kenya):</h6>
                  <ul className="text-[10px] text-slate-400 space-y-1 list-disc list-inside">
                    <li><strong>Nairobi:</strong> Sarit Centre or Yaya Centre (Monitored, public)</li>
                    <li><strong>Mombasa:</strong> City Mall Nyali or Mombasa CBD Lobby</li>
                    <li><strong>Kisumu:</strong> Mega Plaza or Lakeside Mall</li>
                    <li><strong>Nakuru:</strong> Westside Mall Main Lobby</li>
                    <li><strong>Eldoret:</strong> Rupa's Mall Ground Floor</li>
                  </ul>
                </div>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-900 text-[9px] text-slate-500 leading-relaxed">
                  ⚠️ <strong>Rule Book:</strong> Never meet in quiet, secluded alleys. Never ship items prior to cash exchange. Inspect the item (especially electronics/phones battery health, specifications) before releasing the funds.
                </div>
              </div>
            </div>
          )}

          {/* C. ACTIVE TRADES ON THIS SPECIFIC PRODUCT */}
          <div className="space-y-2 pt-3 border-t border-slate-900">
            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
              Simulation Trade Ledgers of this Ad ({relatedTransactions.length})
            </h5>

            {relatedTransactions.length === 0 ? (
              <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-xl text-center text-slate-500 text-[11px]">
                No trade escrow registers created for this item yet. Use the M-Pesa or Polygon panels above to lock escrow funds.
              </div>
            ) : (
              <div className="space-y-2">
                {relatedTransactions.map((t) => (
                  <div key={t.txId} className="bg-slate-900 border border-slate-800/80 p-3.5 rounded-xl space-y-3">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-mono text-slate-500">TX ID: {t.txId} | {t.channel}</span>
                      <span className={`font-mono px-2 py-0.5 rounded-full text-[9px] border ${
                        t.state === "Locked" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                        t.state === "Released" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                        "bg-red-500/10 text-red-400 border-red-500/20"
                      }`}>
                        {t.state.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">Buyer:</span>
                        <span className="font-bold text-slate-300">{t.buyerName}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">Amount:</span>
                        <span className="font-black text-orange-500">
                          {t.channel === "M-PESA" ? `KSh ${t.amount.toLocaleString()}` : `${t.amount} MATIC`}
                        </span>
                      </div>
                    </div>

                    {t.state === "Locked" && (
                      <div className="flex gap-2 pt-1 border-t border-slate-950">
                        <button 
                          onClick={() => handleRaiseDispute(t.txId)}
                          className="flex-1 bg-slate-950 hover:bg-slate-900 border border-red-500/20 text-red-400 font-bold text-[9px] py-1.5 rounded transition"
                        >
                          Raise Claim
                        </button>
                        <button 
                          onClick={() => handleReleaseEscrow(t.txId)}
                          className="flex-1 bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-[9px] py-1.5 rounded transition"
                        >
                          Release to Seller
                        </button>
                      </div>
                    )}

                    {t.state === "Disputed" && (
                      <div className="bg-red-500/5 p-2 rounded border border-red-500/10 space-y-1.5">
                        <div className="flex items-center gap-1 text-[9px] font-black text-red-400">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Intervention Active</span>
                        </div>
                        <p className="text-[9px] text-slate-400 leading-normal">
                          Disputed. Malisafi Arbitrators will trace shipping slips and resolve the lockup.
                        </p>
                        <button 
                          onClick={() => handleAdminRefund(t.txId)}
                          className="w-full bg-red-500 hover:bg-red-600 text-slate-950 font-black text-[9px] py-1 rounded transition"
                        >
                          Execute Force Refund
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-900 border-t border-slate-800 px-5 py-3 flex justify-end">
          <button 
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs px-4 py-2 rounded-xl transition"
          >
            Close Sandbox
          </button>
        </div>

      </div>
    </div>
  );
}
