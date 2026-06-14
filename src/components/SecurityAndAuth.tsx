import React, { useState, useEffect } from 'react';
import { Language } from '../locales';
import { 
  ShieldCheck, Fingerprint, Key, Smartphone, AlertOctagon, 
  Clock, ShieldAlert, CheckCircle2, XCircle, Loader2
} from 'lucide-react';

interface SecurityAndAuthProps {
  currentLang: Language;
  dict: Record<string, string>;
}

interface PushLog {
  id: string;
  time: string;
  device: string;
  location: string;
  status: 'Approved' | 'Rejected' | 'Pending';
}

export function SecurityAndAuth({ currentLang, dict }: SecurityAndAuthProps) {
  // Biometric state
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(true);
  const [bioModalOpen, setBioModalOpen] = useState(false);
  const [bioScanning, setBioScanning] = useState(false);
  const [bioSuccess, setBioSuccess] = useState(false);
  const [bioLogs, setBioLogs] = useState<string[]>([
    "Initial biometric profile generated on current mobile device",
    "Fingerprint secure-clave keys verified successfully"
  ]);

  // Two step verification push states
  const [isPushReceiverConnected, setIsPushReceiverConnected] = useState(true);
  const [activePushRequest, setActivePushRequest] = useState<{
    id: string;
    browser: string;
    device: string;
    ip: string;
    time: string;
  } | null>(null);

  const [pushLogs, setPushLogs] = useState<PushLog[]>([
    { id: '2fa-1', time: '10:14 AM', device: 'Chrome on Windows 11', location: 'Seattle, USA', status: 'Approved' },
    { id: '2fa-2', time: 'Yesterday', device: 'Firefox on Linux Ubuntu', location: 'Frankfurt, GER', status: 'Rejected' },
    { id: '2fa-3', time: 'June 10', device: 'Safari on Macbook Pro 16', location: 'Paris, FRA', status: 'Approved' }
  ]);

  const [simulatedLoginRunning, setSimulatedLoginRunning] = useState(false);

  // Trigger simulated 2FA push notification request
  const handleTriggerMockDesktopLoginAttempt = () => {
    setSimulatedLoginRunning(true);
    setActivePushRequest(null);
    
    // Simulate delay before push request flies/pops in!
    setTimeout(() => {
      setActivePushRequest({
        id: `2fa-req-${Date.now()}`,
        browser: 'Edge Browser v114',
        device: 'Workplace ThinkPad P15',
        ip: '192.168.1.135 (Wired Office Intranet)',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      setSimulatedLoginRunning(false);
    }, 1500);
  };

  const handleApprovePush = () => {
    if (!activePushRequest) return;
    
    const newLog: PushLog = {
      id: activePushRequest.id,
      time: activePushRequest.time,
      device: `${activePushRequest.browser} on ${activePushRequest.device}`,
      location: 'Beijing, CHN',
      status: 'Approved'
    };

    setPushLogs([newLog, ...pushLogs]);
    setActivePushRequest(null);
    alert(dict.pushStatusApproved || '2FA Request Approved! Your desktop browser has completed login.');
  };

  const handleRejectPush = () => {
    if (!activePushRequest) return;
    
    const newLog: PushLog = {
      id: activePushRequest.id,
      time: activePushRequest.time,
      device: `${activePushRequest.browser} on ${activePushRequest.device}`,
      location: 'Unknown IP',
      status: 'Rejected'
    };

    setPushLogs([newLog, ...pushLogs]);
    setActivePushRequest(null);
    alert(dict.pushStatusRejected || '2FA Request Blocked. Intruder intercepted.');
  };

  const executeTouchIdScan = () => {
    setBioModalOpen(true);
    setBioScanning(true);
    setBioSuccess(false);

    setTimeout(() => {
      setBioScanning(false);
      setBioSuccess(true);
      const updatedLogs = [
        `Bio-auth verification successful: ${new Date().toLocaleTimeString()}`,
        ...bioLogs
      ];
      setBioLogs(updatedLogs.slice(0, 5));
      setTimeout(() => {
        setBioModalOpen(false);
      }, 1500);
    }, 2200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* 1. Biometrics Configurator (6 cols) */}
      <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Fingerprint className="w-5 h-5 text-emerald-500 animate-pulse" />
            {dict.touchIdFaceId}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {dict.touchIdFaceIdDesc}
          </p>
        </div>

        {/* Status Toggle Box */}
        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center justify-between">
          <div className="space-y-0.5">
            <strong className="text-xs font-black text-slate-800">Touch ID / Face ID Active Status</strong>
            <span className="text-[10px] text-slate-500 block">Enables single-tap cryptographic session logins.</span>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isBiometricEnabled}
              onChange={(e) => setIsBiometricEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>
        </div>

        {/* Simulation action */}
        {isBiometricEnabled && (
          <div className="space-y-4">
            <button
              onClick={executeTouchIdScan}
              className="w-full bg-slate-950 hover:bg-slate-900 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all animate-shimmer"
            >
              <Fingerprint className="w-4 h-4 text-emerald-400" />
              {dict.biometicAuthNow}
            </button>

            {/* Simulated verification logs */}
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Device Auth Telemetry Feed</span>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 space-y-1.5 text-[10px] font-mono text-slate-500">
                {bioLogs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-1">
                    <span className="text-emerald-500">✔</span>
                    <span className="leading-normal">{log}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Desktop Browser 2FA Push Receiver (6 cols) */}
      <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-emerald-500" />
            {dict.pushDeviceAuth}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {dict.pushDeviceAuthDesc}
          </p>
        </div>

        {/* Simulating attempt button */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="space-y-0.5">
            <strong className="text-xs font-black text-slate-800">Simulate Desktop Browser Login</strong>
            <p className="text-[10px] text-slate-500">Simulate trying to sign in to Shopify via laptop. This mobile receives a 2FA push.</p>
          </div>

          <button
            onClick={handleTriggerMockDesktopLoginAttempt}
            disabled={simulatedLoginRunning}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl transition-all font-sans disabled:opacity-50 shrink-0 select-none whitespace-nowrap"
          >
            {simulatedLoginRunning ? (
              <span className="flex items-center gap-1">
                <Loader2 className="w-3 animate-spin" /> Simulating...
              </span>
            ) : "Trigger PC Login"}
          </button>
        </div>

        {/* ACTIVE PUSH NOTIFICATION REQUEST PANE */}
        {activePushRequest ? (
          <div className="bg-slate-950 text-white p-4.5 rounded-2xl border-2 border-emerald-500 shadow-xl space-y-3.5 animate-bounce-in relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-sky-500 to-emerald-500" />
            
            <div className="flex items-start gap-3">
              <div className="p-2 bg-emerald-950 text-emerald-400 rounded-full h-fit shrink-0">
                <ShieldAlert className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="space-y-1">
                <strong className="text-xs font-bold text-slate-100 uppercase tracking-wider block">{dict.pushRequestAlert}</strong>
                <p className="text-[11px] text-slate-300 leading-relaxed font-semibold">
                  A PC request from <span className="text-white underline">{activePushRequest.device}</span> ({activePushRequest.browser}) is trying to log-in.
                </p>
              </div>
            </div>

            {/* Details details */}
            <div className="bg-slate-900 rounded-lg p-2.5 font-mono text-[9.5px] text-slate-400 space-y-1">
              <div><strong>Time stamp:</strong> {activePushRequest.time}</div>
              <div><strong>Source location:</strong> China Union Cloud, Beijing</div>
              <div><strong>Device IP address:</strong> {activePushRequest.ip}</div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1.5">
              <button
                onClick={handleApprovePush}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] py-2 px-3 rounded-xl transition-all"
              >
                {dict.approvePush}
              </button>
              
              <button
                onClick={handleRejectPush}
                className="bg-slate-800 hover:bg-slate-700 text-red-400 border border-slate-700 font-extrabold text-[11px] py-2 px-3 rounded-xl transition-all"
              >
                {dict.rejectPush}
              </button>
            </div>
          </div>
        ) : (
          simulatedLoginRunning && (
            <div className="text-center py-6 text-xs text-slate-500 animate-pulse font-medium">
              ⌛ Preparing secured cryptographic session tunnel packet request...
            </div>
          )
        )}

        {/* 2FA Historic Logs */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Device Authorization logs</span>
          
          <div className="space-y-1.5">
            {pushLogs.map((item) => (
              <div key={item.id} className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl flex items-center justify-between text-[11px]">
                <div className="space-y-0.5 max-w-[70%]">
                  <strong className="text-slate-800 block truncate">{item.device}</strong>
                  <span className="text-[9px] text-slate-400 block">{item.location} • {item.time}</span>
                </div>

                <div className="flex items-center gap-1 font-bold text-[10px]">
                  {item.status === 'Approved' ? (
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Ok
                    </span>
                  ) : (
                    <span className="text-red-700 bg-red-50 px-2 py-0.5 rounded-full border border-red-100 flex items-center gap-0.5">
                      <XCircle className="w-3 h-3 text-red-600" /> Blocked
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Touch ID biometric scan overlay modal */}
      {bioModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs select-none">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xs w-full text-center space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500 animate-pulse" />
            
            <div className="space-y-1">
              <h4 className="text-sm font-black text-white uppercase tracking-wider">Shopify Crypt-Access</h4>
              <p className="text-[10.5px] text-slate-400">Verifying secure visual scan credentials</p>
            </div>

            {/* Pulsing Concentric touch scanning ring */}
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              {/* Outer pulsing ring */}
              <div className="absolute inset-0 border-2 border-emerald-500/20 rounded-full animate-ping" />
              {/* Mid ring */}
              <div className="absolute inset-2 border border-emerald-500/40 rounded-full" />
              
              <div className="w-16 h-16 bg-slate-950/50 rounded-full flex items-center justify-center border border-emerald-500/80 shadow-inner">
                <Fingerprint className={`w-8 h-8 ${bioScanning ? 'text-emerald-400 animate-pulse scale-110' : 'text-emerald-500'} transition-all`} />
              </div>
            </div>

            <p className="text-xs font-mono text-emerald-400 leading-normal h-4">
              {bioScanning ? dict.authenticating : dict.authSuccess}
            </p>

            <span className="text-[9px] text-slate-500 block">Rest thumb sensor or look directly at front camera array.</span>
          </div>
        </div>
      )}
    </div>
  );
}
