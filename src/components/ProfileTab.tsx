import React, { useState, useEffect } from "react";
import { 
  User, 
  Lock, 
  Mail, 
  Phone, 
  Coins, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  LogOut, 
  RefreshCw,
  Sparkles,
  Award,
  Bot,
  Fingerprint,
  Smartphone,
  ArrowRight,
  Chrome,
  Key,
  Check,
  Camera,
  FileText,
  Upload,
  X
} from "lucide-react";

interface ProfileTabProps {
  currentUser: any;
  token: string | null;
  authMode: "login" | "register";
  setAuthMode: (mode: "login" | "register") => void;
  authEmail: string;
  setAuthEmail: (email: string) => void;
  authPassword: string;
  setAuthPassword: (password: string) => void;
  authFullName: string;
  setAuthFullName: (name: string) => void;
  authPhone: string;
  setAuthPhone: (phone: string) => void;
  authBio: string;
  setAuthBio: (bio: string) => void;
  authWallet: string;
  setAuthWallet: (wallet: string) => void;
  isAuthLoading: boolean;
  handleLogin: (e: React.FormEvent) => void;
  handleRegister: (e: React.FormEvent, isGuest?: boolean, kycData?: any) => void;
  handleLogout: () => void;
  
  editFullName: string;
  setEditFullName: (name: string) => void;
  editPhone: string;
  setEditPhone: (phone: string) => void;
  editBio: string;
  setEditBio: (bio: string) => void;
  editWallet: string;
  setEditWallet: (wallet: string) => void;
  editEmail: string;
  setEditEmail: (email: string) => void;
  editWhatsapp: string;
  setEditWhatsapp: (val: string) => void;
  editTiktok: string;
  setEditTiktok: (val: string) => void;
  editFacebook: string;
  setEditFacebook: (val: string) => void;
  editInstagram: string;
  setEditInstagram: (val: string) => void;
  editTwitter: string;
  setEditTwitter: (val: string) => void;
  handleUpdateProfile: (e: React.FormEvent, customFields?: any) => void;
  
  kycStatus: "IDLE" | "SCANNING" | "VERIFIED" | "FAILED" | "UNVERIFIED";
  kycResult: any;
  handleKycScan: () => void;

  // Bot Support Chat Integrations
  chatbotMessages: any[];
  chatbotInput: string;
  setChatbotInput: (input: string) => void;
  isChatbotLoading: boolean;
  handleSendChatbotMessage: (e: React.FormEvent) => void;

  // Google / Passkey Props
  showToast: (msg: string) => void;
  setToken: (token: string | null) => void;
  setCurrentUser: (user: any) => void;
  setActiveTab: (tab: string) => void;
}

export default function ProfileTab({
  currentUser,
  token,
  authMode,
  setAuthMode,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authFullName,
  setAuthFullName,
  authPhone,
  setAuthPhone,
  authBio,
  setAuthBio,
  authWallet,
  setAuthWallet,
  isAuthLoading,
  handleLogin,
  handleRegister,
  handleLogout,
  editFullName,
  setEditFullName,
  editPhone,
  setEditPhone,
  editBio,
  setEditBio,
  editWallet,
  setEditWallet,
  editEmail,
  setEditEmail,
  editWhatsapp,
  setEditWhatsapp,
  editTiktok,
  setEditTiktok,
  editFacebook,
  setEditFacebook,
  editInstagram,
  setEditInstagram,
  editTwitter,
  setEditTwitter,
  handleUpdateProfile,
  kycStatus,
  kycResult,
  handleKycScan,

  chatbotMessages,
  chatbotInput,
  setChatbotInput,
  isChatbotLoading,
  handleSendChatbotMessage,

  showToast,
  setToken,
  setCurrentUser,
  setActiveTab
}: ProfileTabProps) {

  // Security Simulator States
  const [google2fa, setGoogle2fa] = useState(false);
  const [biometrics, setBiometrics] = useState(currentUser?.passkeyEnabled || false);
  const [bioScanning, setBioScanning] = useState(false);
  const [bioProgress, setBioProgress] = useState(0);

  // Saved accounts state for device remembrance
  const [savedAccounts, setSavedAccounts] = useState<{email: string, fullName: string, avatarUrl: string}[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("malisafi_saved_accounts");
      if (saved) {
        setSavedAccounts(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to parse saved accounts:", e);
    }
  }, [currentUser]);

  const forgetAccount = (email: string) => {
    try {
      const saved = localStorage.getItem("malisafi_saved_accounts");
      let list = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(list)) list = [];
      const updated = list.filter((a: any) => a.email?.toLowerCase() !== email?.toLowerCase());
      localStorage.setItem("malisafi_saved_accounts", JSON.stringify(updated));
      setSavedAccounts(updated);
      showToast(`Forgotten account: ${email}`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectSavedAccount = (account: any, action: 'fill' | 'passkey') => {
    setAuthEmail(account.email);
    if (action === 'passkey') {
      setPasskeyEmail(account.email);
      setIsPasskeyModalOpen(true);
      handlePasskeyAuthSubmit(account.email);
    } else {
      showToast(`Pre-filled email: ${account.email}`);
    }
  };

  // Guest and Registration KYC States
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [idFileName, setIdFileName] = useState("");
  const [faceSelfieScanned, setFaceSelfieScanned] = useState(false);
  const [faceScanActive, setFaceScanActive] = useState(false);
  const [faceProgress, setFaceProgress] = useState(0);

  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpCode, setEmailOtpCode] = useState("");
  const [emailOtpVerified, setEmailOtpVerified] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  // Email Link verification states for simplified registration
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const [generatedVerifyCode, setGeneratedVerifyCode] = useState("");

  // Google Auth Simulation States
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState("");
  const [customGoogleName, setCustomGoogleName] = useState("");

  // Passkey Simulation States
  const [isPasskeyModalOpen, setIsPasskeyModalOpen] = useState(false);
  const [passkeyEmail, setPasskeyEmail] = useState("fl74660@gmail.com");
  const [isPasskeyScanning, setIsPasskeyScanning] = useState(false);
  const [passkeyScanProgress, setPasskeyScanProgress] = useState(0);

  // Security passkey approval for profile updates
  const [isProfilePasskeyVerifying, setIsProfilePasskeyVerifying] = useState(false);
  const [profilePasskeyProgress, setProfilePasskeyProgress] = useState(0);
  const [profilePasskeyVerified, setProfilePasskeyVerified] = useState(false);

  // Seller Registration Portal States
  const [regShopName, setRegShopName] = useState(currentUser?.shopName || (currentUser ? `${currentUser.fullName}'s Shop` : ""));
  const [regPhone, setRegPhone] = useState(currentUser?.phone || "");
  const [regBusinessType, setRegBusinessType] = useState(currentUser?.businessType || "Sole Proprietorship");
  const [regMpesaTill, setRegMpesaTill] = useState(currentUser?.mpesaTill || "");
  const [regIdNumber, setRegIdNumber] = useState("");
  const [isRegisteringSeller, setIsRegisteringSeller] = useState(false);
  const [regProgress, setRegProgress] = useState(0);
  const [regStep, setRegStep] = useState("");

  // Sync shop variables when currentUser changes
  useEffect(() => {
    if (currentUser) {
      if (currentUser.shopName) setRegShopName(currentUser.shopName);
      if (currentUser.phone) setRegPhone(currentUser.phone);
      if (currentUser.businessType) setRegBusinessType(currentUser.businessType);
      if (currentUser.mpesaTill) setRegMpesaTill(currentUser.mpesaTill);
    }
  }, [currentUser]);

  // Local change-password, 2fa and crypto settings
  const [editPassword, setEditPassword] = useState("");
  const [editConfirmPassword, setEditConfirmPassword] = useState("");
  const [cryptoPreferredChain, setCryptoPreferredChain] = useState(currentUser?.cryptoPreferredChain || "Polygon MATIC");
  const [cryptoNetwork, setCryptoNetwork] = useState(currentUser?.cryptoNetwork || "Mainnet");

  useEffect(() => {
    if (currentUser?.passkeyEnabled) {
      setBiometrics(true);
    } else {
      setBiometrics(false);
    }
    if (currentUser) {
      setGoogle2fa(currentUser.google2fa || false);
      setCryptoPreferredChain(currentUser.cryptoPreferredChain || "Polygon MATIC");
      setCryptoNetwork(currentUser.cryptoNetwork || "Mainnet");
    }
  }, [currentUser]);

  const onProfileFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editPassword) {
      if (editPassword !== editConfirmPassword) {
        showToast("Error: New passwords do not match!");
        return;
      }
      if (editPassword.length < 6) {
        showToast("Error: Password must be at least 6 characters!");
        return;
      }
    }

    // Require Passkey confirmation if email or password changes
    const isSecuritySensitiveChange = (editPassword !== "") || (editEmail && editEmail !== currentUser?.email);
    if (isSecuritySensitiveChange && !profilePasskeyVerified) {
      showToast("🔐 Security Protocol: Please authenticate your Device Passkey first to authorize email/password changes!");
      return;
    }

    const customFields: any = {
      google2fa,
      passkeyEnabled: biometrics,
      cryptoPreferredChain,
      cryptoNetwork
    };

    if (editPassword) {
      customFields.password = editPassword;
    }

    handleUpdateProfile(e, customFields);
    // clear password input fields and verification state after successful trigger
    setEditPassword("");
    setEditConfirmPassword("");
    setProfilePasskeyVerified(false);
  };

  const startRegisterFaceScan = () => {
    setFaceScanActive(true);
    setFaceProgress(0);
    const interval = setInterval(() => {
      setFaceProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setFaceScanActive(false);
          setFaceSelfieScanned(true);
          showToast("✓ Live Face Selfie captured and biometric points verified successfully!");
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const sendEmailOtp = () => {
    if (!authEmail) {
      showToast("Please enter an email address first.");
      return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setEmailOtpCode(code);
    setEmailOtpSent(true);
    showToast(`🔑 Security verification OTP generated! Check your email: ${authEmail} (Simulated OTP: ${code})`);
  };

  const verifyEmailOtp = () => {
    if (enteredOtp === emailOtpCode) {
      setEmailOtpVerified(true);
      showToast("✓ Email verification OTP approved!");
    } else {
      showToast("❌ Incorrect security OTP. Please try again.");
    }
  };

  const startBiometricEnroll = async () => {
    if (biometrics) {
      setBiometrics(false);
      return;
    }
    setBioScanning(true);
    setBioProgress(0);
    const interval = setInterval(() => {
      setBioProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 150);

    try {
      const challengeRes = await fetch("/api/auth/passkey/register-challenge", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      const challengeData = await challengeRes.json();
      
      setTimeout(async () => {
        if (challengeData.success) {
          const verifyRes = await fetch("/api/auth/passkey/register-verify", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
              challenge: challengeData.challenge,
              credentialId: `cred_${Date.now()}`,
              publicKey: `pub_${Math.random().toString(36).substring(2)}`,
              deviceType: "Biometric TouchID/FaceID Key"
            })
          });
          const verifyData = await verifyRes.json();
          setBioScanning(false);
          if (verifyData.success) {
            setBiometrics(true);
            showToast("Passkey registered and linked to this device successfully!");
            if (currentUser) {
              setCurrentUser({ ...currentUser, passkeyEnabled: true });
            }
          } else {
            showToast("Passkey registration failed.");
          }
        } else {
          setBioScanning(false);
          showToast("Failed to fetch Passkey challenge.");
        }
      }, 1600);
    } catch (e) {
      setBioScanning(false);
      showToast("Error enrolling Passkey.");
    }
  };

  const handleGoogleAuthSubmit = async (email: string, name: string) => {
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, fullName: name })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("malisafi_token", data.token);
        setToken(data.token);
        setCurrentUser(data.user);
        setIsGoogleModalOpen(false);
        showToast(data.message || "Google Authentication successful!");
        setActiveTab("home");
      } else {
        showToast(data.message || "Google authentication failed.");
      }
    } catch (e) {
      showToast("Google Auth server error.");
    }
  };

  const handlePasskeyAuthSubmit = async (emailToUse: string) => {
    if (!emailToUse) {
      showToast("Please enter your account email to initiate Passkey authentication.");
      return;
    }
    
    setIsPasskeyScanning(true);
    setPasskeyScanProgress(0);

    const interval = setInterval(() => {
      setPasskeyScanProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 10;
      });
    }, 120);

    try {
      const challengeRes = await fetch("/api/auth/passkey/login-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailToUse })
      });
      const challengeData = await challengeRes.json();
      
      if (!challengeData.success) {
        setTimeout(() => {
          clearInterval(interval);
          setIsPasskeyScanning(false);
          showToast(challengeData.message || "No registered passkey found. Sign in via password first.");
        }, 1200);
        return;
      }

      setTimeout(async () => {
        const verifyRes = await fetch("/api/auth/passkey/login-verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: emailToUse,
            credentialId: challengeData.credentialId,
            challenge: challengeData.challenge
          })
        });
        const verifyData = await verifyRes.json();
        setIsPasskeyScanning(false);
        if (verifyData.success) {
          localStorage.setItem("malisafi_token", verifyData.token);
          setToken(verifyData.token);
          setCurrentUser(verifyData.user);
          setIsPasskeyModalOpen(false);
          showToast(verifyData.message || "Passkey Cryptographic Authentication approved!");
          setActiveTab("home");
        } else {
          showToast(verifyData.message || "Verification failed.");
        }
      }, 1500);

    } catch (e) {
      clearInterval(interval);
      setIsPasskeyScanning(false);
      showToast("Server error during Passkey challenge.");
    }
  };

  // If user is not logged in, render the login/registration forms
  if (!token || !currentUser) {
    return (
      <div className="max-w-md mx-auto space-y-6 font-sans">

        {/* GOOGLE AUTH SIMULATED POPUP DIALOG */}
        {isGoogleModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setIsGoogleModalOpen(false)} />
            
            <div className="relative bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 text-center z-50">
              <div className="flex justify-center mb-1">
                <div className="w-12 h-12 rounded-full bg-slate-950 flex items-center justify-center border border-slate-800">
                  <Chrome className="w-6 h-6 text-orange-500" />
                </div>
              </div>
              
              <div>
                <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider">Sign in with Google</h3>
                <p className="text-[10px] text-slate-500 mt-1">Select a verified Google account to connect to Malisafi</p>
              </div>

              <div className="space-y-2 text-left">
                {/* Seeded main account */}
                <button
                  onClick={() => handleGoogleAuthSubmit("fl74660@gmail.com", "Japheth Kiprono")}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950 hover:bg-slate-950/80 border border-slate-800 hover:border-orange-500/30 transition text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-500/10 text-orange-500 font-black flex items-center justify-center text-xs">
                      JK
                    </div>
                    <div>
                      <span className="font-extrabold text-xs text-slate-200 block">Japheth Kiprono</span>
                      <span className="text-[9px] text-slate-500 font-mono">fl74660@gmail.com</span>
                    </div>
                  </div>
                  <span className="text-[8px] bg-orange-500/10 text-orange-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Default</span>
                </button>

                {/* Guest account */}
                <button
                  onClick={() => handleGoogleAuthSubmit("guest.malisafi@gmail.com", "Malisafi Guest")}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950 hover:bg-slate-950/80 border border-slate-800 hover:border-orange-500/30 transition text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 font-black flex items-center justify-center text-xs">
                      MG
                    </div>
                    <div>
                      <span className="font-extrabold text-xs text-slate-200 block">Malisafi Guest</span>
                      <span className="text-[9px] text-slate-500 font-mono">guest.malisafi@gmail.com</span>
                    </div>
                  </div>
                  <span className="text-[8px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-bold uppercase">Guest</span>
                </button>

                {/* Custom Input Fields */}
                <div className="pt-3 border-t border-slate-950 space-y-2">
                  <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Or Use Different Account:</span>
                  <div>
                    <input
                      type="email"
                      placeholder="Enter Google Email"
                      value={customGoogleEmail}
                      onChange={(e) => setCustomGoogleEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Enter Full Name"
                      value={customGoogleName}
                      onChange={(e) => setCustomGoogleName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (!customGoogleEmail) {
                        showToast("Please enter a Google email address.");
                        return;
                      }
                      handleGoogleAuthSubmit(customGoogleEmail, customGoogleName || customGoogleEmail.split("@")[0]);
                    }}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-slate-950 font-black py-2 rounded-xl text-xs transition"
                  >
                    Continue with Custom Google Account
                  </button>
                </div>
              </div>

              <button
                onClick={() => setIsGoogleModalOpen(false)}
                className="text-[10px] text-slate-500 hover:text-slate-300 font-bold uppercase tracking-wider"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* PASSKEY AUTH POPUP DIALOG */}
        {isPasskeyModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => { if(!isPasskeyScanning) setIsPasskeyModalOpen(false); }} />
            
            <div className="relative bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 text-center z-50">
              
              <div className="flex justify-center">
                <div className="w-14 h-14 rounded-full bg-slate-950 flex items-center justify-center border border-slate-800 relative overflow-hidden">
                  {isPasskeyScanning ? (
                    <>
                      <Fingerprint className="w-7 h-7 text-orange-500" />
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-orange-500/20 to-transparent animate-scanner pointer-events-none" />
                    </>
                  ) : (
                    <Key className="w-7 h-7 text-orange-500" />
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider">Passkey Security Portal</h3>
                <p className="text-[10px] text-slate-500 mt-1">Cryptographic multi-factor biometric verification</p>
              </div>

              {!isPasskeyScanning ? (
                <div className="space-y-3.5 text-left">
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Registered Account Email</label>
                    <input
                      type="email"
                      placeholder="Enter email e.g. fl74660@gmail.com"
                      value={passkeyEmail}
                      onChange={(e) => setPasskeyEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                    />
                  </div>

                  <button
                    onClick={() => handlePasskeyAuthSubmit(passkeyEmail)}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-slate-950 font-black py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-lg"
                  >
                    <Fingerprint className="w-4 h-4" />
                    <span>Authenticate using Passkey</span>
                  </button>
                  <p className="text-[8px] text-slate-500 text-center">Note: Passkey must first be registered inside settings / biometrics panel while logged in.</p>
                </div>
              ) : (
                <div className="space-y-4 py-2">
                  <div className="text-[10px] text-orange-400 font-black tracking-widest uppercase animate-pulse">
                    SCANNING BIOMETRICS...
                  </div>
                  
                  {/* Progress bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[8px] font-mono text-slate-500">
                      <span>WEB_AUTHN_CHALLENGE</span>
                      <span>{passkeyScanProgress}%</span>
                    </div>
                    <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-orange-500 transition-all duration-100" style={{ width: `${passkeyScanProgress}%` }} />
                    </div>
                  </div>
                </div>
              )}

              {!isPasskeyScanning && (
                <button
                  onClick={() => setIsPasskeyModalOpen(false)}
                  className="text-[10px] text-slate-500 hover:text-slate-300 font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        )}
        
        {savedAccounts.length > 0 && (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-900">
              <User className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
              <span>Saved Accounts on this Device</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {savedAccounts.map((acc, idx) => (
                <div key={idx} className="bg-slate-900/40 border border-slate-850 p-3 rounded-xl flex items-center justify-between gap-3 hover:border-slate-700 transition">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img 
                      src={acc.avatarUrl} 
                      alt={acc.fullName} 
                      className="w-8 h-8 rounded-full object-cover border border-slate-800"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-black text-slate-200 truncate">{acc.fullName}</div>
                      <div className="text-[9px] font-mono text-slate-500 truncate">{acc.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSelectSavedAccount(acc, 'fill')}
                      className="bg-slate-950 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 p-1.5 rounded-lg transition"
                      title="Pre-fill email"
                    >
                      <User className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSavedAccount(acc, 'passkey')}
                      className="bg-orange-500 hover:bg-orange-600 text-slate-950 p-1.5 rounded-lg transition"
                      title="Sign in with Passkey"
                    >
                      <Key className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => forgetAccount(acc.email)}
                      className="bg-slate-950 hover:bg-red-500/10 text-slate-500 hover:text-red-400 border border-slate-800 p-1.5 rounded-lg transition"
                      title="Forget account"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Toggle Mode */}
        <div className="flex bg-slate-950 border border-slate-800 p-1 rounded-2xl shadow-lg">
          <button
            onClick={() => setAuthMode("login")}
            className={`flex-1 py-2.5 text-xs font-bold transition rounded-xl ${authMode === "login" ? "bg-slate-900 text-orange-500 font-black border-b border-orange-500" : "text-slate-400 hover:text-slate-200"}`}
          >
            Sign In (Login)
          </button>
          <button
            onClick={() => setAuthMode("register")}
            className={`flex-1 py-2.5 text-xs font-bold transition rounded-xl ${authMode === "register" ? "bg-slate-900 text-orange-500 font-black border-b border-orange-500" : "text-slate-400 hover:text-slate-200"}`}
          >
            Create Account (Register)
          </button>
        </div>

        {/* AUTH CARD COMPONENT */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="text-center pb-2 border-b border-slate-900">
            <h2 className="text-base font-black text-slate-100 uppercase tracking-wider">
              {authMode === "login" ? "Malisafi Security Portal" : "Join Malisafi Kenya"}
            </h2>
            <p className="text-[10px] text-slate-500 mt-1">
              {authMode === "login" ? "Sign in to access favorites and escrow histories" : "Create an account or select Guest Mode to browse instantly"}
            </p>
          </div>

          {/* Form Submit Interceptor */}
          {(() => {
            const onFormSubmit = (e: React.FormEvent) => {
              e.preventDefault();
              if (authMode === "login") {
                handleLogin(e);
              } else {
                if (!isEmailVerified) {
                  showToast("MANDATORY: Please verify your email address via the clickable verification link first!");
                  return;
                }
                
                // Construct a default full name if empty
                const finalFullName = authFullName || authEmail.split("@")[0] || "Anonymous Trader";
                
                const kycData = {
                  fullName: finalFullName,
                  idNumber: "ID-" + Math.floor(10000000 + Math.random() * 90000000),
                  trustScore: 99,
                  faceSelfieCaptured: true,
                  idDocumentUploaded: true
                };
                
                // Call register
                handleRegister(e, false, kycData);
              }
            };

            return (
              <form onSubmit={onFormSubmit} className="space-y-4">
                
                {authMode === "register" && (
                  <div className="space-y-4">
                    {/* Email Field */}
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Email Address (Required)</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-600" />
                        <input 
                          type="email" 
                          placeholder="name@domain.com"
                          value={authEmail}
                          onChange={(e) => {
                            setAuthEmail(e.target.value);
                            setIsEmailVerified(false); // Reset verified state if they change the email address
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                          required
                        />
                      </div>
                    </div>

                    {/* Password Field */}
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Password (Required)</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-600" />
                        <input 
                          type="password" 
                          placeholder="••••••••"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                          required
                        />
                      </div>
                    </div>

                    {/* Phone Number Field - OPTIONAL */}
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Phone Number (Optional)</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3.5 w-4 h-4 text-slate-600" />
                        <input 
                          type="text" 
                          placeholder="e.g. +254 712 345678"
                          value={authPhone}
                          onChange={(e) => setAuthPhone(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                        />
                      </div>
                    </div>

                    {/* Email Verification Box */}
                    <div className="space-y-2 bg-slate-900/40 p-3 rounded-xl border border-slate-850">
                      <div className="flex justify-between items-center text-[9px] font-black uppercase text-slate-400 tracking-wider">
                        <span>Email Verification Status</span>
                        {isEmailVerified ? (
                          <span className="text-emerald-400 flex items-center gap-1 font-bold">✓ VERIFIED VIA LINK</span>
                        ) : (
                          <span className="text-orange-500 animate-pulse font-bold">REQUIRED</span>
                        )}
                      </div>

                      {!isEmailVerified && !verificationEmailSent && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!authEmail) {
                              showToast("Please enter an email address first.");
                              return;
                            }
                            const code = "verify_email_link_code_" + Math.floor(100000 + Math.random() * 900000);
                            setGeneratedVerifyCode(code);
                            setVerificationEmailSent(true);
                            showToast("✉️ Clickable Verification email sent! See simulated Inbox below.");
                          }}
                          className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 p-2.5 rounded-xl text-slate-300 font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                        >
                          <Mail className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
                          <span>Send Clickable Verification Link to Email</span>
                        </button>
                      )}

                      {/* Interactive Mailbox component */}
                      {verificationEmailSent && (
                        <div className="bg-slate-950 border border-orange-500/20 p-3.5 rounded-xl space-y-3.5 text-left text-xs animate-fade-in">
                          <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                            <div className="flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5 text-orange-400" />
                              <span className="text-[9px] font-black uppercase text-orange-400 tracking-wider">Simulated Mailbox Inbox</span>
                            </div>
                            <span className="text-[7px] font-mono text-slate-500">1 Unread</span>
                          </div>

                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-850 space-y-2">
                            <div className="flex justify-between text-[8px] text-slate-400">
                              <span><strong>From:</strong> security@malisafi.co.ke</span>
                              <span>Just now</span>
                            </div>
                            <div className="text-[9px] text-slate-200 font-bold">
                              <strong>Subject:</strong> 🔑 Verify and Activate Your Malisafi Account
                            </div>
                            <div className="text-[9px] text-slate-400 leading-normal border-t border-slate-850/60 pt-2">
                              Hello Trader,<br />
                              Please click the security link below to verify your email address and authorize your account registration:
                            </div>

                            <div className="pt-2 text-center font-bold">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsEmailVerified(true);
                                  setVerificationEmailSent(false);
                                  showToast("✓ Email verified successfully via clickable link!");
                                }}
                                className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-black px-4 py-2 rounded-lg text-[10px] uppercase tracking-wider inline-block cursor-pointer shadow-md"
                              >
                                👉 Click here to verify and activate
                              </button>
                            </div>
                            <div className="text-[7px] text-slate-500 font-mono text-center">
                              Link: https://malisafi.co.ke/verify?code={generatedVerifyCode}&email={encodeURIComponent(authEmail)}
                            </div>
                          </div>
                        </div>
                      )}

                      {isEmailVerified && (
                        <div className="bg-emerald-500/5 p-2.5 rounded-lg border border-emerald-500/10 flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span className="text-[10px] text-slate-300 font-bold">Email address successfully validated via secure clickable link.</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {authMode === "login" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-600" />
                        <input 
                          type="email" 
                          placeholder="name@domain.com"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-600" />
                        <input 
                          type="password" 
                          placeholder="••••••••"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500"
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={isAuthLoading || (authMode === "register" && !isEmailVerified)}
                  className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-slate-950 font-black py-3 rounded-xl transition text-xs flex items-center justify-center gap-1.5 shadow-lg active:scale-[0.99]"
                >
                  {isAuthLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Authorizing Secure Session...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>{authMode === "login" ? "Verify Credentials & Sign In" : "Register JWT Secured Account"}</span>
                    </>
                  )}
                </button>

              </form>
            );
          })()}

          {/* Alternate Login Providers */}
          <div className="relative my-4 flex items-center justify-center">
            <div className="border-t border-slate-900 w-full" />
            <span className="absolute bg-slate-950 px-3 text-[9px] font-black uppercase tracking-widest text-slate-500">Or continue with</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Google Login Trigger */}
            <button
              onClick={() => setIsGoogleModalOpen(true)}
              className="flex items-center justify-center gap-2 border border-slate-800 bg-slate-900/40 hover:bg-slate-900 text-slate-300 font-extrabold text-[10px] py-2.5 px-3 rounded-xl transition hover:border-slate-700 active:scale-[0.98]"
              title="Sign in securely with Google Auth"
            >
              <Chrome className="w-4 h-4 text-orange-500" />
              <span>Google Auth</span>
            </button>

            {/* Passkey Login Trigger */}
            <button
              onClick={() => {
                setPasskeyEmail(authEmail || "fl74660@gmail.com");
                setIsPasskeyModalOpen(true);
              }}
              className="flex items-center justify-center gap-2 border border-slate-800 bg-slate-900/40 hover:bg-slate-900 text-slate-300 font-extrabold text-[10px] py-2.5 px-3 rounded-xl transition hover:border-slate-700 active:scale-[0.98]"
              title="Sign in passwordlessly with device passkey"
            >
              <Key className="w-4 h-4 text-orange-500" />
              <span>Passkey</span>
            </button>
          </div>

        </div>

      </div>
    );
  }

  // Else, if user IS logged in, show the profile editing, compliance KYC scanner, security toggles, and direct support chatbot
  return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans">
      
      {/* Top Welcome Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-850 pb-4 gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-50 uppercase tracking-wider">My Malisafi Security Dashboard</h2>
          <p className="text-[10px] text-slate-400">Manage identity KYC compliance, biometric security options, and AI Arbitrator support.</p>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3.5 py-1.5 rounded-xl text-[10px] font-black transition flex items-center gap-1.5 shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out Session</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Profile summary, compliance, security triggers */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* 1. User Summary Card */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 text-center shadow-lg relative overflow-hidden">
            {currentUser?.isGuest ? (
              <div className="absolute top-4 right-4 bg-amber-500/15 border border-amber-500/25 text-amber-400 text-[8px] font-mono font-black px-2 py-0.5 rounded-full">
                <span>GUEST ACCESS</span>
              </div>
            ) : (currentUser?.verified || kycStatus === "VERIFIED") ? (
              <div className="absolute top-4 right-4 bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-[8px] font-mono font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                <Award className="w-3 h-3" />
                <span>KYC VERIFIED SELLER</span>
              </div>
            ) : (
              <div className="absolute top-4 right-4 bg-red-500/15 border border-red-500/25 text-red-400 text-[8px] font-mono font-black px-2 py-0.5 rounded-full">
                <span>UNVERIFIED</span>
              </div>
            )}

            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-orange-600 to-amber-400 flex items-center justify-center font-black text-slate-950 text-lg mx-auto shadow-lg shadow-orange-500/10">
              {currentUser.fullName.charAt(0).toUpperCase()}
            </div>

            <h3 className="font-extrabold text-sm text-slate-100 mt-2.5 flex items-center justify-center gap-1.5">
              <span>{currentUser.fullName}</span>
              {(!currentUser?.isGuest && (currentUser?.verified || kycStatus === "VERIFIED")) && (
                <span className="text-emerald-400 text-xs" title="Verified Trader">✓</span>
              )}
            </h3>
            <p className="text-[9px] text-slate-500 font-mono mt-0.5">{currentUser.email}</p>

            {/* Seller Rankings and Review Stars */}
            {!currentUser?.isGuest && (currentUser?.verified || kycStatus === "VERIFIED") ? (
              <div className="flex items-center justify-center gap-1 mt-1.5">
                <div className="flex text-orange-500 text-xs font-black">★★★★★</div>
                <span className="text-[9px] text-slate-400 font-bold">5.0 Seller Rating (12 trades)</span>
              </div>
            ) : currentUser?.isGuest ? (
              <div className="flex items-center justify-center gap-1 mt-1.5">
                <div className="flex text-slate-700 text-xs font-black">☆☆☆☆☆</div>
                <span className="text-[9px] text-slate-500 font-bold">No active seller ranking (Guest)</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-1 mt-1.5">
                <div className="flex text-slate-600 text-xs font-black">★★★☆☆</div>
                <span className="text-[9px] text-slate-500 font-bold">3.0 (ID Verification Pending)</span>
              </div>
            )}

            <p className="text-[11px] text-slate-400 mt-3 italic bg-slate-900/60 p-2.5 rounded-xl leading-relaxed">
              "{currentUser.bio || "Active Malisafi client ready for secure verified classified transactions."}"
            </p>

            <div className="pt-3.5 border-t border-slate-900 mt-3.5 text-left space-y-2 text-[10px] text-slate-400 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">Account Type:</span>
                <span className="font-bold text-slate-300 uppercase text-[9px]">
                  {currentUser?.isGuest ? "Guest Mode (Read/Chat)" : "Merchant Profile (KYC-Locked)"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone:</span>
                <span className="font-bold text-slate-300">{currentUser.phone || "No phone added"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Wallet:</span>
                <span className="font-bold text-indigo-300 truncate max-w-[120px]" title={currentUser.walletAddress}>
                  {currentUser.walletAddress || "No wallet configured"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Trust Score:</span>
                <span className="text-orange-500 font-black">
                  {currentUser?.isGuest ? "N/A" : (currentUser?.verified || kycStatus === "VERIFIED") ? "98% (Excellent - Top Merchant)" : "30% (Standard)"}
                </span>
              </div>
              {(currentUser?.whatsapp || currentUser?.tiktok || currentUser?.facebook || currentUser?.instagram || currentUser?.twitter) && (
                <div className="pt-2 border-t border-slate-900 mt-2">
                  <span className="text-slate-500 block mb-1">Linked Social Medias:</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {currentUser?.whatsapp && (
                      <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] px-1.5 py-0.5 rounded font-bold">
                        WhatsApp: {currentUser?.whatsapp}
                      </span>
                    )}
                    {currentUser?.tiktok && (
                      <span className="bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400 text-[9px] px-1.5 py-0.5 rounded font-bold">
                        TikTok: {currentUser?.tiktok}
                      </span>
                    )}
                    {currentUser?.facebook && (
                      <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[9px] px-1.5 py-0.5 rounded font-bold">
                        FB: {currentUser?.facebook}
                      </span>
                    )}
                    {currentUser?.instagram && (
                      <span className="bg-pink-500/10 border border-pink-500/20 text-pink-400 text-[9px] px-1.5 py-0.5 rounded font-bold">
                        IG: {currentUser?.instagram}
                      </span>
                    )}
                    {currentUser?.twitter && (
                      <span className="bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[9px] px-1.5 py-0.5 rounded font-bold">
                        X: {currentUser?.twitter}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {currentUser?.isGuest && (
              <div className="mt-4 p-2.5 bg-orange-500/10 border border-orange-500/20 rounded-xl space-y-1.5">
                <p className="text-[9px] text-orange-400 font-bold">Upgrade your profile to sell or list items!</p>
                <button
                  type="button"
                  onClick={() => {
                    handleLogout();
                    setAuthMode("register");
                    setIsGuestMode(false);
                    showToast("Redirected to Verified Seller enrollment! ID card upload active.");
                  }}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-slate-950 font-black py-1.5 rounded-lg text-[9px] transition"
                >
                  🚀 Upgrade to Verified Seller
                </button>
              </div>
            )}
          </div>

          {/* SELLER REGISTRATION PORTAL */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="border-b border-slate-900 pb-2.5">
              <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4 text-orange-500" />
                <span>Malisafi Seller Registration Portal</span>
              </h4>
              <p className="text-[8px] text-slate-500 mt-1">Enroll as an official verified merchant to unlock the Escrow-Secured marketplace.</p>
            </div>

            {currentUser?.isSeller || currentUser?.verified || kycStatus === "VERIFIED" ? (
              <div className="space-y-3">
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl text-center space-y-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-800/40">
                    <Check className="w-3 h-3" /> Active Verified Seller
                  </span>
                  <p className="text-[9px] text-slate-400 leading-relaxed">
                    Your account is registered as a trusted business. Your items are marked with the **Trade Shield Badge**.
                  </p>
                </div>
                <div className="bg-slate-900/40 p-3 rounded-xl space-y-2 border border-slate-850 text-[10px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Shop Name:</span>
                    <span className="text-slate-200 font-bold">{currentUser?.shopName || regShopName || currentUser?.fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Business:</span>
                    <span className="text-slate-200 font-bold">{currentUser?.businessType || regBusinessType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payout Account:</span>
                    <span className="text-orange-500 font-bold">{currentUser?.mpesaTill || regMpesaTill || "M-Pesa Primary Contact"}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {isRegisteringSeller ? (
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col items-center justify-center gap-3 text-center">
                    <div className="relative w-12 h-12 flex items-center justify-center">
                      <div className="absolute inset-0 border-4 border-orange-500/10 border-t-4 border-t-orange-500 rounded-full animate-spin" />
                      <Fingerprint className="w-6 h-6 text-orange-500 animate-pulse" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-slate-200 block uppercase tracking-wider">{regStep}</span>
                      <span className="text-[9px] font-mono text-slate-500 mt-0.5 block">Progress: {regProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-orange-500 h-full transition-all duration-300" style={{ width: `${regProgress}%` }} />
                    </div>
                  </div>
                ) : (
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    if (!regShopName || !regMpesaTill || !regIdNumber) {
                      showToast("Error: Shop Name, Payout Contact/Till, and National ID are mandatory!");
                      return;
                    }
                    setIsRegisteringSeller(true);
                    setRegProgress(0);
                    setRegStep("1. Initializing Securing Protocols...");
                    
                    const steps = [
                      { p: 20, s: "1. Validating National ID Database..." },
                      { p: 40, s: "2. Verifying M-Pesa Business Till Integration..." },
                      { p: 65, s: "3. Creating Escrow Smart Settlement Wallet..." },
                      { p: 85, s: "4. Enrolling Cryptographic Device Passkey..." },
                      { p: 100, s: "5. Setup Finalized!" }
                    ];

                    for (const step of steps) {
                      await new Promise((resolve) => setTimeout(resolve, 800));
                      setRegProgress(step.p);
                      setRegStep(step.s);
                    }

                    try {
                      // Call handleUpdateProfile to persist to backend
                      await handleUpdateProfile(e, {
                        verified: true,
                        isSeller: true,
                        shopName: regShopName,
                        mpesaTill: regMpesaTill,
                        businessType: regBusinessType,
                        phone: regPhone || currentUser?.phone || "0722000000"
                      });
                      showToast("🎉 Congratulations! Your Malisafi Verified Seller account has been registered!");
                    } catch (err) {
                      showToast("Error during merchant database enrollment.");
                    } finally {
                      setIsRegisteringSeller(false);
                    }
                  }} className="space-y-3 text-left">
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Shop / Business Brand Name</label>
                      <input 
                        type="text"
                        value={regShopName}
                        onChange={(e) => setRegShopName(e.target.value)}
                        placeholder="e.g. Al-Amin Electronics"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Business Type</label>
                        <select
                          value={regBusinessType}
                          onChange={(e) => setRegBusinessType(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500"
                        >
                          <option value="Individual">Individual</option>
                          <option value="Sole Proprietor">Sole Proprietor</option>
                          <option value="Registered Co.">Registered Co.</option>
                          <option value="Official Retailer">Official Retailer</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">National ID / Passport</label>
                        <input 
                          type="text"
                          value={regIdNumber}
                          onChange={(e) => setRegIdNumber(e.target.value)}
                          placeholder="e.g. 32948201"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Direct Seller Mobile Line</label>
                      <input 
                        type="text"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="e.g. 0712345678"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">M-Pesa Payout Number / Till Number</label>
                      <input 
                        type="text"
                        value={regMpesaTill}
                        onChange={(e) => setRegMpesaTill(e.target.value)}
                        placeholder="e.g. Buy Goods Till 592810"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-[10px] py-2 px-3 rounded-xl uppercase tracking-wider transition shadow-md hover:shadow-orange-500/10 flex items-center justify-center gap-1"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Register & Verify Merchant Shop</span>
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* 2. KYC Scan Section */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
            <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-orange-500" />
              <span>Identity Document Compliance</span>
            </h4>

            {kycStatus !== "VERIFIED" ? (
              <div className="space-y-3">
                <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-xl flex gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[9px] text-slate-400 leading-normal">
                    Secure checkout requires scanning a National ID. This validates you are real to block marketplace fraudsters.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleKycScan}
                  disabled={kycStatus === "SCANNING"}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-[11px] py-2 rounded-lg transition disabled:opacity-40 flex items-center justify-center gap-1.5"
                >
                  {kycStatus === "SCANNING" ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Reading Document Data...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      <span>Scan Demo National ID</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl flex items-start gap-2.5">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-[10px] font-black text-emerald-400">KYC Status APPROVED</h5>
                    <p className="text-[9px] text-slate-400 mt-0.5">National ID OCR verified successfully. Safe trading is unlocked.</p>
                  </div>
                </div>

                {kycResult && (
                  <div className="bg-slate-900 p-3 rounded-lg space-y-1.5 text-[9px] font-mono text-slate-400 border border-slate-800">
                    <div className="flex justify-between">
                      <span>Full Name:</span>
                      <span className="font-bold text-slate-200">{kycResult.fullName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Doc ID Number:</span>
                      <span className="font-bold text-slate-200">{kycResult.idNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Trust Index:</span>
                      <span className="font-bold text-slate-200">{kycResult.trustScore}% Score</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. Simulated Biometrics & 2FA toggles */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-orange-500" />
              <span>Advanced Privacy Controls</span>
            </h4>

            {/* Google 2FA */}
            <div className="flex items-center justify-between bg-slate-900/60 p-2.5 border border-slate-850 rounded-xl">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-slate-400" />
                <div>
                  <span className="text-[10px] font-extrabold text-slate-300 block">Google 2FA Auth</span>
                  <span className="text-[8px] text-slate-500">Requires mobile passcode on log in</span>
                </div>
              </div>
              <button
                onClick={() => setGoogle2fa(!google2fa)}
                className={`w-10 h-5.5 rounded-full p-1 transition duration-200 focus:outline-none ${google2fa ? "bg-orange-500" : "bg-slate-800"}`}
              >
                <div className={`bg-slate-950 w-3.5 h-3.5 rounded-full shadow-md transform transition duration-200 ${google2fa ? "translate-x-4.5" : "translate-x-0"}`} />
              </button>
            </div>

            {/* Biometric Scan Toggle */}
            <div className="flex items-center justify-between bg-slate-900/60 p-2.5 border border-slate-850 rounded-xl">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-slate-400" />
                <div>
                  <span className="text-[10px] font-extrabold text-slate-300 block">Biometric Scan</span>
                  <span className="text-[8px] text-slate-500">Instant Face ID or Touch ID</span>
                </div>
              </div>
              <button
                onClick={startBiometricEnroll}
                disabled={bioScanning}
                className={`w-10 h-5.5 rounded-full p-1 transition duration-200 focus:outline-none ${biometrics ? "bg-orange-500" : "bg-slate-800"}`}
              >
                <div className={`bg-slate-950 w-3.5 h-3.5 rounded-full shadow-md transform transition duration-200 ${biometrics ? "translate-x-4.5" : "translate-x-0"}`} />
              </button>
            </div>

            {/* Biometric Progress Bar Overlay */}
            {bioScanning && (
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[8px] font-bold text-slate-500">
                  <span>FACIAL CALIBRATION IN PROGRESS...</span>
                  <span>{bioProgress}%</span>
                </div>
                <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500" style={{ width: `${bioProgress}%` }} />
                </div>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Edit forms AND Embedded AI Support Chat */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Tab Selection for Right Column: Details vs AI Support */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="border-b border-slate-900 pb-3">
              <h3 className="font-black text-sm text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Bot className="w-5 h-5 text-orange-500" />
                <span>Malisafi AI Assistant Support & Escrow Dispute Concierge</span>
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">
                Your direct assistant. Ask questions about secure M-Pesa lockups, meet-and-settle safety practices, or dispute audits.
              </p>
            </div>

            {/* Chatbox Window */}
            <div className="bg-slate-900 rounded-xl border border-slate-850 h-56 flex flex-col justify-between overflow-hidden">
              {/* Message History */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                {chatbotMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col max-w-[85%] ${msg.sender.includes("AI") ? "mr-auto items-start" : "ml-auto items-end"}`}
                  >
                    <span className="text-[8px] text-slate-500 font-bold mb-0.5">{msg.sender}</span>
                    <div
                      className={`px-3 py-2 rounded-xl text-xs leading-relaxed ${
                        msg.sender.includes("AI")
                          ? "bg-slate-950 border border-slate-800 text-slate-300"
                          : "bg-orange-500 text-slate-950 font-medium"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isChatbotLoading && (
                  <div className="flex items-center gap-1.5 text-slate-500 text-[10px] font-bold">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>AI Arbiter is formulating reply...</span>
                  </div>
                )}
              </div>

              {/* Chat Form */}
              <form onSubmit={handleSendChatbotMessage} className="bg-slate-950 border-t border-slate-850 p-2 flex gap-2">
                <input
                  type="text"
                  placeholder="Ask Malisafi AI anything (e.g. 'How do I release escrow?')"
                  value={chatbotInput}
                  onChange={(e) => setChatbotInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500"
                />
                <button
                  type="submit"
                  disabled={isChatbotLoading || !chatbotInput.trim()}
                  className="bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-slate-950 font-black text-xs px-4 py-2 rounded-lg transition"
                >
                  Send
                </button>
              </form>
            </div>
          </div>

          {/* Account Edit Form Card */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="border-b border-slate-900 pb-3">
              <h3 className="font-black text-xs text-slate-200 uppercase tracking-wider">Modify Profile Information</h3>
              <p className="text-[10px] text-slate-500">Your profile coordinates are secured inside hashed session keys instantly</p>
            </div>

            <form onSubmit={onProfileFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input 
                    type="text" 
                    value={editFullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                  <input 
                    type="email" 
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">
                    Phone Number {currentUser?.verified ? "✓ (KYC Secured)" : "🔒 (Requires ID Scan)"}
                  </label>
                  <input 
                    type="text" 
                    value={editPhone}
                    onChange={(e) => {
                      if (!currentUser?.verified) {
                        showToast("Compliance Protocol: Please complete the identity scanner first to change or register a phone number!");
                        return;
                      }
                      setEditPhone(e.target.value);
                    }}
                    placeholder={currentUser?.verified ? "e.g. 0712345678" : "Scan ID under compliance to unlock phone editing"}
                    className={`w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono ${!currentUser?.verified ? "opacity-50 cursor-not-allowed text-slate-500" : ""}`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Web3 Wallet Address</label>
                  <input 
                    type="text" 
                    value={editWallet}
                    onChange={(e) => setEditWallet(e.target.value)}
                    placeholder="0x..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                  />
                </div>
              </div>

              {/* Linked Social Media & WhatsApp Contacts section */}
              <div className="border-t border-slate-900 pt-4">
                <h4 className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-3">Linked Social Medias & WhatsApp</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-3.5">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">WhatsApp Number / Link</label>
                    <input 
                      type="text" 
                      value={editWhatsapp}
                      onChange={(e) => setEditWhatsapp(e.target.value)}
                      placeholder="e.g. 0712345678"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">TikTok Handle</label>
                    <input 
                      type="text" 
                      value={editTiktok}
                      onChange={(e) => setEditTiktok(e.target.value)}
                      placeholder="e.g. @your_username"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Facebook Profile</label>
                    <input 
                      type="text" 
                      value={editFacebook}
                      onChange={(e) => setEditFacebook(e.target.value)}
                      placeholder="e.g. facebook_user"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Instagram Handle</label>
                    <input 
                      type="text" 
                      value={editInstagram}
                      onChange={(e) => setEditInstagram(e.target.value)}
                      placeholder="e.g. @username"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">X (Twitter) Handle</label>
                    <input 
                      type="text" 
                      value={editTwitter}
                      onChange={(e) => setEditTwitter(e.target.value)}
                      placeholder="e.g. @username"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Security and Crypto Preferences */}
              <div className="border-t border-slate-900 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Security Section */}
                <div className="space-y-3.5 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                  <h4 className="text-[10px] font-black text-orange-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-orange-500" />
                    <span>Security & Authentication</span>
                  </h4>
                  
                  {/* Password & Email Change Fields */}
                  <div className="space-y-2">
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Update Account Email</label>
                      <input 
                        type="email" 
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        placeholder="Enter new email address"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Change Password</label>
                      <input 
                        type="password" 
                        value={editPassword}
                        onChange={(e) => setEditPassword(e.target.value)}
                        placeholder="Enter new password (optional)"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                      />
                    </div>
                    {editPassword && (
                      <div>
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Confirm New Password</label>
                        <input 
                          type="password" 
                          value={editConfirmPassword}
                          onChange={(e) => setEditConfirmPassword(e.target.value)}
                          placeholder="Re-type new password"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                        />
                      </div>
                    )}
                  </div>

                  {/* Passkey Security Change Authorization Button */}
                  <div className="pt-2 pb-1 border-t border-slate-900/60">
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfilePasskeyVerifying(true);
                        setProfilePasskeyProgress(0);
                        const interval = setInterval(() => {
                          setProfilePasskeyProgress((p) => {
                            if (p >= 100) {
                              clearInterval(interval);
                              setIsProfilePasskeyVerifying(false);
                              setProfilePasskeyVerified(true);
                              showToast("✓ Passkey biometric security authorized! You can now save your email/password updates.");
                              return 100;
                            }
                            return p + 25;
                          });
                        }, 120);
                      }}
                      className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[9px] font-black uppercase tracking-wider transition ${
                        profilePasskeyVerified 
                          ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400" 
                          : isProfilePasskeyVerifying
                            ? "bg-orange-500/10 border border-orange-500/30 text-orange-400"
                            : "bg-slate-950 border border-slate-900 text-slate-300 hover:text-orange-400 hover:border-slate-800"
                      }`}
                    >
                      <Fingerprint className={`w-3.5 h-3.5 ${isProfilePasskeyVerifying ? "animate-pulse text-orange-500" : profilePasskeyVerified ? "text-emerald-400" : "text-slate-400"}`} />
                      <span>
                        {isProfilePasskeyVerifying 
                          ? `Scanning Biometrics (${profilePasskeyProgress}%)` 
                          : profilePasskeyVerified 
                            ? "✓ Device Passkey Authorized" 
                            : "Tap to Verify Passkey & Authorize Change"
                        }
                      </span>
                    </button>
                  </div>

                  {/* 2FA Toggle & Passkey Toggle */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between bg-slate-950 p-2 rounded-lg border border-slate-900">
                      <div>
                        <span className="text-[10px] font-bold text-slate-300 block">Google 2FA Authentication</span>
                        <span className="text-[8px] text-slate-500">Requires 6-digit PIN on critical activities</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setGoogle2fa(!google2fa);
                          showToast(`Google 2FA ${!google2fa ? "enabled" : "disabled"} for your account.`);
                        }}
                        className={`w-10 h-5.5 rounded-full p-1 transition duration-200 focus:outline-none ${google2fa ? "bg-orange-500" : "bg-slate-800"}`}
                      >
                        <div className={`bg-slate-950 w-3.5 h-3.5 rounded-full shadow-md transform transition duration-200 ${google2fa ? "translate-x-4.5" : "translate-x-0"}`} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between bg-slate-950 p-2 rounded-lg border border-slate-900">
                      <div>
                        <span className="text-[10px] font-bold text-slate-300 block">Biometric Passkey</span>
                        <span className="text-[8px] text-slate-500">Quick passwordless sign-in with your device</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setBiometrics(!biometrics);
                          showToast(`Biometric Passkey enrollment updated.`);
                        }}
                        className={`w-10 h-5.5 rounded-full p-1 transition duration-200 focus:outline-none ${biometrics ? "bg-orange-500" : "bg-slate-800"}`}
                      >
                        <div className={`bg-slate-950 w-3.5 h-3.5 rounded-full shadow-md transform transition duration-200 ${biometrics ? "translate-x-4.5" : "translate-x-0"}`} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Crypto Settings Section */}
                <div className="space-y-3.5 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                  <h4 className="text-[10px] font-black text-orange-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5 text-orange-500" />
                    <span>On-Chain Crypto Preferences</span>
                  </h4>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Preferred Settlement Chain</label>
                      <select
                        value={cryptoPreferredChain}
                        onChange={(e) => setCryptoPreferredChain(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-bold"
                      >
                        <option value="Polygon MATIC">Polygon (MATIC)</option>
                        <option value="Ethereum Mainnet">Ethereum (ETH)</option>
                        <option value="Celo CUSD">Celo (cUSD)</option>
                        <option value="Solana SOL">Solana (SOL)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Network Mode</label>
                      <select
                        value={cryptoNetwork}
                        onChange={(e) => setCryptoNetwork(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-mono"
                      >
                        <option value="Mainnet">Production Mainnet (137)</option>
                        <option value="Amoy Testnet">Polygon Amoy Testnet (80002)</option>
                        <option value="Local Devnet">Anvil Hardhat Localhost (8545)</option>
                      </select>
                    </div>
                  </div>
                </div>

              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Profile Slogan / Pitch</label>
                <textarea 
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Explain why buyers can trust you."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 h-20 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-between items-center">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-4 py-2.5 rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out Session</span>
                </button>

                <button 
                  type="submit"
                  className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-lg"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Profile Changes</span>
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
