import React, { useState, useEffect, useRef } from 'react';
import { 
  Radar, Shield, Skull, Terminal, Printer, Coins, 
  Lock, Unlock, WifiOff, FileText, Brain, Server, 
  AlertTriangle, Cpu, RefreshCw, Layers, ShieldCheck, ChevronRight, MonitorDot, AlertCircle, CheckCircle, Database
} from 'lucide-react';
import professorAI from '../services/ProfessorAI';
import ResilientErrorBoundary from './ResilientErrorBoundary';

// Visual Money Printer component featuring conveyer belts, sliding bills, and spinning cogs
const MoneyPrinter = ({ presses, isHealed, healedByAI, amountPrinted }) => {
  if (typeof amountPrinted === 'string' && amountPrinted.startsWith('ERR_')) {
    throw new Error(`Spooler crash: Invalid numeric telemetry payload (${amountPrinted})`);
  }

  const [counts, setCounts] = useState({});

  useEffect(() => {
    if (!presses) return;
    
    const interval = setInterval(() => {
      setCounts(prev => {
        const next = { ...prev };
        presses.forEach(p => {
          const speed = p.speed || 100;
          next[p.id] = (next[p.id] || 0) + Math.round(speed / 5);
        });
        return next;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [presses]);

  // If presses is null, mapping will throw error
  const totalSpeed = presses.reduce((acc, p) => acc + (p.speed || 0), 0);
  const capacityPercent = Math.min(Math.round((totalSpeed / 325) * 100), 100);

  const printItems = presses.map(p => {
    const billCount = counts[p.id] || 0;
    let animationClass = 'bill-item';
    if (p.speed > 150) animationClass = 'bill-item-fast';
    else if (p.speed < 100) animationClass = 'bill-item-slow';

    return (
      <div 
        key={p.id} 
        className={`p-3 rounded-lg border bg-black/60 flex flex-col space-y-2 relative overflow-hidden transition-all duration-250 ${
          healedByAI ? 'border-heist-green/30 hover:border-heist-green/60' : 'border-heist-border hover:border-heist-gold/45'
        }`}
      >
        <div className={`absolute top-0 left-0 right-0 h-[2px] ${healedByAI ? 'bg-heist-green' : 'bg-heist-gold'} opacity-80`}></div>
        
        {/* Machine Header */}
        <div className="flex justify-between items-center font-mono">
          <div className="flex items-center space-x-2">
            <span className={`w-2 h-2 rounded-full ${healedByAI ? 'bg-heist-green led-green' : 'bg-heist-gold led-gold'}`}></span>
            <span className="text-xs font-bold text-slate-250 tracking-wider uppercase">{p.name}</span>
          </div>
        </div>

        {/* Visual Conveyer Belt & Printing Roller Cogs */}
        <div className="bg-black/90 rounded border border-heist-border/60 p-2.5 flex items-center justify-between relative overflow-hidden h-12">
          {/* Feed Slot */}
          <div className="w-4 h-7 bg-slate-850 border-r border-slate-700 flex-shrink-0 z-10 flex flex-col justify-between py-1 px-[2px]">
            <span className="w-full h-[1px] bg-slate-650"></span>
            <span className="w-full h-[1px] bg-slate-650"></span>
          </div>

          {/* Conveyor Belt track */}
          <div className="flex-1 h-full mx-2 border-b border-dashed border-slate-700/80 flex items-center relative overflow-hidden bill-feed">
            <div className={`absolute w-7 h-4 bg-emerald-500/80 border border-emerald-400 rounded flex items-center justify-center text-[8px] text-emerald-950 font-bold uppercase ${animationClass} z-0 shadow-[0_0_10px_rgba(16,185,129,0.3)]`}>
              💵
            </div>
            
            <div className="absolute inset-0 flex justify-around items-center opacity-20 z-10">
              <Cpu className="w-4.5 h-4.5 text-slate-550 animate-spin" style={{ animationDuration: p.speed > 150 ? '0.8s' : '1.8s' }} />
              <Cpu className="w-4.5 h-4.5 text-slate-550 animate-spin" style={{ animationDuration: p.speed > 150 ? '1s' : '2.2s' }} />
            </div>
          </div>

          {/* Collection Tray */}
          <div className="w-5 h-7 bg-slate-855 border-l border-slate-700 flex-shrink-0 z-10 flex items-center justify-center">
            <span className="text-[10px]">📥</span>
          </div>
        </div>

        {/* Counter and Rate Status */}
        <div className="flex justify-between items-center text-[11px] font-mono">
          <div className="text-slate-400">
            Speed: <span className={`${healedByAI ? 'text-heist-green' : 'text-heist-gold'} font-bold`}>{p.speed} bills/s</span>
          </div>
          <div className="text-slate-350 bg-black/45 px-2 py-0.5 rounded border border-heist-border/40">
            Printed: <strong className="text-slate-100">{billCount.toLocaleString()}</strong>
          </div>
        </div>
      </div>
    );
  });

  return (
    <div className="space-y-3">
      {/* Capacity Throughput Indicator */}
      <div className={`p-3 rounded-lg border font-mono ${
        healedByAI 
          ? 'bg-heist-gold/5 border-heist-gold/30 text-heist-gold' 
          : 'bg-emerald-950/5 border-emerald-500/20 text-heist-green'
      }`}>
        <div className="flex justify-between items-center mb-1 text-xs font-bold uppercase">
          <span>SYSTEM CAPACITY:</span>
          <span>{totalSpeed} bills/s ({capacityPercent}%)</span>
        </div>
        
        {/* Progress bar */}
        <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden mb-1 border border-heist-border">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${healedByAI ? 'bg-heist-gold' : 'bg-heist-green'}`} 
            style={{ width: `${capacityPercent}%` }}
          ></div>
        </div>
        
        <p className="text-[9px] text-slate-400 leading-tight">
          {healedByAI 
            ? '⚠️ OUTPUT DEGRADED: Running on AI backup circuits.' 
            : '✔️ OPTIMAL STATE: Running primary print chambers.'}
        </p>
      </div>

      <div className="space-y-3">
        {printItems}
      </div>
    </div>
  );
};

// Translation helper utilizing Chrome Built-in AI Translation API with spanish dictionary fallback
const translateText = async (text, targetLang = 'es') => {
  try {
    // Try standard translation API if available
    if (typeof window.translation !== 'undefined' && typeof window.translation.createTranslator === 'function') {
      const translator = await window.translation.createTranslator({
        sourceLanguage: 'en',
        targetLanguage: targetLang
      });
      return await translator.translate(text);
    }
  } catch (err) {
    console.warn("Native built-in translation failed, using fallback:", err);
  }
  
  // Fallback translator dictionary for heist server errors
  const dict = {
    "Rate limit exceeded. Too many requests on video telemetry.": "Límite de tasa excedido. Demasiadas solicitudes en la telemetría de video.",
    "Rate limit exceeded. Please back off.": "Límite de tasa excedido. Por favor, retroceda.",
    "Mainframe database overload. High traffic.": "Sobrecarga de la base de datos del mainframe. Tráfico elevado.",
    "Service temporarily unavailable due to high value database sweep.": "Servicio temporalmente no disponible debido a un barrido de base de datos de alto valor.",
    "Vault mainframe is temporarily overloaded. Please contact The Professor.": "El mainframe de la bóveda está temporalmente sobrecargado. Por favor contacte al Profesor."
  };
  
  return dict[text] || `[Traducción] ${text}`;
};

// Surveillance Feed monitor screen component
const SurveillanceFeed = ({ status, data, error, translatedError, retryAfter, aiAction }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (status !== 'ERROR_429' && status !== 'ERROR_503') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    const renderStatic = () => {
      const width = canvas.width;
      const height = canvas.height;
      const imgData = ctx.createImageData(width, height);
      const imgBytes = imgData.data;
      for (let i = 0; i < imgBytes.length; i += 4) {
        const val = Math.floor(Math.random() * 255);
        imgBytes[i] = val;     // red
        imgBytes[i + 1] = val; // green
        imgBytes[i + 2] = val; // blue
        imgBytes[i + 3] = 255; // alpha
      }
      ctx.putImageData(imgData, 0, 0);
      
      // Draw horizontal red static scan line
      ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
      const lineY = (Date.now() / 12) % height;
      ctx.fillRect(0, lineY, width, 1.5);

      animationId = requestAnimationFrame(renderStatic);
    };

    renderStatic();
    return () => cancelAnimationFrame(animationId);
  }, [status]);

  return (
    <div className="border border-heist-border bg-black rounded overflow-hidden relative h-40 flex flex-col justify-between scanlines">
      {/* Status Overlay */}
      <div className="absolute top-2 left-2 z-10 flex items-center space-x-1.5 bg-black/70 px-2 py-0.5 rounded border border-white/5 font-mono text-[8px] uppercase">
        <span className={`w-1.5 h-1.5 rounded-full ${status === 'ONLINE' ? 'bg-heist-green led-green' : 'bg-heist-red led-red animate-pulse'}`}></span>
        <span className="text-slate-350 font-bold tracking-wider">CAM-04 VAULT</span>
      </div>

      {status === 'ONLINE' ? (
        // ONLINE MODE
        <div className="flex-1 flex flex-col justify-center items-center relative overflow-hidden bg-emerald-950/5">
          {/* Scanning line */}
          <div className="absolute inset-x-0 h-[1.5px] bg-heist-green/45 animate-scanner shadow-[0_0_8px_#00ff66] z-10"></div>
          {/* Matrix style grid */}
          <div className="absolute inset-0 bg-grid-lines opacity-20"></div>
          
          <svg className="w-14 h-14 text-heist-green/55 animate-pulse mb-1 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <circle cx="12" cy="12" r="9" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18M12 12l6 6M12 12l-6-6M12 12l-6 6M12 12l6-6" />
          </svg>

          <div className="text-[9px] font-mono text-heist-green font-bold uppercase tracking-widest relative z-10">
            SURVEILLANCE SECURE // FRAME {data?.frame || 0}
          </div>
          <div className="text-[7px] font-mono text-heist-green/60 relative z-10 mt-0.5">
            {data?.timestamp || new Date().toISOString()}
          </div>
        </div>
      ) : (
        // OFFLINE / CRASHED MODE
        <div className="flex-1 relative overflow-hidden flex flex-col justify-center items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover opacity-50" width={160} height={120} />
          
          <div className="relative z-10 bg-black/90 border border-heist-red/40 p-2.5 rounded max-w-[90%] text-center font-mono">
            <div className="text-[10px] text-heist-red-light font-black uppercase tracking-wider flex items-center justify-center space-x-1 mb-1">
              <AlertTriangle className="w-3.5 h-3.5 text-heist-red" />
              <span>FEED DOWN: HTTP {status === 'ERROR_429' ? '429' : '503'}</span>
            </div>
            <p className="text-[8px] text-slate-300 leading-tight">
              {error || 'Connection refused.'}
            </p>
            {translatedError && (
              <div className="mt-1.5 pt-1.5 border-t border-heist-red/20 text-[8px] text-heist-gold font-bold">
                🇪🇸 {translatedError}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="bg-black/90 border-t border-heist-border px-3 py-1 text-[8px] font-mono flex justify-between items-center text-slate-400 relative z-10 uppercase">
        <span>FPS: {status === 'ONLINE' ? '24' : '0'}</span>
        {aiAction === 'RETRY_COUNTDOWN' ? (
          <span className="text-heist-gold font-bold animate-pulse">
            AI AUTO-RETRY SCHEDULED IN {retryAfter}S
          </span>
        ) : aiAction === 'ANALYZING' ? (
          <span className="text-heist-gold font-bold animate-pulse">
            AI COGNITIVE TRANSLATION & TUNING...
          </span>
        ) : (
          <span className={status === 'ONLINE' ? 'text-heist-green' : 'text-heist-red'}>
            {status === 'ONLINE' ? 'MONITOR ONLINE' : 'AI STANDBY RETRY PENDING'}
          </span>
        )}
      </div>
    </div>
  );
};

export const MintDashboard = () => {
  // Global Navigation & Control States
  const [activeTab, setActiveTab] = useState('scenario1'); // scenario1, scenario2, scenario3
  const [protectedMode, setProtectedMode] = useState(true);
  const [aiStatus, setAiStatus] = useState('checking'); // checking, available, unavailable

  const extractJSON = (text) => {
    const startIdx = text.indexOf('{');
    const endIdx = text.lastIndexOf('}');
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      return text.substring(startIdx, endIdx + 1);
    }
    return text;
  };

  const parseTriageReport = (text) => {
    const sections = {
      summary: '',
      rootCause: '',
      eli5: '',
      es: '',
      fr: ''
    };
    
    // Regular expression matching for Markdown headers
    const summaryMatch = text.match(/(?:###?\s*Summary|SUMMARY:?)([\s\S]*?)(?=###?|ROOT CAUSE:?|ELI5:?|SPANISH:?|FRENCH:?|$)/i);
    const rootCauseMatch = text.match(/(?:###?\s*(?:Root Cause|Technical Cause)|ROOT CAUSE:?)([\s\S]*?)(?=###?|SUMMARY:?|ELI5:?|SPANISH:?|FRENCH:?|$)/i);
    const eli5Match = text.match(/(?:###?\s*(?:ELI5|Explain Like I'm 5)|ELI5:?)([\s\S]*?)(?=###?|SUMMARY:?|ROOT CAUSE:?|SPANISH:?|FRENCH:?|$)/i);
    const esMatch = text.match(/(?:###?\s*(?:Spanish|Español|es)|SPANISH:?)([\s\S]*?)(?=###?|SUMMARY:?|ROOT CAUSE:?|ELI5:?|FRENCH:?|$)/i);
    const frMatch = text.match(/(?:###?\s*(?:French|Français|fr)|FRENCH:?)([\s\S]*?)(?=###?|SUMMARY:?|ROOT CAUSE:?|ELI5:?|SPANISH:?|$)/i);
    
    if (summaryMatch) sections.summary = summaryMatch[1].trim();
    if (rootCauseMatch) sections.rootCause = rootCauseMatch[1].trim();
    if (eli5Match) sections.eli5 = eli5Match[1].trim();
    if (esMatch) sections.es = esMatch[1].trim();
    if (frMatch) sections.fr = frMatch[1].trim();
    
    // Fallbacks if formatting differs
    if (!sections.summary && text) {
      const lines = text.split('\n').filter(l => l.trim());
      sections.summary = lines[0] || '';
      sections.rootCause = text;
    }

    return {
      summary: sections.summary,
      rootCause: sections.rootCause,
      eli5: sections.eli5,
      translations: {
        es: sections.es,
        fr: sections.fr
      }
    };
  };

  // Centralized AI Triage & Healing state for the Right column Command Center
  const [aiTriage, setAiTriage] = useState({
    target: null, // 'MoneyPrinter.jsx', 'vault-access', 'video-feed', 'telemetry-logs'
    status: 'STANDBY', // 'STANDBY', 'ANALYZING', 'STREAMING', 'HEALED', 'ERROR'
    systemPrompt: '',
    userPrompt: '',
    streamingOutput: '',
    tokenStats: {
      usage: 0,
      limit: 0,
      promptSize: 0,
      stage: 'Standby'
    },
    progressLogs: [],
    error: null
  });

  const resetAiTriage = () => {
    setAiTriage({
      target: null,
      status: 'STANDBY',
      systemPrompt: '',
      userPrompt: '',
      streamingOutput: '',
      tokenStats: { usage: 0, limit: 0, promptSize: 0, stage: 'Standby' },
      progressLogs: [],
      error: null
    });
  };

  const startAiTriage = (target, systemPrompt, userPrompt) => {
    setAiTriage({
      target,
      status: 'ANALYZING',
      systemPrompt,
      userPrompt,
      streamingOutput: '',
      tokenStats: { usage: 0, limit: 0, promptSize: 0, stage: 'Initializing' },
      progressLogs: [`[SYSTEM] Intercepting telemetry error for target: ${target}`, `[SYSTEM] Creating window.LanguageModel session...`],
      error: null
    });
  };

  const addTriageLog = (msg) => {
    setAiTriage(prev => {
      let nextTokenStats = { ...prev.tokenStats };
      if (msg.includes('[TOKENS]')) {
        if (msg.includes('Incoming prompt size:')) {
          const promptSizeMatch = msg.match(/Incoming prompt size: (\d+) tokens/);
          if (promptSizeMatch) {
            nextTokenStats.promptSize = parseInt(promptSizeMatch[1], 10);
          }
        } else {
          const match = msg.match(/\[TOKENS\] (.*?): (\d+)\/(\d+)/);
          if (match) {
            nextTokenStats.stage = match[1];
            nextTokenStats.usage = parseInt(match[2], 10);
            nextTokenStats.limit = parseInt(match[3], 10);
          }
        }
      }
      return {
        ...prev,
        tokenStats: nextTokenStats,
        progressLogs: [...prev.progressLogs, msg]
      };
    });
  };

  const updateTriageStream = (chunk) => {
    setAiTriage(prev => ({
      ...prev,
      status: 'STREAMING',
      streamingOutput: chunk
    }));
  };

  const completeAiTriage = () => {
    setAiTriage(prev => ({
      ...prev,
      status: 'HEALED',
      progressLogs: [...prev.progressLogs, '[SYSTEM] Autopilot healing operation completed successfully.']
    }));
  };

  const failAiTriage = (errMsg) => {
    setAiTriage(prev => ({
      ...prev,
      status: 'ERROR',
      error: errMsg,
      progressLogs: [...prev.progressLogs, `[ERROR] AI triage failed: ${errMsg}`]
    }));
  };
  
  // Scenario 1: Printing Sabotage State
  const [presses, setPresses] = useState([
    { id: 'alpha', name: 'Press Alpha (Vault Main Room)', speed: 180 },
    { id: 'beta', name: 'Press Beta (Secondary Cell)', speed: 140 }
  ]);
  const [amountPrinted, setAmountPrinted] = useState(18500);
  const [totalMoneyPrinted, setTotalMoneyPrinted] = useState(1240000);
  const [printerSabotaged, setPrinterSabotaged] = useState(false);
  const [healedProps, setHealedProps] = useState(null); // track repaired state config
  const [rateHistory, setRateHistory] = useState(Array(30).fill(1240000)); // history of printing rates
  const [serverAutoCorrupt, setServerAutoCorrupt] = useState(false);

  // Scenario 2: Network Blockade State
  const [networkLogs, setNetworkLogs] = useState([]);
  const [vaultStatus, setVaultStatus] = useState('LOCKED'); // LOCKED, BYPASSED, UNLOCKED
  const [vaultToken, setVaultToken] = useState(null);
  const [vaultRequesting, setVaultRequesting] = useState(false);
  const [vaultError, setVaultError] = useState(null);
  const [vaultAiAction, setVaultAiAction] = useState(null); // null, ANALYZING, RETRY_COUNTDOWN, CACHE_SWAP
  const [videoAiAction, setVideoAiAction] = useState(null); // null, ANALYZING, RETRY_COUNTDOWN
  const [countdown, setCountdown] = useState(0);

  // Video feed states
  const [videoStatus, setVideoStatus] = useState('ONLINE'); // ONLINE, ERROR_429, ERROR_503
  const [videoData, setVideoData] = useState(null);
  const [videoError, setVideoError] = useState(null);
  const [videoTranslatedError, setVideoTranslatedError] = useState('');
  const [videoRetryAfter, setVideoRetryAfter] = useState(0);

  // Scenario 3: Telemetry Log Triage State
  const [streamedLogs, setStreamedLogs] = useState([]);
  const [isStreaming, setIsStreaming] = useState(true);
  const [triageReport, setTriageReport] = useState(null);
  const [triageReportData, setTriageReportData] = useState({
    summary: '',
    rootCause: '',
    eli5: '',
    translations: { es: '', fr: '' }
  });
  const [isTriaging, setIsTriaging] = useState(false);
  const [triageError, setTriageError] = useState(null);

  // User Actions tracking and Feedback states
  const [userActions, setUserActions] = useState([]);
  const [translatedTriageSummary, setTranslatedTriageSummary] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackLevel, setFeedbackLevel] = useState('AFFIRMATIVE');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [triageProgress, setTriageProgress] = useState('');

  // Keep a ref of isStreaming to avoid resetting EventSource connection on toggle
  const isStreamingRef = useRef(isStreaming);
  useEffect(() => {
    isStreamingRef.current = isStreaming;
  }, [isStreaming]);

  const trackAction = (msg) => {
    const timestamp = new Date().toLocaleTimeString();
    setUserActions(prev => [...prev.slice(-9), `[${timestamp}] ${msg}`]);
  };
  
  const logContainerRef = useRef(null);
  const eventSourceRef = useRef(null);
  const videoIsRetryRef = useRef(false);
  const streamConsoleRef = useRef(null);

  useEffect(() => {
    if (streamConsoleRef.current) {
      streamConsoleRef.current.scrollTop = streamConsoleRef.current.scrollHeight;
    }
  }, [aiTriage.streamingOutput]);

  // Check AI Availability on load
  const checkAIAvailability = async () => {
    setAiStatus('checking');
    try {
      const status = await professorAI.checkAvailability();
      setAiStatus(status);
    } catch (err) {
      setAiStatus('unavailable');
    }
  };

  // Fetch Live Video Feed from server
  const fetchVideoFeed = async () => {
    const log = (msg) => {
      setNetworkLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    try {
      const isRetry = videoIsRetryRef.current;
      videoIsRetryRef.current = false; // reset
      const response = await fetch(`http://localhost:5000/api/video-feed?retry=${isRetry}`);
      const data = await response.json();

      if (!response.ok) {
        log(`❌ VIDEO SIGNAL ALERT: HTTP ${response.status} - ${data.error || 'Signal Interrupted'}`);
        setVideoStatus(response.status === 429 ? 'ERROR_429' : 'ERROR_503');
        setVideoError(data.error);
        setVideoData(null);

        if (!protectedMode) {
          // Unprotected Mode fails immediately, no translate, no smart retry backoff
          setVideoTranslatedError('');
          setVideoRetryAfter(0);
          return;
        }

        // Self-Healing Mode: translation & auto-config retry backoff
        setVideoAiAction('ANALYZING');
        
        // 1. Translate message safely (non-blocking)
        try {
          log(`🤖 AI Translator: Calling translation API to localise signal error...`);
          const translated = await translateText(data.error || 'Signal Interrupted');
          setVideoTranslatedError(translated);
          log(`🇪🇸 AI Translator: Error message translated ➔ "${translated}"`);
        } catch (transErr) {
          console.warn("Translation failed, using original text:", transErr);
          setVideoTranslatedError(data.error || 'Signal Interrupted');
        }

        // 2. Auto config the retry mechanism using Professor AI
        const systemPrompt = "You are The Professor. Triage the network rate-limit. Return a JSON object containing keys 'shouldRetry' (true) and 'waitMs' (cooldown in milliseconds). E.g. { \"shouldRetry\": true, \"waitMs\": 5000 }";
        const userPrompt = `Status: ${response.status}. Cooldown duration: ${data.retryAfter} seconds. Convert to milliseconds for 'waitMs' and return the JSON.`;

        startAiTriage('video-feed', systemPrompt, userPrompt);

        try {
          let responseText = '';
          log(`🤖 AI AUTO-CONFIG: Contacting local model to negotiate retry parameters...`);
          await professorAI.executePromptStreaming({
            systemPrompt,
            userPrompt,
            onChunk: (chunk) => {
              if (chunk.startsWith(responseText)) {
                responseText = chunk;
              } else {
                responseText += chunk;
              }
              updateTriageStream(responseText);
            },
            onProgress: (step) => {
              log(`🤖 Professor AI: ${step}`);
              addTriageLog(step);
            }
          });

          const cleanJson = extractJSON(responseText).trim();
          const patch = JSON.parse(cleanJson);
          const waitMs = patch.waitMs || (data.retryAfter * 1000);

          completeAiTriage();

          log(`💡 AI AUTO-CONFIG: Retry parameters set. Scheduling request in ${waitMs / 1000}s.`);
          setVideoAiAction('RETRY_COUNTDOWN');
          
          let secs = Math.max(1, Math.ceil(waitMs / 1000));
          setVideoRetryAfter(secs);

          const timer = setInterval(() => {
            secs -= 1;
            setVideoRetryAfter(secs);
            if (secs <= 0) {
              clearInterval(timer);
              log('🕒 Backoff complete. Re-dispatching video feed authorization request...');
              videoIsRetryRef.current = true;
              setVideoAiAction(null); // Setting to null will automatically trigger useEffect to execute fetch
            }
          }, 1000);

        } catch (aiErr) {
          log(`❌ AI AUTO-CONFIG FAIL: ${aiErr.message}. Standing by indefinitely...`);
          setVideoStatus('ERROR_429');
          setVideoError(`AI recovery failure: ${aiErr.message}`);
          setVideoAiAction(null);
          failAiTriage(aiErr.message);
        }

      } else {
        // Success 200 OK
        setVideoStatus('ONLINE');
        setVideoData(data);
        setVideoError(null);
        setVideoTranslatedError('');
        setVideoRetryAfter(0);

        if (videoAiAction === 'RETRY_COUNTDOWN' || videoAiAction === 'ANALYZING') {
          setVideoAiAction(null);
        }
      }
    } catch (err) {
      log(`❌ VIDEO FEED OFFLINE: Connection failure - ${err.message}`);
      setVideoStatus('ERROR_503');
      setVideoError(`Connection failed: ${err.message}`);
      setVideoData(null);
      setVideoTranslatedError('');
    }
  };

  // Reset retry/cooldown states if protection mode is disabled on the fly
  useEffect(() => {
    if (!protectedMode) {
      setVaultAiAction(null);
      setVideoAiAction(null);
      setVideoRetryAfter(0);
      setCountdown(0);
      resetAiTriage();
    }
  }, [protectedMode]);

  // Scenario 2 Video Feed Polling Loop
  useEffect(() => {
    if (activeTab !== 'scenario2') return;

    // Only poll when not under active AI retry countdown backoff
    if (videoAiAction === 'RETRY_COUNTDOWN' || videoAiAction === 'ANALYZING') return;

    fetchVideoFeed(); // fetch immediately
    const interval = setInterval(fetchVideoFeed, 2500); // poll every 2.5s

    return () => clearInterval(interval);
  }, [activeTab, videoAiAction, protectedMode]);

  // Scenario 1 Polling Loop
  useEffect(() => {
    if (activeTab !== 'scenario1') return;

    const fetchStatus = async () => {
      // Ignore server updates if actively triaging or streaming, so graph stays broken until AI heals it
      if (isTriaging || aiTriage.status === 'STREAMING' || aiTriage.status === 'ANALYZING') {
        return;
      }

      try {
        const res = await fetch('http://localhost:5000/api/print-status');
        const data = await res.json();
        
        if (data.amountPrinted === "ERR_MEM_CORRUPT_HEX_0x4F9A_VALUE_NULL") {
          setPrinterSabotaged(true);
          setPresses(null);
          setAmountPrinted("ERR_MEM_CORRUPT_HEX_0x4F9A_VALUE_NULL");
        } else {
          setPresses(data.presses);
          setAmountPrinted(data.amountPrinted || 18500);
          setPrinterSabotaged(false);
        }
      } catch (err) {
        console.warn('Spooler polling warning:', err);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, [activeTab, isTriaging, aiTriage.status]);

  // Reset healedProps when presses becomes healthy (automatically returns capacity from 200 to 320)
  useEffect(() => {
    if (presses !== null) {
      setHealedProps(null);
    }
  }, [presses]);

  useEffect(() => {
    checkAIAvailability();
  }, []);

  // Track active tab navigation & reset triage states
  useEffect(() => {
    trackAction(`Navigated to active tab: ${activeTab === 'scenario1' ? 'Printer Sabotage' : activeTab === 'scenario2' ? 'Vault Blockade' : 'Telemetry Stream'}`);
    resetAiTriage();
  }, [activeTab]);

  // Setup SSE Log Stream (Scenario 3)
  useEffect(() => {
    if (activeTab !== 'scenario3') {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      return;
    }

    eventSourceRef.current = new EventSource('http://localhost:5000/api/stream-logs');
    
    eventSourceRef.current.onmessage = (event) => {
      if (!isStreamingRef.current) return;
      const data = JSON.parse(event.data);
      setStreamedLogs(prev => {
        const next = [...prev, data.log];
        return next.slice(-40); // Keep last 40 lines
      });
    };

    eventSourceRef.current.onerror = () => {
      console.warn('SSE Log stream dropped connection.');
    };

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [activeTab]);

  // Rate history recording interval (runs every 800ms for smoother chart updates)
  useEffect(() => {
    const timer = setInterval(() => {
      let currentIncrement = 0;
      
      if (presses === null) {
        if (healedProps && typeof healedProps.amountPrinted === 'number') {
          currentIncrement = Math.round(healedProps.amountPrinted / 6.25);
        } else {
          currentIncrement = 0;
        }
      } else {
        const baseAmount = typeof amountPrinted === 'number' ? amountPrinted : 18500;
        currentIncrement = Math.round(baseAmount / 6.25);
      }

      setTotalMoneyPrinted(prev => {
        const nextTotal = prev + currentIncrement;
        setRateHistory(prevHistory => {
          return [...prevHistory.slice(1), nextTotal];
        });
        return nextTotal;
      });
    }, 800);
    return () => clearInterval(timer);
  }, [presses, healedProps, amountPrinted]);

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [streamedLogs]);

  // Reset printer to clean state
  const resetPrinter = () => {
    trackAction('Manually restored printer original circuit (Scenario 1)');
    setPresses([
      { id: 'alpha', name: 'Press Alpha (Vault Main Room)', speed: 180 },
      { id: 'beta', name: 'Press Beta (Secondary Cell)', speed: 140 }
    ]);
    setAmountPrinted(18500);
    setPrinterSabotaged(false);
    setHealedProps(null);
    resetAiTriage();
  };

  // Scenario 1: Trigger Sabotage (crashes component by setting state to null)
  const triggerSabotage = () => {
    trackAction('Triggered manual printer sabotage (Scenario 1)');
    setPrinterSabotaged(true);
    setPresses(null); 
    setAmountPrinted("ERR_MEM_CORRUPT_HEX_0x4F9A_VALUE_NULL");
  };

  // Scenario 1: Toggle backend automatic sabotage loop
  const toggleAutoCorruption = async (enabled) => {
    trackAction(`Toggled auto-sabotage loop to: ${enabled ? 'ON' : 'OFF'} (Scenario 1)`);
    setServerAutoCorrupt(enabled);
    try {
      await fetch('http://localhost:5000/api/toggle-auto-corruption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled })
      });
    } catch (err) {
      console.error('Failed to toggle auto-corruption on server:', err);
    }
  };

  // Scenario 2: Vault API request simulation
  const requestVaultAccess = async (statusCode = '200', bypassKey = null) => {
    trackAction(`Dispatched vault biometric access check: Status ${statusCode} (Scenario 2)`);
    setVaultRequesting(true);
    setVaultError(null);
    setVaultAiAction(null);
    
    const log = (msg) => {
      setNetworkLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    log(`📡 Dispatching Vault biometric token... (${statusCode === '200' ? 'Standard Key' : 'Simulating Response: ' + statusCode})`);
    
    try {
      let url = `http://localhost:5000/api/vault-access?status=${statusCode}`;
      if (bypassKey) {
        url += `&key=${bypassKey}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        log(`❌ SERVER ALERT: HTTP ${response.status} - ${data.error || 'Access Refused'}`);
        
        if (!protectedMode) {
          // Unprotected Mode fails immediately
          setVaultError(`HTTP ${response.status}: ${data.error}`);
          setVaultRequesting(false);
          return;
        }

        // Self-Healing Mode: Call Professor AI
        log('🤖 AI Shield: Initiating network triage with local model...');
        setVaultAiAction('ANALYZING');
        
        const systemPrompt = "You are The Professor. Your mission is Network Triage. Analyze the HTTP error and return a JSON object outlining the healing recovery action. Return ONLY a valid JSON: { \"action\": \"retry\" | \"cache_swap\", \"delayMs\": number, \"fallbackKey\": string }";
        const userPrompt = `HTTP Error Status: ${response.status}\nError Code: ${data.code}\nMessage: ${data.error}\nEndpoint: /api/vault-access`;

        startAiTriage('vault-access', systemPrompt, userPrompt);

        try {
          let responseText = '';
          await professorAI.executePromptStreaming({
            systemPrompt,
            userPrompt,
            onChunk: (chunk) => {
              if (chunk.startsWith(responseText)) {
                responseText = chunk;
              } else {
                responseText += chunk;
              }
              updateTriageStream(responseText);
            },
            onProgress: (step) => {
              log(`🤖 Professor AI: ${step}`);
              addTriageLog(step);
            }
          });
          
          const cleanJson = extractJSON(responseText).trim();
          const patch = JSON.parse(cleanJson);
          
          completeAiTriage();

          if (patch.action === 'retry') {
            log(`💡 AI RECOVERY: Server 503 Overload. Deploying backoff retry in ${patch.delayMs / 1000}s.`);
            setVaultAiAction('RETRY_COUNTDOWN');
            
            let secs = Math.ceil(patch.delayMs / 1000);
            setCountdown(secs);
            
            const timer = setInterval(() => {
              secs -= 1;
              setCountdown(secs);
              if (secs <= 0) {
                clearInterval(timer);
                log('🕒 Delay complete. Executing auto-retry query...');
                requestVaultAccess('200'); // retry success path
              }
            }, 1000);

          } else if (patch.action === 'cache_swap') {
            log(`💡 AI RECOVERY: Access 403 Blocked. Injecting emergency bypass key: "${patch.fallbackKey}".`);
            setVaultAiAction('CACHE_SWAP');
            
            setTimeout(() => {
              log('🔑 Deploying credential token swap to router...');
              requestVaultAccess('403', patch.fallbackKey);
            }, 2000);
          }
        } catch (aiErr) {
          log(`❌ AI MITIGATION FAILED: ${aiErr.message}`);
          setVaultError(`HTTP ${response.status} (AI Recovery Offline: ${aiErr.message})`);
          setVaultAiAction(null);
          setVaultRequesting(false);
          failAiTriage(aiErr.message);
        }
      } else {
        // Success (Status 200)
        log(`✔️ ACCESS GRANTED: Security cleared.`);
        setVaultToken(data.token);
        setVaultStatus(data.source === 'cached_key' ? 'BYPASSED' : 'UNLOCKED');
        setVaultRequesting(false);
        setVaultAiAction(null);
      }
    } catch (err) {
      log(`❌ ROUTER CRITICAL FAILURE: ${err.message}`);
      setVaultError(`Network error: ${err.message}`);
      setVaultRequesting(false);
    }
  };

  const resetVaultDemo = () => {
    trackAction('Cleared vault security logs and reset lock state (Scenario 2)');
    setVaultStatus('LOCKED');
    setVaultToken(null);
    setVaultError(null);
    setVaultAiAction(null);
    setVideoAiAction(null);
    setNetworkLogs([]);
    setCountdown(0);
    setVideoStatus('ONLINE');
    setVideoData(null);
    setVideoError(null);
    setVideoTranslatedError('');
    setVideoRetryAfter(0);
    resetAiTriage();
  };

  // Scenario 3: Telemetry Triage via AI
  const triageLogs = async () => {
    if (streamedLogs.length === 0) return;
    
    trackAction('Triggered telemetry log triage (Scenario 3)');
    setIsTriaging(true);
    setIsStreaming(false); // Pause log streaming during AI triage to freeze the logs view
    setTriageReport(null);
    setTriageError(null);
    setTranslatedTriageSummary('');
    setFeedbackSubmitted(false);
    setTriageProgress('Contacting native local model...');

    // Clean up and limit logs/actions to prevent model token overload or hangs
    const cleanLogs = streamedLogs.slice(-6).map(log => {
      return log
        .replace(/\[\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\]\s*/, '') // Remove date/time
        .replace(/[\[\]]/g, '') // Remove square brackets
        .trim();
    });

    const cleanActions = userActions.slice(-4).map(action => {
      return action
        .replace(/\[\d{2}:\d{2}:\d{2} [AP]M\]\s*/i, '') // Remove time
        .replace(/[\[\]]/g, '') // Remove square brackets
        .trim();
    });
    
    const systemPrompt = "You are The Professor. Analyze the system logs and user actions. Provide a 2-line tactical briefing: Line 1: Detected Error. Line 2: Tactical Advice. Keep it extremely short.";
    const userPrompt = `User actions:\n${cleanActions.join('\n') || 'None'}\n\nSystem logs:\n${cleanLogs.join('\n')}`;

    startAiTriage('telemetry-logs', systemPrompt, userPrompt);

    try {
      let responseText = '';
      await professorAI.executePromptStreaming({
        systemPrompt,
        userPrompt,
        onChunk: (chunk) => {
          if (chunk.startsWith(responseText)) {
            responseText = chunk;
          } else {
            responseText += chunk;
          }
          setTriageReport(responseText);
          updateTriageStream(responseText);
        },
        onProgress: (step) => {
          console.log(`[Triage AI Progress] ${step}`);
          setTriageProgress(step);
          addTriageLog(step);
        }
      });
      
      setTriageProgress('');
      completeAiTriage();

      // 1. Post triage summary directly to telemetry server
      try {
        await fetch('http://localhost:5000/api/report-issue', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scenario: 'TELEMETRY_LOG_TRIAGE_PHASE_03',
            mode: protectedMode ? 'Self-Healing' : 'Unprotected',
            error: 'Log Triage Report',
            info: {
              summary: responseText,
              userActions: userActions,
              timestamp: new Date().toISOString()
            }
          })
        });
      } catch (postErr) {
        console.warn('Telemetry server log report offline:', postErr);
      }

      // 2. Translate summary into Spanish using native Translate API / fallback dictionary
      try {
        const translated = await translateText(responseText, 'es');
        setTranslatedTriageSummary(translated);
      } catch (transErr) {
        console.warn('Triage summary translation failed:', transErr);
        setTranslatedTriageSummary(responseText);
      }

    } catch (err) {
      setTriageError(err.message);
      failAiTriage(err.message);
    } finally {
      setIsTriaging(false);
      setIsStreaming(true); // Auto-resume log streaming after triage completes
    }
  };

  const triggerVaultCodeAction = async (action) => {
    trackAction(`Initiated vault code authorization: ${action} (Scenario 3)`);
    setIsTriaging(true);
    setIsStreaming(false); // Pause live logs streaming to freeze the screen
    setTriageReport(null);
    setTriageReportData({
      summary: '',
      rootCause: '',
      eli5: '',
      translations: { es: '', fr: '' }
    });
    setTriageError(null);
    setTranslatedTriageSummary('');
    setFeedbackSubmitted(false);
    setTriageProgress('Interrogating vault mainframe gateway...');

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    
    // 1. Append starting event log
    const startLog = `[${timestamp}] [INFO] [VAULT_GATEWAY] Dispatching vault code verification request [Action: ${action.toUpperCase()}]...`;
    setStreamedLogs(prev => [...prev, startLog].slice(-50));

    try {
      const response = await fetch(`http://localhost:5000/api/vault-code?action=${action}`);
      const data = await response.json();

      if (!response.ok) {
        // Expected fail!
        const errTime = new Date().toISOString().replace('T', ' ').substring(0, 19);
        const errorLog = `[${errTime}] [CRITICAL] [VAULT_GATEWAY] Mainframe Authorization Failed: HTTP ${response.status} - ${data.error}`;
        
        // Append stack trace lines to logs display
        const stackLines = (data.stack || '').split('\n').map(line => 
          `[${errTime}] [CRITICAL] [VAULT_GATEWAY] ${line.trim()}`
        );

        setStreamedLogs(prev => [...prev, errorLog, ...stackLines].slice(-50));

        // 2. Trigger AI Triage
        const systemPrompt = `You are The Professor, an expert bank heist security systems architect.
Analyze the system stack trace and user actions to triage the failure.
You MUST format your response exactly like this template:

### Summary
[1-sentence summary of what happened]

### Root Cause
[A clear technical explanation of the root cause]

### ELI5
[An "Explain Like I'm 5" analogy of this technical issue using simple, real-world concepts like cogs, locks, trains, or keys]

### Spanish
[Translate the "Root Cause" section into Spanish]

### French
[Translate the "Root Cause" section into French]`;

        const userPrompt = `Action Triggered: ${action.toUpperCase()} vault access control
Error returned: ${data.error} - ${data.message}
Stack Trace:\n${data.stack}`;

        startAiTriage('vault-mainframe', systemPrompt, userPrompt);

        let responseText = '';
        await professorAI.executePromptStreaming({
          systemPrompt,
          userPrompt,
          onChunk: (chunk) => {
            if (chunk.startsWith(responseText)) {
              responseText = chunk;
            } else {
              responseText += chunk;
            }
            setTriageReport(responseText);
            updateTriageStream(responseText);
          },
          onProgress: (step) => {
            console.log(`[Triage AI Progress] ${step}`);
            setTriageProgress(step);
            addTriageLog(step);
          }
        });

        setTriageProgress('');
        completeAiTriage();

        // 3. Parse and set report data
        const parsed = parseTriageReport(responseText);
        setTriageReportData(parsed);
        setTranslatedTriageSummary(parsed.translations.es || parsed.rootCause);

        // 4. Report telemetry issue to backend
        try {
          await fetch('http://localhost:5000/api/report-issue', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              scenario: `VAULT_CODE_FAIL_${action.toUpperCase()}`,
              mode: protectedMode ? 'Self-Healing' : 'Unprotected',
              error: data.error,
              info: {
                summary: parsed.summary,
                rootCause: parsed.rootCause,
                eli5: parsed.eli5,
                stack: data.stack,
                timestamp: new Date().toISOString()
              }
            })
          });
        } catch (postErr) {
          console.warn('Telemetry server report offline:', postErr);
        }

      } else {
        // Success (fallback case)
        const successLog = `[${timestamp}] [INFO] [VAULT_GATEWAY] Vault code validation success: ${data.message}`;
        setStreamedLogs(prev => [...prev, successLog].slice(-50));
      }
    } catch (err) {
      console.error('Vault code execution error:', err);
      const errTime = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const errorLog = `[${errTime}] [ERROR] [VAULT_GATEWAY] Mainframe connection crash: ${err.message}`;
      setStreamedLogs(prev => [...prev, errorLog].slice(-50));
      
      setTriageError(err.message);
      failAiTriage(err.message);
    } finally {
      setIsTriaging(false);
      // Keep logs frozen so user can inspect the stack trace and AI summary
    }
  };

  const submitFeedback = async () => {
    trackAction(`Submitted user tactical feedback level: ${feedbackLevel} (Scenario 3)`);
    try {
      const response = await fetch('http://localhost:5000/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feedbackType: feedbackLevel,
          comment: feedbackComment,
          translatedSummary: translatedTriageSummary,
          userActions: userActions
        })
      });
      if (response.ok) {
        setFeedbackSubmitted(true);
        setFeedbackComment('');
      }
    } catch (err) {
      console.error('Failed to submit feedback to server:', err);
    }
  };

  const isAIOffline = aiStatus !== 'available';

  // Dynamic component key resets boundary automatically when presses changes from null back to healthy
  const boundaryKey = (typeof amountPrinted === 'string' && amountPrinted.startsWith('ERR_')) ? 'corrupted' : 'healthy';

  // SVG Line Chart Coordinate Generator
  const currentSpeedValue = presses === null ? (healedProps ? 200 : 0) : 320;

  const minVal = rateHistory[0];
  const maxVal = rateHistory[rateHistory.length - 1];
  const valRange = maxVal - minVal || 1;
  const polylinePoints = rateHistory
    .map((val, idx) => {
      const x = (idx / 29) * 280 + 10;
      const y = 65 - ((val - minVal) / valRange) * 50;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="min-h-screen blueprint-grid text-slate-100 p-4 md:p-6 flex flex-col font-sans scanlines">
      {/* Top Banner Control Room */}
      <header className="border border-heist-border bg-heist-dark/95 p-4 rounded-lg flex flex-col md:flex-row justify-between items-center mb-6 shadow-2xl relative">
        <div className="absolute -top-px left-8 right-8 h-px bg-gradient-to-r from-transparent via-heist-red/50 to-transparent"></div>
        
        <div className="flex items-center space-x-3 mb-4 md:mb-0">
          <div className="w-10 h-10 border border-heist-red bg-heist-red/10 rounded flex items-center justify-center text-heist-red shadow-[0_0_15px_rgba(204,0,0,0.15)]">
            <Radar className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold uppercase tracking-widest font-tactical text-slate-205">THE UI HEIST</h1>
              <span className="text-[9px] bg-heist-red/20 border border-heist-red/40 text-heist-red-light px-2 py-0.5 rounded-full font-mono font-bold tracking-wider">LIVE LAB</span>
            </div>
            <p className="text-xs text-slate-400 font-mono tracking-normal">Self-Healing UI Live Demo // "La Casa de Papel" Theme</p>
          </div>
        </div>

        {/* Global Controls & Status */}
        <div className="flex flex-wrap items-center gap-4">
          
          {/* Native AI API Status */}
          <div className="bg-black/40 border border-heist-border p-2 rounded flex items-center space-x-3 text-xs font-mono">
            <span className="text-slate-500 uppercase text-[9px] tracking-wider">Chrome AI:</span>
            <div className="flex items-center space-x-1.5">
              <span className={`w-2 h-2 rounded-full ${
                aiStatus === 'available' ? 'bg-heist-green led-green' : 
                aiStatus === 'checking' ? 'bg-heist-gold led-gold' : 'bg-heist-red led-red'
              }`}></span>
              <span className={`uppercase font-bold text-[10px] ${
                aiStatus === 'available' ? 'text-heist-green' : 
                aiStatus === 'checking' ? 'text-heist-gold' : 'text-heist-red-light'
              }`}>
                {aiStatus === 'available' ? 'ONLINE (READY)' : aiStatus === 'checking' ? 'Checking...' : 'UNSUPPORTED'}
              </span>
            </div>
            <button 
              onClick={checkAIAvailability}
              className="p-1 hover:bg-heist-border/60 rounded text-slate-400 transition cursor-pointer"
              title="Refresh Status"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mode Switcher */}
          <div className="bg-black/50 border border-heist-border p-1 rounded-lg flex items-center">
            <button
              onClick={() => setProtectedMode(false)}
              className={`px-3 py-1.5 text-xs font-mono font-bold uppercase rounded-md transition duration-200 flex items-center space-x-1.5 cursor-pointer ${
                !protectedMode 
                  ? 'bg-heist-red/20 text-heist-red-light border border-heist-red/50 shadow-md' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Skull className="w-3.5 h-3.5" />
              <span>Unprotected</span>
            </button>
            <button
              onClick={() => setProtectedMode(true)}
              className={`px-3 py-1.5 text-xs font-mono font-bold uppercase rounded-md transition duration-200 flex items-center space-x-1.5 cursor-pointer ${
                protectedMode 
                  ? 'bg-heist-green/10 text-heist-green border border-heist-green/40 shadow-md' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Self-Healing</span>
            </button>
          </div>
        </div>
      </header>

      {/* Warning Alert if local AI is offline */}
      {isAIOffline && (
        <div className="border border-heist-red bg-heist-red/10 p-3.5 rounded-lg mb-6 text-xs text-heist-red-light flex items-center space-x-3 font-mono">
          <AlertTriangle className="w-5 h-5 text-heist-red-light flex-shrink-0 animate-pulse" />
          <div>
            <strong>NATIVE LOCAL AI OFFLINE:</strong> Chrome Prompt API was not detected. 
            Self-healing actions will report a connection warning. Please verify Chrome Canary is running and flags <code className="bg-black/60 px-1 py-0.5 rounded text-slate-300">#optimization-guide-on-device-model</code> and <code className="bg-black/60 px-1 py-0.5 rounded text-slate-300">#prompt-api-for-gemini-nano</code> are enabled.
          </div>
        </div>
      )}

      {/* Scenario Tabs (Dynamic Presentation View) */}
      <nav className="grid grid-cols-3 gap-2 mb-6" aria-label="Scenario Selection">
        <button
          onClick={() => setActiveTab('scenario1')}
          className={`py-3.5 px-4 text-xs font-mono font-bold uppercase rounded-lg border transition duration-200 flex flex-col md:flex-row items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'scenario1'
              ? 'bg-heist-gold/15 text-heist-gold border-heist-gold shadow-lg shadow-heist-gold-glow'
              : 'bg-heist-dark border-heist-border text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          <Printer className="w-4 h-4 flex-shrink-0" />
          <span>Phase 01: Cash Printing</span>
          <span className="hidden md:inline text-[9px] text-slate-500 font-normal ml-auto">(Render Crash)</span>
        </button>

        <button
          onClick={() => setActiveTab('scenario2')}
          className={`py-3.5 px-4 text-xs font-mono font-bold uppercase rounded-lg border transition duration-200 flex flex-col md:flex-row items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'scenario2'
              ? 'bg-heist-gold/15 text-heist-gold border-heist-gold shadow-lg shadow-heist-gold-glow'
              : 'bg-heist-dark border-heist-border text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          <Lock className="w-4 h-4 flex-shrink-0" />
          <span>Phase 02: Vault & CCTV</span>
          <span className="hidden md:inline text-[9px] text-slate-500 font-normal ml-auto">(Network Triage)</span>
        </button>

        <button
          onClick={() => setActiveTab('scenario3')}
          className={`py-3.5 px-4 text-xs font-mono font-bold uppercase rounded-lg border transition duration-200 flex flex-col md:flex-row items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'scenario3'
              ? 'bg-heist-gold/15 text-heist-gold border-heist-gold shadow-lg shadow-heist-gold-glow'
              : 'bg-heist-dark border-heist-border text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          <FileText className="w-4 h-4 flex-shrink-0" />
          <span>Phase 03: Crashing App</span>
          <span className="hidden md:inline text-[9px] text-slate-500 font-normal ml-auto">(Log Triage)</span>
        </button>
      </nav>

      {/* Main Focus Control Area - Split View Layout */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-6" style={{ minHeight: '520px' }}>
        
        {/* Left Side: Customer-Facing Application View (60% / 3 cols) */}
        <div className="lg:col-span-3 space-y-6 flex flex-col justify-between h-full">
          
          {/* Scenario 1 Content */}
          {activeTab === 'scenario1' && (
            <div className="border border-heist-border bg-heist-dark/90 p-5 rounded-lg flex flex-col space-y-5 flex-1 shadow-xl relative animate-fadeIn font-mono">
              <div className="absolute -top-px left-12 right-12 h-px bg-gradient-to-r from-transparent via-heist-gold/45 to-transparent"></div>
              
              <div className="flex flex-col space-y-3">
                <div className="flex items-center space-x-2.5 border-b border-heist-border pb-2">
                  <Printer className="w-5.5 h-5.5 text-heist-gold" />
                  <h2 className="text-sm uppercase tracking-widest font-tactical font-bold text-slate-200">The Cash Printing presses</h2>
                </div>
                
                <div className="text-[11px] text-slate-400 leading-normal">
                  <strong>Sabotage Incident:</strong> A print spooler overflow corrupts the presses state object to <code className="text-heist-red font-bold">null</code>, crashing the React spooler mapper.
                  <br/>
                  • <strong>Unprotected Mode:</strong> Complete rendering stack trace collapse.
                  <br/>
                  • <strong>Self-Healing Mode:</strong> The error boundary catches the crash, routes error telemetry to the local model, and safely spawns backup zero-speed presses to keep the UI functional.
                </div>

                {/* SERVER AUTO-CORRUPT SWITCH */}
                <div className="border border-heist-border/60 bg-black/45 p-2 rounded flex items-center justify-between text-[11px]">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 rounded-full ${serverAutoCorrupt ? 'bg-heist-red led-red' : 'bg-slate-600'}`}></span>
                    <span className="text-slate-300 font-bold">Auto-Sabotage (15s Loop):</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={serverAutoCorrupt} 
                      onChange={(e) => toggleAutoCorruption(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-8 h-4 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-heist-red peer-checked:after:bg-black"></div>
                  </label>
                </div>

                {/* REAL-TIME TELEMETRY GRAPH */}
                <div className="border border-heist-border/60 bg-black/75 p-2.5 rounded relative overflow-hidden">
                  <div className="flex justify-between items-center text-[8px] text-slate-500 uppercase tracking-widest mb-1.5 font-bold">
                    <span className="flex items-center"><MonitorDot className="w-3 h-3 mr-1 text-heist-gold" /> Spooler Telemetry</span>
                    <span className={presses !== null ? 'text-heist-green' : healedProps ? 'text-heist-gold' : 'text-heist-red animate-pulse font-extrabold'}>
                      TOTAL CASH PRINTED: €{totalMoneyPrinted.toLocaleString()}
                    </span>
                  </div>

                  <div className="relative h-16 bg-[#070707] border border-heist-border/40 rounded flex items-center justify-center overflow-hidden">
                    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 80" preserveAspectRatio="none">
                      <line x1="0" y1="15" x2="300" y2="15" stroke="rgba(0, 255, 102, 0.08)" strokeDasharray="3,3" />
                      <line x1="0" y1="34" x2="300" y2="34" stroke="rgba(212, 175, 55, 0.08)" strokeDasharray="3,3" />
                      <line x1="0" y1="65" x2="300" y2="65" stroke="rgba(255, 51, 51, 0.08)" strokeDasharray="3,3" />

                      <polyline
                        fill="none"
                        stroke={currentSpeedValue === 320 ? '#00ff66' : currentSpeedValue === 200 ? '#d4af37' : '#ff3333'}
                        strokeWidth="1.75"
                        points={polylinePoints}
                        className="transition-all duration-300"
                      />

                      <circle
                        cx="290"
                        cy={65 - (currentSpeedValue / 325) * 50}
                        r="3"
                        fill={currentSpeedValue === 320 ? '#00ff66' : currentSpeedValue === 200 ? '#d4af37' : '#ff3333'}
                        className="animate-pulse"
                      />
                    </svg>

                    <div className="absolute right-1 top-0 bottom-0 flex flex-col justify-between text-[7px] text-slate-500 select-none pr-1">
                      <span className="text-heist-green/75">320 B/S (Optimal)</span>
                      <span className="text-heist-gold/75">200 B/S (AI backup)</span>
                      <span className="text-heist-red/75">0 B/S (sabotaged)</span>
                    </div>

                    {/* If broken (corrupted data and not healed yet) */}
                    {presses === null && !healedProps && (
                      <div className="absolute inset-0 bg-red-955/65 flex flex-col items-center justify-center scanlines border border-heist-red/35 z-20">
                        <AlertTriangle className="w-5 h-5 text-heist-red-light animate-bounce mb-1" />
                        <span className="text-[9px] font-bold text-heist-red-light uppercase tracking-widest font-mono">
                          ❌ TELEMETRY LINK CORRUPTED
                        </span>
                        <span className="text-[7.5px] text-slate-350 font-mono mt-0.5 uppercase">
                          Source: presses array undefined / null
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border border-heist-border bg-black/40 p-2 rounded flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-heist-gold led-gold"></span>
                  <span className="text-[10px] text-slate-350">
                    Autopilot Protection: <strong className={protectedMode ? 'text-heist-green' : 'text-heist-red'}>{protectedMode ? 'ACTIVE (AI INTERCEPT)' : 'BYPASSED (RAW CRASH)'}</strong>
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={triggerSabotage}
                  disabled={printerSabotaged}
                  className="py-2 bg-heist-red/15 hover:bg-heist-red/25 border border-heist-red/70 hover:border-heist-red text-heist-red-light font-bold text-[10px] uppercase rounded transition duration-200 disabled:opacity-30 flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Skull className="w-3.5 h-3.5" />
                  <span>Simulate Sabotage</span>
                </button>
                <button
                  onClick={resetPrinter}
                  className="py-2 bg-slate-900 hover:bg-slate-800 border border-heist-border text-slate-300 font-bold text-[10px] uppercase rounded transition duration-200 flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Restore Original Circuit</span>
                </button>
              </div>

              {/* Visual Demo Terminal Box containing Error Boundary */}
              <div className="border border-heist-border bg-black/30 p-3 rounded-lg flex flex-col justify-center min-h-[220px]">
                <ResilientErrorBoundary 
                  key={boundaryKey}
                  enabled={protectedMode} 
                  scenarioId="PRINTING_SABOTAGE_NULL_MAP"
                  childProps={{ presses, amountPrinted }}
                  tokenStats={aiTriage.tokenStats}
                  triageStatus={aiTriage.status}
                  onHeal={setHealedProps}
                  onReset={resetPrinter}
                  onTriageStart={({ target, systemPrompt, userPrompt }) => startAiTriage(target, systemPrompt, userPrompt)}
                  onTriageProgress={addTriageLog}
                  onTriageStream={updateTriageStream}
                  onTriageComplete={completeAiTriage}
                  onTriageError={failAiTriage}
                >
                  <MoneyPrinter presses={presses} amountPrinted={amountPrinted} />
                </ResilientErrorBoundary>
              </div>
            </div>
          )}

          {/* Scenario 2 Content */}
          {activeTab === 'scenario2' && (
            <div className="border border-heist-border bg-heist-dark/90 p-5 rounded-lg flex flex-col space-y-4 flex-1 shadow-xl relative animate-fadeIn font-mono">
              <div className="absolute -top-px left-12 right-12 h-px bg-gradient-to-r from-transparent via-heist-gold/45 to-transparent"></div>

              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2.5 border-b border-heist-border pb-2">
                  <Lock className="w-5.5 h-5.5 text-heist-gold" />
                  <h2 className="text-sm uppercase tracking-widest font-tactical font-bold text-slate-200">The Vault Blockade</h2>
                </div>
                
                <div className="text-[11px] text-slate-400 leading-normal">
                  <strong>Network Triage:</strong> Dispatch access commands to Vault biometric routing server.
                  <br/>
                  • Server may return **HTTP 403 Forbidden** (Blockade) or **HTTP 503 Overload** (Rate limit).
                  <br/>
                  • AI analyzes status codes: automatically schedules retry backoff delay (503) or swaps in local cached emergency biometric key (403 bypass).
                </div>
                
                {/* Simulated API trigger buttons */}
                <div className="space-y-1.5">
                  <span className="text-[9px] text-slate-550 uppercase tracking-widest block font-bold">// Trigger Vault Server Biometric Access:</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => requestVaultAccess('503')}
                      disabled={vaultRequesting}
                      className="py-2 bg-heist-red/10 border border-heist-red/40 hover:bg-heist-red/20 text-heist-red-light font-bold text-[10px] uppercase rounded transition duration-200 disabled:opacity-40 cursor-pointer"
                    >
                      Fail 503 (Server Overload)
                    </button>
                    <button
                      onClick={() => requestVaultAccess('403')}
                      disabled={vaultRequesting}
                      className="py-2 bg-heist-red/10 border border-heist-red/40 hover:bg-heist-red/20 text-heist-red-light font-bold text-[10px] uppercase rounded transition duration-200 disabled:opacity-40 cursor-pointer"
                    >
                      Fail 403 (Forbidden Block)
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => requestVaultAccess('200')}
                      disabled={vaultRequesting}
                      className="py-2 bg-emerald-950/20 border border-emerald-500/30 hover:bg-emerald-950/40 text-heist-green font-bold text-[10px] uppercase rounded transition duration-200 disabled:opacity-40 cursor-pointer"
                    >
                      Clearance 200 (Success)
                    </button>
                    <button
                      onClick={resetVaultDemo}
                      className="py-2 bg-slate-900 border border-heist-border hover:bg-slate-800 text-slate-350 font-bold text-[10px] uppercase rounded transition duration-200 cursor-pointer"
                    >
                      Clear Vault Demo
                    </button>
                  </div>
                </div>
              </div>

              {/* Security Telemetry Status Bar */}
              <div className="border border-heist-border bg-black/40 p-2.5 rounded-lg">
                <div className="flex justify-between items-center mb-1 text-[10px] uppercase">
                  <span className="text-slate-500 font-bold">// Security Authentication Route:</span>
                  <div className="flex items-center space-x-1.5">
                    <span className={`w-2 h-2 rounded-full ${
                      vaultStatus === 'UNLOCKED' ? 'bg-heist-green led-green' :
                      vaultStatus === 'BYPASSED' ? 'bg-heist-gold led-gold' : 'bg-heist-red led-red'
                    }`}></span>
                    <span className={`font-bold tracking-widest ${
                      vaultStatus === 'UNLOCKED' ? 'text-heist-green' :
                      vaultStatus === 'BYPASSED' ? 'text-heist-gold' : 'text-heist-red-light'
                    }`}>{vaultStatus}</span>
                  </div>
                </div>
                
                <div className="bg-black/90 p-2 border border-heist-border/60 rounded text-[10px] text-slate-300 font-mono break-all min-h-8">
                  {vaultToken ? (
                    <span className="text-heist-green font-bold flex items-center">
                      <Unlock className="w-3.5 h-3.5 mr-1 text-heist-green flex-shrink-0" />
                      Token Signature: {vaultToken}
                    </span>
                  ) : (
                    <span className="text-slate-500 italic">No security authorization signature loaded</span>
                  )}
                </div>
              </div>

              {/* Surveillance Video Feed Monitor */}
              <div className="border border-heist-border bg-black/30 p-2.5 rounded-lg">
                <div className="text-slate-500 uppercase mb-1.5 text-[9px] font-bold">// CCTV surveillance monitor feed:</div>
                <SurveillanceFeed
                  status={videoStatus}
                  data={videoData}
                  error={videoError}
                  translatedError={videoTranslatedError}
                  retryAfter={videoRetryAfter}
                  aiAction={videoAiAction}
                />
              </div>

              {/* Status or Active AI Repair Progress overlay inside log */}
              <div className="space-y-1.5">
                {vaultRequesting && !vaultAiAction && (
                  <div className="border border-heist-border bg-slate-900/50 p-2 rounded text-[10px] text-slate-300 animate-pulse flex items-center space-x-1.5">
                    <span className="w-3 h-3 rounded-full border border-slate-400 border-t-transparent animate-spin"></span>
                    <span>Transmitting biometric clearance request to bank mainframe...</span>
                  </div>
                )}
                
                {vaultError && (
                  <div className="border border-heist-red/40 bg-heist-red/10 p-2 rounded text-[10px] text-heist-red-light flex items-center space-x-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-heist-red-light" />
                    <span>Route error: {vaultError}</span>
                  </div>
                )}
                
                {vaultAiAction === 'RETRY_COUNTDOWN' && (
                  <div className="border border-heist-gold/40 bg-heist-gold/10 p-2.5 rounded text-[10px] text-heist-gold animate-pulse">
                    <div className="font-bold flex items-center space-x-1.5">
                      <Cpu className="w-3.5 h-3.5 text-heist-gold animate-bounce" />
                      <span>Exponential Retry Backoff Active (HTTP 503)</span>
                    </div>
                    <p className="text-[9px] text-slate-300 mt-1">
                      AI is auto-retrying vault clearance request in <strong className="text-sm text-heist-gold">{countdown}s</strong>...
                    </p>
                  </div>
                )}

                {vaultAiAction === 'CACHE_SWAP' && (
                  <div className="border border-heist-gold/40 bg-heist-gold/15 p-2.5 rounded text-[10px] text-heist-gold animate-pulse">
                    <div className="font-bold flex items-center space-x-1.5">
                      <Cpu className="w-3.5 h-3.5 text-heist-gold" />
                      <span>Security Bypass Active (HTTP 403 Forbidden)</span>
                    </div>
                    <p className="text-[9px] text-slate-200 mt-1">
                      Local emergency signature swap is routing vault door motor key bypass...
                    </p>
                  </div>
                )}
              </div>

              {/* Local network logs */}
              <div className="h-24 overflow-y-auto bg-black/60 border border-heist-border p-2 rounded text-[9px] text-slate-400 space-y-1">
                {networkLogs.length === 0 ? (
                  <div className="text-slate-600 italic">// Awaiting security authorization biometric query...</div>
                ) : (
                  networkLogs.map((log, idx) => (
                    <div key={idx} className="leading-tight">{log}</div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Scenario 3 Content */}
          {activeTab === 'scenario3' && (
            <div className="border border-heist-border bg-heist-dark/90 p-5 rounded-lg flex flex-col space-y-4 flex-1 shadow-xl relative animate-fadeIn font-mono">
              <div className="absolute -top-px left-12 right-12 h-px bg-gradient-to-r from-transparent via-heist-gold/45 to-transparent"></div>

              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2.5 border-b border-heist-border pb-2">
                  <FileText className="w-5.5 h-5.5 text-heist-gold" />
                  <h2 className="text-sm uppercase tracking-widest font-tactical font-bold text-slate-200">Vault Telemetry logs</h2>
                </div>
                
                <div className="text-[11px] text-slate-400 leading-normal">
                  <strong>Vault Authorization:</strong> Real-time streaming Bank of Spain server traces. Contains memory overflows, auth drops, and map crash exceptions.
                  <br/>
                  • Execute vault code authorization below. Mainframe will crash and return stack traces. The Professor will automatically triage the issue.
                </div>
              </div>

              {/* SSE Stream window */}
              <div className="border border-heist-border rounded bg-black/70 flex flex-col h-40 relative overflow-hidden">
                <div className="bg-black/90 border-b border-heist-border px-2.5 py-1 flex justify-between items-center text-[9px] text-slate-500 font-mono">
                  <span className="flex items-center space-x-1.5 font-bold">
                    <span className={`w-1.5 h-1.5 rounded-full ${isStreaming ? 'bg-heist-green led-green' : 'bg-slate-600'}`}></span>
                    <span>RAW TELEMETRY: {isStreaming ? 'STREAMING' : 'FROZEN'}</span>
                  </span>
                  <button 
                    onClick={() => setIsStreaming(!isStreaming)}
                    className="text-slate-400 hover:text-slate-200 underline cursor-pointer text-[8px]"
                  >
                    {isStreaming ? '[PAUSE STREAM]' : '[RESUME STREAM]'}
                  </button>
                </div>

                <div 
                  ref={logContainerRef}
                  className="p-2 overflow-y-auto font-mono text-[9px] text-slate-400 space-y-1 flex-1 leading-normal"
                >
                  {streamedLogs.length === 0 ? (
                    <div className="text-slate-650 italic">// Connecting to live telemetry stream on /api/stream-logs...</div>
                  ) : (
                    streamedLogs.map((log, idx) => {
                      let colorClass = 'text-slate-400';
                      if (log.includes('[ERROR]')) colorClass = 'text-heist-red-light font-semibold';
                      else if (log.includes('[CRITICAL]')) colorClass = 'text-heist-red-light bg-heist-red/10 border-l-2 border-heist-red pl-1 font-bold';
                      else if (log.includes('[WARN]')) colorClass = 'text-heist-gold font-semibold';
                      else if (log.includes('[DEBUG]')) colorClass = 'text-cyan-400/80';
                      
                      return <div key={idx} className={colorClass}>{log}</div>;
                    })
                  )}
                </div>
              </div>

              {/* Multiple Vault Code Action Buttons */}
              <div className="space-y-2">
                <span className="text-[9px] text-slate-500 uppercase tracking-widest block font-bold">// Execute Vault Code Authorization Operations:</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => triggerVaultCodeAction('biometric')}
                    disabled={isTriaging}
                    className="py-2 bg-heist-red/15 hover:bg-heist-red/25 border border-heist-red/60 hover:border-heist-red text-heist-red-light font-bold text-[10px] uppercase rounded transition duration-200 disabled:opacity-40 cursor-pointer flex flex-col items-center justify-center space-y-0.5"
                  >
                    <span>🔓 Bypass Biometric</span>
                    <span className="text-[8px] font-normal text-slate-400 font-mono">Router Hash</span>
                  </button>
                  <button
                    onClick={() => triggerVaultCodeAction('sync')}
                    disabled={isTriaging}
                    className="py-2 bg-heist-red/15 hover:bg-heist-red/25 border border-heist-red/60 hover:border-heist-red text-heist-red-light font-bold text-[10px] uppercase rounded transition duration-200 disabled:opacity-40 cursor-pointer flex flex-col items-center justify-center space-y-0.5"
                  >
                    <span>🔑 Sync Telecom</span>
                    <span className="text-[8px] font-normal text-slate-400 font-mono">Gateway Key</span>
                  </button>
                  <button
                    onClick={() => triggerVaultCodeAction('authorize')}
                    disabled={isTriaging}
                    className="py-2 bg-heist-red/15 hover:bg-heist-red/25 border border-heist-red/60 hover:border-heist-red text-heist-red-light font-bold text-[10px] uppercase rounded transition duration-200 disabled:opacity-40 cursor-pointer flex flex-col items-center justify-center space-y-0.5"
                  >
                    <span>💰 Authorize Gold</span>
                    <span className="text-[8px] font-normal text-slate-400 font-mono">Reserve Locks</span>
                  </button>
                </div>
              </div>

              {/* Synthesized Intel Panel & Operator Feedback Form */}
              {isTriaging && (
                <div className="border border-heist-gold/30 bg-black/40 p-4 rounded-lg font-mono animate-pulse flex flex-col items-center justify-center space-y-2 h-36">
                  <span className="w-6 h-6 rounded-full border-2 border-heist-gold border-t-transparent animate-spin"></span>
                  <span className="text-xs text-heist-gold uppercase tracking-wider font-bold">The Professor is triaging the vault mainframe failure...</span>
                  <span className="text-[9px] text-slate-450">{triageProgress || 'Connecting prompt API...'}</span>
                </div>
              )}

              {triageReportData.summary && !isTriaging && (
                <div className="border border-heist-gold/30 bg-heist-gold/5 p-4 rounded-lg font-mono relative space-y-4 shadow-inner">
                  <div className="absolute top-2 right-2 text-[8px] font-bold text-heist-gold bg-heist-gold/15 px-2 py-0.5 rounded tracking-widest uppercase">
                    Triage Briefing
                  </div>

                  <div className="space-y-3">
                    {/* 1. Summary */}
                    <div>
                      <h4 className="text-[10px] text-heist-gold font-bold uppercase tracking-wider mb-1 flex items-center space-x-1">
                        <span>📋 Executive Summary</span>
                      </h4>
                      <p className="text-[11px] text-slate-100 font-semibold leading-snug">
                        {triageReportData.summary}
                      </p>
                    </div>

                    {/* 2. Technical Root Cause */}
                    <div className="border-t border-heist-border/40 pt-2.5">
                      <h4 className="text-[10px] text-heist-gold font-bold uppercase tracking-wider mb-1 flex items-center space-x-1">
                        <span>⚙️ Technical Root Cause</span>
                      </h4>
                      <p className="text-[10px] text-slate-300 leading-normal bg-black/40 p-2 rounded border border-heist-border/30">
                        {triageReportData.rootCause}
                      </p>
                    </div>

                    {/* 3. ELI5 Analogy */}
                    <div className="border-t border-heist-border/40 pt-2.5 bg-heist-gold/5 p-2 rounded border border-dashed border-heist-gold/20">
                      <h4 className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-1 flex items-center space-x-1">
                        <span>👶 Explain Like I'm 5</span>
                      </h4>
                      <p className="text-[10.5px] text-amber-150/90 italic leading-relaxed">
                        {triageReportData.eli5}
                      </p>
                    </div>

                    {/* 4. Translations */}
                    {(triageReportData.translations.es || triageReportData.translations.fr) && (
                      <div className="border-t border-heist-border/40 pt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {triageReportData.translations.es && (
                          <div className="bg-emerald-950/10 border border-heist-green/20 p-2 rounded">
                            <span className="text-[8px] font-extrabold text-heist-green uppercase block mb-1">🇪🇸 Spanish Translation</span>
                            <p className="text-[9.5px] text-slate-300 leading-tight">
                              {triageReportData.translations.es}
                            </p>
                          </div>
                        )}
                        {triageReportData.translations.fr && (
                          <div className="bg-blue-950/10 border border-blue-500/20 p-2 rounded">
                            <span className="text-[8px] font-extrabold text-cyan-400 uppercase block mb-1">🇫🇷 French Translation</span>
                            <p className="text-[9.5px] text-slate-300 leading-tight">
                              {triageReportData.translations.fr}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Feedback Form */}
                  {feedbackSubmitted ? (
                    <div className="mt-2 p-2.5 bg-emerald-950/40 border border-heist-green/45 rounded text-[10px] text-heist-green font-bold text-center">
                      ✔️ STRATEGY BINDING DISPATCHED SUCCESSFULLY TO TELEMETRY COMMANDS
                    </div>
                  ) : (
                    <div className="mt-2 border-t border-heist-border/60 pt-3 flex flex-col space-y-2">
                      <span className="text-[8px] text-slate-500 font-extrabold uppercase block tracking-wider">// CUSTOMER OPERATOR INTERACTION PATHWAY</span>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[7px] text-slate-500 uppercase block mb-0.5">Priority strategic Action:</label>
                          <select
                            value={feedbackLevel}
                            onChange={(e) => setFeedbackLevel(e.target.value)}
                            className="w-full bg-slate-900 border border-heist-border text-[9px] text-slate-300 px-1.5 py-1 rounded focus:outline-none focus:border-heist-gold/60 cursor-pointer font-mono"
                          >
                            <option value="AFFIRMATIVE">🟢 AFFIRMATIVE - Proceed with backup</option>
                            <option value="ADJUSTMENT_NEEDED">🟡 ADJUSTMENT - Reset biometric key</option>
                            <option value="RETREAT">🔴 RETREAT - Halt presses, sound alarm</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[7px] text-slate-500 uppercase block mb-0.5">Tactical operator comments:</label>
                          <textarea
                            placeholder="Type backup instruction notes..."
                            value={feedbackComment}
                            onChange={(e) => setFeedbackComment(e.target.value)}
                            className="w-full h-7 bg-slate-900 border border-heist-border text-[9px] text-slate-300 px-2 py-0.5 rounded focus:outline-none focus:border-heist-gold/60 resize-none font-mono"
                          />
                        </div>
                      </div>

                      <button
                        onClick={submitFeedback}
                        className="w-full py-1.5 bg-heist-gold/15 hover:bg-heist-gold/30 border border-heist-gold text-heist-gold font-bold text-[9px] uppercase rounded transition duration-200 cursor-pointer"
                      >
                        Submit strategic Feedback
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Side: Professor's Command Center (AI Triage & Healing Console) - 40% / 2 cols */}
        <div className="lg:col-span-2 border border-heist-border bg-heist-dark/95 p-4 rounded-lg flex flex-col justify-between shadow-2xl relative scanlines h-full min-h-[560px] font-mono">
          <div className="absolute -top-px left-8 right-8 h-px bg-gradient-to-r from-transparent via-heist-gold/40 to-transparent"></div>
          
          <div>
            {/* Header */}
            <div className="flex justify-between items-center mb-3 border-b border-heist-border pb-2.5">
              <div className="flex items-center space-x-2 text-heist-gold">
                <Brain className={`w-5 h-5 ${aiTriage.status === 'ANALYZING' || aiTriage.status === 'STREAMING' ? 'animate-pulse text-heist-gold-light' : ''}`} />
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Professor's Command Center</h3>
                  <p className="text-[8px] text-slate-500 font-mono">Triage System: Chrome Gemini Nano</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`w-2 h-2 rounded-full ${
                  aiTriage.status === 'HEALED' ? 'bg-heist-green led-green' : 
                  aiTriage.status === 'STREAMING' || aiTriage.status === 'ANALYZING' ? 'bg-heist-gold led-gold' : 
                  aiTriage.status === 'ERROR' ? 'bg-heist-red led-red animate-pulse' : 'bg-slate-600'
                }`}></span>
                <span className={`text-[9px] font-bold uppercase tracking-wider ${
                  aiTriage.status === 'HEALED' ? 'text-heist-green' : 
                  aiTriage.status === 'STREAMING' || aiTriage.status === 'ANALYZING' ? 'text-heist-gold' : 
                  aiTriage.status === 'ERROR' ? 'text-heist-red-light' : 'text-slate-500'
                }`}>
                  {aiTriage.status}
                </span>
              </div>
            </div>

            {/* Target & Mode details */}
            <div className="grid grid-cols-2 gap-2 mb-3 text-[10px] bg-black/45 p-2 rounded border border-heist-border/40">
              <div>
                <span className="text-slate-500 block uppercase text-[7px] tracking-wider">// Active Triage Target:</span>
                <span className="text-slate-200 font-bold">{aiTriage.target || 'NONE (STANDBY)'}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[7px] tracking-wider">// Protection Shield:</span>
                <span className={protectedMode ? 'text-heist-green font-bold' : 'text-heist-red font-bold'}>
                  {protectedMode ? 'ACTIVE' : 'BYPASSED'}
                </span>
              </div>
            </div>

            {/* Token Usage Dial / Status Indicators */}
            <div className="border border-heist-border/60 bg-black/60 p-2.5 rounded-lg mb-3">
              <div className="flex justify-between items-center text-[8.5px] text-slate-500 uppercase tracking-widest mb-1.5 font-bold border-b border-heist-border/30 pb-0.5">
                <span>Memory & Token Metrics</span>
                <span className="text-heist-gold">{aiTriage.tokenStats.stage}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-[10px]">
                <div>
                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Context Space:</span>
                  {aiTriage.tokenStats.limit > 0 ? (
                    <div className="space-y-1 mt-0.5">
                      <div className="flex justify-between text-[8.5px] text-slate-350">
                        <span>{aiTriage.tokenStats.usage} / {aiTriage.tokenStats.limit} tokens</span>
                        <span>{Math.round((aiTriage.tokenStats.usage / aiTriage.tokenStats.limit) * 100)}%</span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-1 border border-heist-border overflow-hidden">
                        <div 
                          className="h-full bg-heist-gold transition-all duration-300"
                          style={{ width: `${(aiTriage.tokenStats.usage / aiTriage.tokenStats.limit) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-slate-500 italic text-[9px] mt-0.5 block">No active session</span>
                  )}
                </div>
                <div>
                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Prompt Size:</span>
                  <div className="mt-0.5">
                    <span className="text-slate-200 font-bold text-xs">
                      {aiTriage.tokenStats.promptSize > 0 ? `${aiTriage.tokenStats.promptSize} tokens` : '0 tokens'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Collapsible Prompts sent */}
            <div className="space-y-2 mb-3">
              {aiTriage.systemPrompt && (
                <div className="border border-heist-border/40 rounded bg-black/30 p-2">
                  <div className="text-heist-gold font-bold text-[8px] mb-1 uppercase tracking-wider border-b border-heist-border/20 pb-0.5">// System Instructions:</div>
                  <p className="text-[9px] text-slate-450 italic leading-tight">
                    "{aiTriage.systemPrompt}"
                  </p>
                </div>
              )}
              {aiTriage.userPrompt && (
                <div className="border border-heist-border/40 rounded bg-black/30 p-2">
                  <div className="text-heist-gold font-bold text-[8px] mb-1 uppercase tracking-wider border-b border-heist-border/20 pb-0.5">// User Prompt Payload:</div>
                  <pre className="text-[8.5px] text-slate-400 leading-tight whitespace-pre-wrap max-h-16 overflow-y-auto font-mono">
                    {aiTriage.userPrompt}
                  </pre>
                </div>
              )}
            </div>

            {/* AI Streaming Response Console */}
            <div className="border border-heist-border rounded bg-black/90 p-2.5 flex flex-col h-56 mb-3 relative overflow-hidden">
              <div className="bg-black/95 border-b border-heist-border/80 px-2 py-0.5 flex justify-between items-center text-[9px] text-slate-500 mb-1.5 font-mono">
                <span className="flex items-center space-x-1">
                  <Terminal className="w-3.5 h-3.5 text-heist-gold mr-1" />
                  <span>AI INFERENCE STREAM</span>
                </span>
                <span className={aiTriage.status === 'STREAMING' ? 'text-heist-gold animate-pulse font-bold' : ''}>
                  {aiTriage.status === 'STANDBY' ? '[IDLE]' : 
                   aiTriage.status === 'ANALYZING' ? '[CONNECTING]' :
                   aiTriage.status === 'STREAMING' ? '[STREAMING]' :
                   aiTriage.status === 'HEALED' ? '[PATCH RECEIVED]' : '[ERROR]'}
                </span>
              </div>
              
              <div 
                ref={streamConsoleRef}
                className="flex-1 overflow-y-auto text-xs font-semibold leading-relaxed font-mono whitespace-pre-wrap text-heist-green pr-1"
              >
                {aiTriage.streamingOutput ? (
                  aiTriage.streamingOutput
                ) : aiTriage.status === 'STANDBY' ? (
                  <span className="text-slate-650 italic">// Awaiting error interception or log triage request...</span>
                ) : aiTriage.status === 'ANALYZING' ? (
                  <span className="text-heist-gold animate-pulse">// Connecting Prompt API session context...</span>
                ) : (
                  <span className="text-slate-600 italic">// Inference channel open. Listening for model tokens...</span>
                )}
              </div>
            </div>
          </div>

          {/* Step-by-Step Triage Logs */}
          <div className="bg-black/60 border border-heist-border p-2 rounded text-[9px] font-mono text-slate-500 h-16 overflow-y-auto">
            {aiTriage.progressLogs.length === 0 ? (
              <div className="text-slate-650 italic">// No operations logged. Command center online.</div>
            ) : (
              aiTriage.progressLogs.map((log, idx) => (
                <div key={idx} className="leading-tight">{log}</div>
              ))
            )}
          </div>
        </div>

      </main>

      {/* Footer Info */}
      <footer className="mt-6 border-t border-heist-border pt-4 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-500 font-mono uppercase tracking-widest">
        <span>SECURITY SYSTEMS: PROCTORED BY "THE PROFESSOR"</span>
        <span className="mt-2 md:mt-0">BANK OF SPAIN CONTROL ROOM</span>
      </footer>
    </div>
  );
};

export default MintDashboard;
