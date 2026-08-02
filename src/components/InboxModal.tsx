import React, { useEffect, useRef } from "react";
import { MessageSquare, X, ArrowRight, ShieldCheck } from "lucide-react";
import { ChatMessage } from "../types";

interface InboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  chatMessages: ChatMessage[];
  chatInput: string;
  setChatInput: (input: string) => void;
  handleSendMessage: (e: React.FormEvent) => void;
  activeChatSeller: string;
  currentUser: any;
}

export default function InboxModal({
  isOpen,
  onClose,
  chatMessages,
  chatInput,
  setChatInput,
  handleSendMessage,
  activeChatSeller,
  currentUser
}: InboxModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 font-sans">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />

      {/* Container */}
      <div className="relative bg-slate-950 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col h-[550px]">
        
        {/* Header */}
        <div className="bg-slate-900 border-b border-slate-800 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-orange-500/10 text-orange-400 flex items-center justify-center font-bold text-sm">
              {activeChatSeller ? activeChatSeller.charAt(0) : "M"}
            </div>
            <div>
              <h3 className="font-extrabold text-xs text-slate-100 uppercase tracking-wider">
                {activeChatSeller ? `Direct Chat: ${activeChatSeller}` : "Direct Inbox Messages"}
              </h3>
              <p className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">Protected by Malisafi Escrow Ledger</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Panel Area */}
        <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/40">
          <div className="text-center py-1.5">
            <span className="bg-slate-900 text-slate-500 text-[8px] font-mono font-bold px-3 py-1 rounded-full border border-slate-800/60 uppercase tracking-wider">
              🔒 Direct Escrow-Linked Communications
            </span>
          </div>

          {chatMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-8 space-y-2">
              <MessageSquare className="w-8 h-8 text-slate-600 animate-bounce" />
              <p className="text-xs font-bold text-slate-400">Your secure Inbox is empty</p>
              <p className="text-[10px] text-slate-500 max-w-xs">
                To start a chat, close this inbox, select any listing card from the catalogue, and click "Direct Message"!
              </p>
            </div>
          ) : (
            chatMessages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex flex-col ${msg.sender === "Kiprono_User" ? "items-end" : msg.sender.includes("Escrow") || msg.sender.includes("Blockchain") ? "items-center" : "items-start"}`}
              >
                <div className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  msg.sender === "Kiprono_User" ? "bg-orange-500 text-slate-950 font-extrabold" : 
                  msg.sender.includes("Escrow") || msg.sender.includes("Blockchain") ? "bg-slate-900 border border-orange-500/20 text-orange-400 text-center text-[10px] font-mono" : 
                  "bg-slate-900 border border-slate-800 text-slate-200"
                }`}>
                  {msg.content}
                </div>
                <span className="text-[8px] font-mono text-slate-500 mt-1 uppercase">
                  {msg.sender === "Kiprono_User" ? "Me" : msg.sender} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Form Input Footer */}
        <form onSubmit={handleSendMessage} className="bg-slate-900 p-3 border-t border-slate-800 flex gap-2">
          <input 
            type="text" 
            placeholder={activeChatSeller ? `Message ${activeChatSeller}...` : "Choose an ad to send messages..."}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            disabled={!activeChatSeller}
            className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 disabled:opacity-40"
          />
          <button 
            type="submit"
            disabled={!activeChatSeller || !chatInput.trim()}
            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-slate-950 font-black text-xs px-4 rounded-xl transition flex items-center justify-center shadow-lg"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
}
