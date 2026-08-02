import React, { useState, useEffect } from "react";
import { 
  X, 
  Coins, 
  Fingerprint, 
  Volume2, 
  Lock, 
  Key, 
  Sparkles, 
  Sliders,
  Activity,
  Server,
  Upload,
  Trash2,
  Eye,
  Check,
  AlertCircle,
  Database,
  RefreshCw,
  FileText,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Copy,
  Plus
} from "lucide-react";

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isWalletConnected: boolean;
  walletAddress: string;
  connectMockWallet: () => void;
  deviceDiagnostics: any;
  forcedDeviceMode: "auto" | "mobile" | "desktop";
  setForcedDeviceMode: (mode: "auto" | "mobile" | "desktop") => void;
}

export default function SettingsDrawer({
  isOpen,
  onClose,
  isWalletConnected,
  walletAddress,
  connectMockWallet,
  deviceDiagnostics,
  forcedDeviceMode,
  setForcedDeviceMode
}: SettingsDrawerProps) {
  // Local preferences states
  const [isHapticEnabled, setIsHapticEnabled] = useState<boolean>(() => {
    return localStorage.getItem("malisafi_haptics") !== "false";
  });
  const [isBiometricsEnabled, setIsBiometricsEnabled] = useState<boolean>(() => {
    return localStorage.getItem("malisafi_biometrics") !== "false";
  });
  const [hapticIntensity, setHapticIntensity] = useState<"light" | "medium" | "heavy">(() => {
    return (localStorage.getItem("malisafi_haptic_intensity") as any) || "light";
  });

  // Simulated biometrics states
  const [isRegisteringBiometrics, setIsRegisteringBiometrics] = useState(false);
  const [biometricsProgress, setBiometricsProgress] = useState(0);
  const [isBiometricsRegistered, setIsBiometricsRegistered] = useState<boolean>(() => {
    return localStorage.getItem("malisafi_biometrics_registered") === "true";
  });
  const [isTestingBiometrics, setIsTestingBiometrics] = useState(false);
  const [testBiometricsResult, setTestBiometricsResult] = useState<string | null>(null);

  // MinIO Distributed Storage State variables
  const [minioEnabled, setMinioEnabled] = useState(false);
  const [minioEndPoint, setMinioEndPoint] = useState("play.min.io");
  const [minioPort, setMinioPort] = useState(443);
  const [minioUseSSL, setMinioUseSSL] = useState(true);
  const [minioAccessKey, setMinioAccessKey] = useState("minioadmin");
  const [minioSecretKey, setMinioSecretKey] = useState("minioadmin");
  const [minioBucketName, setMinioBucketName] = useState("malisafi-storage");
  const [minioLicenseKey, setMinioLicenseKey] = useState("MINIO-LIC-MALI-SAFI-DEMO-2026-X8");
  const [minioLicenseStatus, setMinioLicenseStatus] = useState("Licensed (Sandbox/Trial)");
  const [minioLicenseApiUrl, setMinioLicenseApiUrl] = useState("https://licensing.minio.dev/api/v1/verify");
  
  // Storage UI states
  const [isTestingMinio, setIsTestingMinio] = useState(false);
  const [testMinioResult, setTestMinioResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isValidatingLicense, setIsValidatingLicense] = useState(false);
  const [licenseResult, setLicenseResult] = useState<{ success: boolean; message: string } | null>(null);
  
  // Object explorer states
  const [minioObjects, setMinioObjects] = useState<any[]>([]);
  const [isLoadingObjects, setIsLoadingObjects] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToastNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // 1. Fetch MinIO settings on Drawer Open
  useEffect(() => {
    if (isOpen) {
      fetch("/api/minio/config")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.config) {
            const cfg = data.config;
            setMinioEnabled(cfg.enabled);
            setMinioEndPoint(cfg.endPoint);
            setMinioPort(cfg.port);
            setMinioUseSSL(cfg.useSSL);
            setMinioAccessKey(cfg.accessKey);
            setMinioSecretKey(cfg.secretKey);
            setMinioBucketName(cfg.bucketName);
            setMinioLicenseKey(cfg.licenseKey || "");
            setMinioLicenseStatus(cfg.licenseStatus || "Unlicensed");
            setMinioLicenseApiUrl(cfg.licenseApiUrl || "https://licensing.minio.dev/api/v1/verify");
          }
        })
        .catch((err) => console.error("[MINIO CLIENT] Config load failed:", err));
    }
  }, [isOpen]);

  // 2. Load objects if MinIO is active
  const fetchObjectsList = async () => {
    if (!minioEnabled) return;
    setIsLoadingObjects(true);
    try {
      const res = await fetch("/api/minio/objects");
      const data = await res.json();
      if (data.success && data.objects) {
        setMinioObjects(data.objects);
      }
    } catch (e) {
      console.error("[MINIO CLIENT] Failed to fetch storage objects:", e);
    } finally {
      setIsLoadingObjects(false);
    }
  };

  useEffect(() => {
    if (minioEnabled && isOpen) {
      fetchObjectsList();
    }
  }, [minioEnabled, isOpen]);

  // 3. Save Configuration Handler
  const handleSaveMinioConfig = async (overrideEnabled?: boolean) => {
    const targetEnabled = overrideEnabled !== undefined ? overrideEnabled : minioEnabled;
    try {
      const res = await fetch("/api/minio/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: targetEnabled,
          endPoint: minioEndPoint,
          port: Number(minioPort),
          useSSL: minioUseSSL,
          accessKey: minioAccessKey,
          secretKey: minioSecretKey,
          bucketName: minioBucketName,
          licenseKey: minioLicenseKey,
          licenseApiUrl: minioLicenseApiUrl
        })
      });
      const data = await res.json();
      if (data.success) {
        showToastNotification("✓ MinIO configurations stored successfully!");
        if (targetEnabled) {
          fetchObjectsList();
        }
      }
    } catch (e) {
      showToastNotification("Error preserving MinIO server connection keys.");
    }
  };

  // 4. Test connection & create bucket
  const handleTestMinio = async () => {
    setIsTestingMinio(true);
    setTestMinioResult(null);
    try {
      // Save current form inputs first
      await fetch("/api/minio/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: true, // force enable for the test validation
          endPoint: minioEndPoint,
          port: Number(minioPort),
          useSSL: minioUseSSL,
          accessKey: minioAccessKey,
          secretKey: minioSecretKey,
          bucketName: minioBucketName,
          licenseKey: minioLicenseKey,
          licenseApiUrl: minioLicenseApiUrl
        })
      });

      const res = await fetch("/api/minio/test", { method: "POST" });
      const data = await res.json();
      setTestMinioResult({ success: data.success, message: data.message });
      if (data.success) {
        setMinioEnabled(true);
        showToastNotification("🎉 MinIO connectivity is active!");
        fetchObjectsList();
      }
    } catch (e: any) {
      setTestMinioResult({ success: false, message: e.message || "Failed request to MinIO API server." });
    } finally {
      setIsTestingMinio(false);
    }
  };

  // 5. Validate license key
  const handleValidateLicense = async () => {
    if (!minioLicenseKey) {
      showToastNotification("License key cannot be empty!");
      return;
    }
    setIsValidatingLicense(true);
    setLicenseResult(null);
    try {
      const res = await fetch("/api/minio/license/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          licenseKey: minioLicenseKey,
          licenseApiUrl: minioLicenseApiUrl
        })
      });
      const data = await res.json();
      setLicenseResult({ success: data.success, message: data.message });
      if (data.success) {
        setMinioLicenseStatus(data.licenseStatus);
        showToastNotification("✓ License activated and verified!");
      }
    } catch (e: any) {
      setLicenseResult({ success: false, message: e.message || "Licensing system communication failure." });
    } finally {
      setIsValidatingLicense(false);
    }
  };

  // 6. Upload manual file
  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingFile(true);
    setUploadProgress(15);
    
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        setUploadProgress(50);
        const base64Data = reader.result as string;
        
        try {
          const res = await fetch("/api/minio/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileData: base64Data,
              fileName: `${Date.now()}_${file.name}`,
              fileType: file.type
            })
          });
          setUploadProgress(85);
          const data = await res.json();
          setUploadProgress(100);
          if (data.success) {
            showToastNotification("🎉 Object uploaded successfully to MinIO!");
            fetchObjectsList();
          } else {
            showToastNotification("Upload failed: " + data.message);
          }
        } catch (err: any) {
          showToastNotification("Upload API issue: " + err.message);
        } finally {
          setTimeout(() => {
            setIsUploadingFile(false);
            setUploadProgress(0);
          }, 800);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setIsUploadingFile(false);
      showToastNotification("Failed to parse file buffer.");
    }
  };

  // 7. Delete manual file
  const handleDeleteObject = async (name: string) => {
    try {
      const res = await fetch(`/api/minio/objects/${encodeURIComponent(name)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        showToastNotification("✓ Object purged successfully.");
        fetchObjectsList();
      } else {
        showToastNotification("Purging failed: " + data.message);
      }
    } catch (e) {
      showToastNotification("Failed to purge object from bucket.");
    }
  };

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem("malisafi_haptics", String(isHapticEnabled));
  }, [isHapticEnabled]);

  useEffect(() => {
    localStorage.setItem("malisafi_biometrics", String(isBiometricsEnabled));
  }, [isBiometricsEnabled]);

  useEffect(() => {
    localStorage.setItem("malisafi_haptic_intensity", hapticIntensity);
  }, [hapticIntensity]);

  useEffect(() => {
    localStorage.setItem("malisafi_biometrics_registered", String(isBiometricsRegistered));
  }, [isBiometricsRegistered]);

  // Synthesizer-based Haptic Audio click function
  const triggerHaptic = (type: "light" | "medium" | "heavy" | "success" | "error" = "light") => {
    const hapticsEnabled = localStorage.getItem("malisafi_haptics") !== "false";
    if (!hapticsEnabled) return;

    const intensity = localStorage.getItem("malisafi_haptic_intensity") || "light";
    let actualType = type;
    if (type === "light" || type === "medium" || type === "heavy") {
      actualType = intensity as any;
    }

    // 1. Real device vibration if supported
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      if (actualType === "light") navigator.vibrate(10);
      else if (actualType === "medium") navigator.vibrate(25);
      else if (actualType === "heavy") navigator.vibrate(50);
      else if (actualType === "success") navigator.vibrate([30, 40, 30]);
      else if (actualType === "error") navigator.vibrate([60, 50, 60]);
    }

    // 2. Synthesized audio "haptic thump" to simulate physical force
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (actualType === "light") {
          osc.frequency.setValueAtTime(120, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.08);
          gain.gain.setValueAtTime(0.08, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.08);
          osc.start();
          osc.stop(ctx.currentTime + 0.08);
        } else if (actualType === "medium") {
          osc.frequency.setValueAtTime(150, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.12);
          gain.gain.setValueAtTime(0.12, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.12);
          osc.start();
          osc.stop(ctx.currentTime + 0.12);
        } else if (actualType === "heavy") {
          osc.frequency.setValueAtTime(180, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.18);
          gain.gain.setValueAtTime(0.18, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.18);
          osc.start();
          osc.stop(ctx.currentTime + 0.18);
        } else if (actualType === "success") {
          osc.frequency.setValueAtTime(220, ctx.currentTime);
          osc.frequency.setValueAtTime(260, ctx.currentTime + 0.05);
          gain.gain.setValueAtTime(0.1, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.12);
          osc.start();
          osc.stop(ctx.currentTime + 0.12);
        } else if (actualType === "error") {
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(90, ctx.currentTime);
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.25);
          osc.start();
          osc.stop(ctx.currentTime + 0.25);
        }
      }
    } catch (e) {
      // Audio context blocked
    }
  };

  useEffect(() => {
    (window as any).triggerMalisafiHaptic = triggerHaptic;
    return () => {
      delete (window as any).triggerMalisafiHaptic;
    };
  }, []);

  const startBiometricsRegistration = () => {
    setIsRegisteringBiometrics(true);
    setBiometricsProgress(0);
    triggerHaptic("medium");

    const interval = setInterval(() => {
      setBiometricsProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRegisteringBiometrics(false);
          setIsBiometricsRegistered(true);
          triggerHaptic("success");
          return 100;
        }
        triggerHaptic("light");
        return prev + 20;
      });
    }, 200);
  };

  const testBiometricsVerify = () => {
    setIsTestingBiometrics(true);
    setTestBiometricsResult(null);
    triggerHaptic("heavy");

    setTimeout(() => {
      setIsTestingBiometrics(false);
      if (isBiometricsRegistered && isBiometricsEnabled) {
        setTestBiometricsResult("SUCCESS: FaceID / Passkey verified. Hardware token: 0x9f...2d");
        triggerHaptic("success");
      } else {
        setTestBiometricsResult("FAILED: Biometrics disabled or not registered on this device.");
        triggerHaptic("error");
      }
    }, 1200);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99] bg-slate-900 border-2 border-orange-500 text-orange-400 font-extrabold text-[11px] uppercase tracking-wider py-2.5 px-4 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-orange-500 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}
      {/* Backdrop overlay */}
      <div 
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md sm:max-w-lg bg-slate-950 border-l border-slate-800 shadow-2xl flex flex-col justify-between">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Header section */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-orange-500 animate-pulse" />
                <h2 className="text-sm font-black text-slate-100 uppercase tracking-wider">Malisafi Preferences</h2>
              </div>
              <button 
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Symmetrical Settings Grid / Panels */}
            <div className="space-y-4">
              
              {/* Panel 1: Hardware Biometrics & Passkeys */}
              <div className="space-y-3 bg-slate-900/40 border border-slate-800/80 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                    <Fingerprint className="w-4 h-4 text-orange-500" />
                    <span>Hardware Biometrics & Passkeys</span>
                  </h3>
                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full font-mono ${isBiometricsRegistered && isBiometricsEnabled ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-900 text-slate-500 border border-slate-800"}`}>
                    {isBiometricsRegistered && isBiometricsEnabled ? "REGISTERED & ACTIVE" : "NOT CONFIGURED"}
                  </span>
                </div>
                
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Secure your classified transactions and escrow releases using native FaceID, fingerprint biometric checks, or cryptographic device passkeys.
                </p>

                {/* Toggles */}
                <div className="space-y-2 bg-slate-950/80 p-3 rounded-lg border border-slate-900">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-slate-300 font-medium">Enable Biometric Verification</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsBiometricsEnabled(!isBiometricsEnabled);
                        triggerHaptic("medium");
                      }}
                      className={`w-9 h-5 rounded-full transition-colors relative focus:outline-none ${isBiometricsEnabled ? "bg-orange-500" : "bg-slate-800"}`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full bg-slate-950 absolute top-0.75 transition-transform ${isBiometricsEnabled ? "translate-x-4.5" : "translate-x-1"}`} />
                    </button>
                  </div>

                  <div className="border-t border-slate-900/50 my-1 pt-1 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Key className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-slate-400 text-[11px]">Passkey Token Status</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 font-bold">
                      {isBiometricsRegistered ? "0x3bF...5a2d" : "No token"}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2">
                  {isRegisteringBiometrics ? (
                    <div className="col-span-2 bg-slate-950 p-2.5 rounded-lg border border-orange-500/10 flex flex-col justify-center gap-1.5">
                      <div className="flex justify-between text-[9px] font-mono text-slate-500">
                        <span className="animate-pulse">ENROLLING FINGERPRINT / FACEID...</span>
                        <span>{biometricsProgress}%</span>
                      </div>
                      <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500 transition-all duration-100" style={{ width: `${biometricsProgress}%` }} />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={startBiometricsRegistration}
                      className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-orange-500/20 text-slate-200 hover:text-white font-extrabold py-2 rounded-lg transition text-[10px] flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3 h-3 text-orange-400" />
                      <span>{isBiometricsRegistered ? "RE-REGISTER PASKEY" : "REGISTER BIOMETRICS"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={testBiometricsVerify}
                    disabled={isTestingBiometrics || isRegisteringBiometrics}
                    className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-orange-500/20 text-slate-200 hover:text-white font-extrabold py-2 rounded-lg transition text-[10px] flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <Fingerprint className="w-3 h-3 text-indigo-400" />
                    <span>{isTestingBiometrics ? "SCANNING..." : "TEST VERIFY"}</span>
                  </button>
                </div>

                {testBiometricsResult && (
                  <div className={`p-2.5 rounded-lg border text-[10px] font-medium leading-relaxed font-mono ${testBiometricsResult.startsWith("SUCCESS") ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-400" : "bg-red-500/5 border-red-500/10 text-red-400"}`}>
                    {testBiometricsResult}
                  </div>
                )}
              </div>

              {/* Panel 2: Haptic Feedback Engine */}
              <div className="space-y-3 bg-slate-900/40 border border-slate-800/80 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                    <Volume2 className="w-4 h-4 text-indigo-400" />
                    <span>Haptic Engine & Audio Thumps</span>
                  </h3>
                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full font-mono ${isHapticEnabled ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" : "bg-slate-900 text-slate-500 border border-slate-800"}`}>
                    {isHapticEnabled ? "ACTIVE ENGINE" : "MUTED"}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Receive subtle tactical haptic feedback vibrations (for mobile) and synthesized physical audio thumps (for desktop) during actions and menu toggles.
                </p>

                {/* Switch */}
                <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-900 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-slate-300 font-medium">Enable Actions Haptic</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsHapticEnabled(!isHapticEnabled);
                        // Trigger haptic synthesis immediately to test setting change
                        setTimeout(() => {
                          const enabled = localStorage.getItem("malisafi_haptics") !== "false";
                          if (!enabled) return;
                          try {
                            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
                            if (AudioCtx) {
                              const ctx = new AudioCtx();
                              const osc = ctx.createOscillator();
                              const gain = ctx.createGain();
                              osc.connect(gain);
                              gain.connect(ctx.destination);
                              osc.frequency.setValueAtTime(150, ctx.currentTime);
                              gain.gain.setValueAtTime(0.1, ctx.currentTime);
                              gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.1);
                              osc.start();
                              osc.stop(ctx.currentTime + 0.1);
                            }
                          } catch (e) {}
                        }, 50);
                      }}
                      className={`w-9 h-5 rounded-full transition-colors relative focus:outline-none ${isHapticEnabled ? "bg-indigo-500" : "bg-slate-800"}`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full bg-slate-950 absolute top-0.75 transition-transform ${isHapticEnabled ? "translate-x-4.5" : "translate-x-1"}`} />
                    </button>
                  </div>

                  {/* Intensity Selector */}
                  {isHapticEnabled && (
                    <div className="space-y-1.5 pt-1.5 border-t border-slate-900/50">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">ENGINE INTENSITY RATING:</span>
                      <div className="grid grid-cols-3 gap-1 bg-slate-900 p-0.5 rounded-md border border-slate-850">
                        {(["light", "medium", "heavy"] as const).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => {
                              setHapticIntensity(lvl);
                              setTimeout(() => {
                                try {
                                  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
                                  if (AudioCtx) {
                                    const ctx = new AudioCtx();
                                    const osc = ctx.createOscillator();
                                    const gain = ctx.createGain();
                                    osc.connect(gain);
                                    gain.connect(ctx.destination);
                                    if (lvl === "light") {
                                      osc.frequency.setValueAtTime(120, ctx.currentTime);
                                      gain.gain.setValueAtTime(0.08, ctx.currentTime);
                                    } else if (lvl === "medium") {
                                      osc.frequency.setValueAtTime(150, ctx.currentTime);
                                      gain.gain.setValueAtTime(0.12, ctx.currentTime);
                                    } else {
                                      osc.frequency.setValueAtTime(180, ctx.currentTime);
                                      gain.gain.setValueAtTime(0.18, ctx.currentTime);
                                    }
                                    gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.1);
                                    osc.start();
                                    osc.stop(ctx.currentTime + 0.1);
                                  }
                                } catch (e) {}
                              }, 50);
                            }}
                            className={`text-[9px] font-black uppercase py-1 rounded transition ${hapticIntensity === lvl ? "bg-indigo-500 text-slate-950" : "text-slate-400 hover:text-slate-200"}`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Button to Test */}
                <button
                  type="button"
                  onClick={() => triggerHaptic("medium")}
                  disabled={!isHapticEnabled}
                  className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/30 text-slate-200 hover:text-white font-extrabold py-2 rounded-xl transition text-[10px] flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Sliders className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                  <span>TAP TO FIRE DEVICE HAPTICS ENGINE</span>
                </button>
              </div>

              {/* Panel 3: Crypto Wallet Gateway (Yang Escrows) */}
              <div className="space-y-3 bg-slate-900/40 border border-slate-800/80 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-emerald-400" />
                    <span>Crypto Wallet Gateway (Web3 Escrows)</span>
                  </h3>
                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full font-mono ${isWalletConnected ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-900 text-slate-500 border border-slate-800"}`}>
                    {isWalletConnected ? "CONNECTED" : "OFFLINE"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Connect your Ethereum-compatible wallet to interface directly with our secure Solidity contract on the Polygon MATIC network.
                </p>

                {!isWalletConnected ? (
                  <button 
                    onClick={connectMockWallet}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-slate-50 font-black py-2.5 rounded-xl transition text-xs flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Coins className="w-4 h-4 text-indigo-300" />
                    <span>Connect Web3 Wallet (MetaMask)</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="bg-slate-950 border border-indigo-500/20 p-3 rounded-lg flex items-center justify-between">
                      <div>
                        <span className="text-[9px] text-slate-500 font-mono block">Connected Address:</span>
                        <span className="text-xs font-mono font-bold text-indigo-300">{walletAddress}</span>
                      </div>
                      <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-full">ACTIVE</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-bold">Simulated Balance:</span>
                      <span className="text-slate-200 font-mono font-black">150.00 MATIC (~$75.40 USD)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Panel 4: Sensed Device Diagnostics & Responsive Layout Settings */}
              <div className="space-y-3 bg-slate-900/40 border border-slate-800/80 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-orange-500" />
                    <span>Device Sensing & Layout Controller</span>
                  </h3>
                  <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full font-mono bg-orange-500/10 text-orange-400 border border-orange-500/20">
                    SENSING ACTIVE
                  </span>
                </div>
                
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Toggle between automated device layout sensing or force the application to adapt to mobile or desktop-responsive viewports regardless of browser resolution.
                </p>

                {/* Forced Mode Buttons */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">FORCE VIEWPORT INTERFACE:</span>
                  <div className="grid grid-cols-3 gap-1 bg-slate-900 p-0.5 rounded-md border border-slate-800">
                    {(["auto", "mobile", "desktop"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setForcedDeviceMode(mode);
                          triggerHaptic("medium");
                        }}
                        className={`text-[9px] font-black uppercase py-1.5 rounded transition ${forcedDeviceMode === mode ? "bg-orange-500 text-slate-950" : "text-slate-400 hover:text-slate-250 hover:bg-slate-800"}`}
                      >
                        {mode === "auto" ? "Auto (Sense)" : mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sensed Browser Diagnostics Readout */}
                <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-900 space-y-2">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">REAL-TIME BROWSER DIAGNOSTICS:</span>
                  <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 text-[10px] font-mono">
                    <div className="flex justify-between border-b border-slate-900/40 pb-0.5">
                      <span className="text-slate-500">Viewport:</span>
                      <span className="text-slate-300 font-bold">{deviceDiagnostics.width}x{deviceDiagnostics.height}px</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/40 pb-0.5">
                      <span className="text-slate-500">Touch Interface:</span>
                      <span className="text-slate-300 font-bold">{deviceDiagnostics.touchSupported ? "Supported" : "No"}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/40 pb-0.5">
                      <span className="text-slate-500">OS/Platform:</span>
                      <span className="text-slate-300 font-bold truncate max-w-[90px]">{deviceDiagnostics.platform}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/40 pb-0.5">
                      <span className="text-slate-500">Locale/Lang:</span>
                      <span className="text-slate-300 font-bold">{deviceDiagnostics.language}</span>
                    </div>
                    <div className="col-span-2 pt-1">
                      <span className="text-slate-500 block text-[9px] uppercase tracking-wider mb-0.5">User Agent:</span>
                      <span className="text-slate-400 text-[8px] leading-tight block break-all font-mono max-h-12 overflow-y-auto pr-1 bg-slate-900/60 p-1.5 rounded border border-slate-900">
                        {deviceDiagnostics.userAgent}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Panel 5: MinIO Enterprise Object Storage & License Portal */}
              <div className="space-y-4 bg-slate-900/40 border border-slate-800/80 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-orange-500" />
                    <span>MinIO Distributed Storage</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const nextVal = !minioEnabled;
                      setMinioEnabled(nextVal);
                      handleSaveMinioConfig(nextVal);
                    }}
                    className={`w-9 h-5 rounded-full transition-colors relative focus:outline-none ${minioEnabled ? "bg-orange-500" : "bg-slate-850"}`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full bg-slate-950 absolute top-0.75 transition-transform ${minioEnabled ? "translate-x-4.5" : "translate-x-1"}`} />
                  </button>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Connect to a secure S3-compatible MinIO backend for storing real-time listing assets and KYC documents instead of ephemeral browser base64 state.
                </p>

                {/* Sub-panel A: License API Verification */}
                <div className="space-y-2.5 p-3 rounded-lg bg-slate-950/80 border border-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
                      <KeyRound className="w-3 h-3 text-indigo-400" /> License API Validator
                    </span>
                    <span className={`text-[8px] font-mono font-black uppercase px-2 py-0.5 rounded-md ${minioLicenseStatus.includes("Active") || minioLicenseStatus.includes("Licensed") ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                      {minioLicenseStatus}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">MinIO License API URL</label>
                    <input
                      type="text"
                      value={minioLicenseApiUrl}
                      onChange={(e) => setMinioLicenseApiUrl(e.target.value)}
                      placeholder="https://licensing.minio.dev/api/v1/verify"
                      className="w-full bg-slate-900/60 border border-slate-800/80 text-slate-300 font-mono text-[9px] py-1 px-2 rounded focus:outline-none focus:border-orange-500/40"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">License Activation Key</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={minioLicenseKey}
                        onChange={(e) => setMinioLicenseKey(e.target.value)}
                        placeholder="MINIO-LIC-XXXX-XXXX"
                        className="flex-1 bg-slate-900/60 border border-slate-800/80 text-orange-400 font-mono text-[9px] py-1 px-2 rounded focus:outline-none focus:border-orange-500/40"
                      />
                      <button
                        type="button"
                        onClick={handleValidateLicense}
                        disabled={isValidatingLicense}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-black uppercase px-2.5 py-1 rounded transition duration-200 disabled:opacity-40"
                      >
                        {isValidatingLicense ? "Verifying..." : "Verify"}
                      </button>
                    </div>
                  </div>

                  {licenseResult && (
                    <div className={`p-1.5 rounded text-[8px] font-mono leading-relaxed ${licenseResult.success ? "bg-emerald-500/5 text-emerald-400 border border-emerald-500/10" : "bg-red-500/5 text-red-400 border border-red-500/10"}`}>
                      {licenseResult.message}
                    </div>
                  )}
                </div>

                {/* Sub-panel B: Connection Details */}
                <div className="space-y-2 p-3 rounded-lg bg-slate-950/80 border border-slate-900 text-xs">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">MinIO Client Config:</span>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2 space-y-1">
                      <label className="block text-[8px] text-slate-400 font-bold uppercase tracking-wider">Host Endpoint</label>
                      <input
                        type="text"
                        value={minioEndPoint}
                        onChange={(e) => setMinioEndPoint(e.target.value)}
                        className="w-full bg-slate-900/60 border border-slate-800/80 text-slate-200 font-mono text-[9px] py-1 px-1.5 rounded focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[8px] text-slate-400 font-bold uppercase tracking-wider">Port</label>
                      <input
                        type="number"
                        value={minioPort}
                        onChange={(e) => setMinioPort(Number(e.target.value))}
                        className="w-full bg-slate-900/60 border border-slate-800/80 text-slate-200 font-mono text-[9px] py-1 px-1.5 rounded focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[8px] text-slate-400 font-bold uppercase tracking-wider">Access Key</label>
                      <input
                        type="text"
                        value={minioAccessKey}
                        onChange={(e) => setMinioAccessKey(e.target.value)}
                        className="w-full bg-slate-900/60 border border-slate-800/80 text-slate-200 font-mono text-[9px] py-1 px-1.5 rounded focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[8px] text-slate-400 font-bold uppercase tracking-wider">Secret Key</label>
                      <input
                        type="password"
                        value={minioSecretKey}
                        onChange={(e) => setMinioSecretKey(e.target.value)}
                        className="w-full bg-slate-900/60 border border-slate-800/80 text-slate-200 font-mono text-[9px] py-1 px-1.5 rounded focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="space-y-1">
                      <label className="block text-[8px] text-slate-400 font-bold uppercase tracking-wider">Bucket Name</label>
                      <input
                        type="text"
                        value={minioBucketName}
                        onChange={(e) => setMinioBucketName(e.target.value)}
                        className="w-full bg-slate-900/60 border border-slate-800/80 text-orange-400 font-bold font-mono text-[9px] py-1 px-1.5 rounded focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 pt-3.5">
                      <input
                        type="checkbox"
                        id="sslCheck"
                        checked={minioUseSSL}
                        onChange={(e) => setMinioUseSSL(e.target.checked)}
                        className="rounded border-slate-800 bg-slate-900 text-orange-500 focus:ring-0"
                      />
                      <label htmlFor="sslCheck" className="text-[9px] text-slate-400 uppercase tracking-wider cursor-pointer">Use SSL (HTTPS)</label>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSaveMinioConfig()}
                      className="flex-1 bg-slate-950 hover:bg-slate-900 text-slate-300 hover:text-white text-[9px] font-black uppercase py-1.5 rounded border border-slate-850 transition"
                    >
                      Save Configuration
                    </button>
                    <button
                      type="button"
                      onClick={handleTestMinio}
                      disabled={isTestingMinio}
                      className="flex-1 bg-orange-500 hover:bg-orange-600 text-slate-950 text-[9px] font-black uppercase py-1.5 rounded transition shadow-md flex items-center justify-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${isTestingMinio ? "animate-spin" : ""}`} />
                      <span>{isTestingMinio ? "Testing..." : "Test & Connect"}</span>
                    </button>
                  </div>

                  {testMinioResult && (
                    <div className={`p-2 rounded text-[9px] font-mono leading-relaxed ${testMinioResult.success ? "bg-emerald-500/5 text-emerald-400 border border-emerald-500/10" : "bg-red-500/5 text-red-400 border border-red-500/10"}`}>
                      {testMinioResult.message}
                    </div>
                  )}
                </div>

                {/* Sub-panel C: MinIO Object Explorer & Upload Sandbox */}
                {minioEnabled && (
                  <div className="space-y-3 p-3 rounded-lg bg-slate-950 border border-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-1.5">
                      <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-1">
                        <Database className="w-3.5 h-3.5 text-orange-500" /> MinIO Bucket Explorer
                      </span>
                      <button
                        type="button"
                        onClick={fetchObjectsList}
                        disabled={isLoadingObjects}
                        className="text-[8px] font-bold uppercase text-slate-400 hover:text-white flex items-center gap-1 transition"
                      >
                        <RefreshCw className={`w-2.5 h-2.5 ${isLoadingObjects ? "animate-spin" : ""}`} />
                        <span>Sync</span>
                      </button>
                    </div>

                    {/* Simple drag or pick File upload */}
                    <div className="relative border border-dashed border-slate-800 rounded-lg p-3 text-center hover:border-orange-500/30 transition bg-slate-900/20">
                      {isUploadingFile ? (
                        <div className="space-y-1.5 py-1">
                          <span className="text-[8px] font-mono uppercase text-orange-400 block animate-pulse">Uploading file...</span>
                          <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden">
                            <div className="bg-orange-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                          </div>
                        </div>
                      ) : (
                        <label className="cursor-pointer block py-1">
                          <Upload className="w-4 h-4 text-slate-500 mx-auto mb-1" />
                          <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Upload Asset to MinIO</span>
                          <span className="text-[8px] text-slate-600 block mt-0.5">Images or documents up to 5MB</span>
                          <input
                            type="file"
                            onChange={handleUploadFile}
                            className="hidden"
                            accept="image/*,application/pdf"
                          />
                        </label>
                      )}
                    </div>

                    {/* Object List */}
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {minioObjects.length === 0 ? (
                        <span className="text-[8px] font-mono text-slate-600 text-center block py-3">No files stored in bucket yet.</span>
                      ) : (
                        minioObjects.map((obj) => (
                          <div key={obj.name} className="flex items-center justify-between bg-slate-900/60 p-2 rounded border border-slate-850 text-[9px] font-mono">
                            <div className="flex-1 min-w-0 pr-2">
                              <span className="text-slate-200 block truncate font-bold" title={obj.name}>{obj.name}</span>
                              <span className="text-slate-500 text-[8px] block">{(obj.size / 1024).toFixed(1)} KB</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {obj.url && (
                                <a
                                  href={obj.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 rounded text-slate-400 hover:text-orange-500 hover:bg-slate-950 transition"
                                  title="View Public Link"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteObject(obj.name)}
                                className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-slate-950 transition"
                                  title="Delete Object"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

            </div>

          </div>

          {/* Drawer footer */}
          <div className="bg-slate-950 border-t border-slate-900/50 p-4 text-center">
            <span className="text-[10px] text-slate-600 font-mono">
              Malisafi preferences system. Secure verified transactions.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
