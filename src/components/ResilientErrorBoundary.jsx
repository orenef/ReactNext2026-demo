import React from 'react';
import { Shield, Skull, Terminal, AlertTriangle, Cpu, RefreshCw, ChevronRight, FileCode, CheckCircle, Database } from 'lucide-react';
import professorAI from '../services/ProfessorAI';

class ResilientErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      healing: false,
      healed: false,
      healedProps: null,
      healingError: null,
      terminalLogs: [],
      rawSystemPrompt: '',
      rawUserPrompt: '',
      rawJsonResponse: '',
      lastKnownGoodProps: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidMount() {
    if (this.props.childProps && this.props.childProps.presses !== null) {
      this.setState({ lastKnownGoodProps: this.props.childProps });
    }
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    this.reportErrorToServer(error, errorInfo);

    if (this.props.enabled) {
      this.healComponent(error, errorInfo);
    }
  }

  componentDidUpdate(prevProps) {
    if (!this.state.hasError && this.props.childProps && this.props.childProps.presses !== null) {
      if (JSON.stringify(prevProps.childProps) !== JSON.stringify(this.props.childProps)) {
        this.setState({ lastKnownGoodProps: this.props.childProps });
      }
    }
    if (this.props.enabled && !prevProps.enabled && this.state.hasError && !this.state.healed && !this.state.healing) {
      this.healComponent(this.state.error, this.state.errorInfo);
    }
    if (!this.props.enabled && prevProps.enabled && this.state.hasError) {
      this.resetState();
    }
  }

  resetState() {
    this.setState({
      healed: false,
      healedProps: null,
      healing: false,
      healingError: null,
      terminalLogs: [],
      rawJsonResponse: '',
      rawSystemPrompt: '',
      rawUserPrompt: ''
    });
  }

  async reportErrorToServer(error, errorInfo) {
    try {
      await fetch('http://localhost:5000/api/report-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: { message: error.message, stack: error.stack },
          info: errorInfo,
          scenario: this.props.scenarioId || 'Unknown Scenario',
          mode: this.props.enabled ? 'Self-Healing' : 'Unprotected'
        })
      });
    } catch (err) {
      console.warn('Telemetry server log offline:', err);
    }
  }

  addLog(msg) {
    const time = new Date().toLocaleTimeString();
    this.setState(prev => ({
      terminalLogs: [...prev.terminalLogs, `[${time}] ${msg}`]
    }));
  }

  async healComponent(error, errorInfo) {
    this.setState({ healing: true, healingError: null, terminalLogs: [] });
    
    const propsContext = this.props.childProps || {};
    
    // Request diagnosis + presses schema
    const systemPrompt = "You are The Professor. Your mission is UI Triage. Analyze the React error and component props. Return a valid JSON containing: 1) 'diagnosis' (a 1-sentence description of the crash), 2) 'presses' (a fallback array matching the props schema but with speed set to 0), and 3) 'amountPrinted' (a backup number of bills printed per interval, set between 4000 and 8000). Return ONLY valid JSON.";
    const userPrompt = `Error: ${error.message}\nComponent: MoneyPrinter.jsx\nProps context: ${JSON.stringify(propsContext)}`;

    const sysBrief = "Analyze exception & props. Return JSON with 'diagnosis' and fallback 'presses' and 'amountPrinted' values.";
    const userBrief = `Error: ${error.message}\nProps: ${JSON.stringify(propsContext)}`;

    this.setState({
      rawSystemPrompt: sysBrief,
      rawUserPrompt: userBrief,
      terminalLogs: [
        `[SYSTEM] Exception captured: ${error.message}`,
        `[SYSTEM] Contacting local model for fallback patch...`
      ]
    });

    if (this.props.onTriageStart) {
      this.props.onTriageStart({
        target: 'MoneyPrinter.jsx',
        systemPrompt,
        userPrompt
      });
    }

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
          this.setState({ rawJsonResponse: responseText });
          if (this.props.onTriageStream) {
            this.props.onTriageStream(responseText);
          }
        },
        onProgress: (step) => {
          this.addLog(`[AI] ${step}`);
          if (this.props.onTriageProgress) {
            this.props.onTriageProgress(step);
          }
        }
      });
      
      const extractJSON = (text) => {
        const startIdx = text.indexOf('{');
        const endIdx = text.lastIndexOf('}');
        if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
          return text.substring(startIdx, endIdx + 1);
        }
        return text;
      };
      
      let cleanJson = extractJSON(responseText).trim();
      const parsedData = JSON.parse(cleanJson);
      
      this.setState({
        healing: false,
        healed: true,
        healedProps: parsedData,
        rawJsonResponse: cleanJson,
        terminalLogs: [
          ...this.state.terminalLogs,
          `[LOCAL AI] Fallback schema decrypted successfully.`,
          `[SYSTEM] Injecting zero-speed state to prevent render crash.`
        ]
      });

      if (this.props.onHeal) {
        this.props.onHeal(parsedData);
      }

      if (this.props.onTriageComplete) {
        this.props.onTriageComplete({
          healedProps: parsedData,
          rawJsonResponse: cleanJson
        });
      }
    } catch (err) {
      this.setState({
        healing: false,
        healingError: err.message,
        terminalLogs: [...this.state.terminalLogs, `[ERROR] AI triage aborted: ${err.message}`]
      });

      if (this.props.onTriageError) {
        this.props.onTriageError(err.message);
      }
    }
  }

  resetError = () => {
    this.resetState();
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    // UNPROTECTED MODE (Raw Crash Screen)
    if (!this.props.enabled || this.state.healingError) {
      return (
        <div className="border-2 border-heist-red bg-heist-charcoal/95 p-6 rounded-lg font-tactical text-left scanlines relative shadow-2xl">
          <div className="absolute top-2 right-2 flex items-center space-x-1.5 bg-heist-red/20 px-2 py-0.5 rounded border border-heist-red/40">
            <span className="w-1.5 h-1.5 rounded-full bg-heist-red led-red"></span>
            <span className="text-[9px] text-heist-red-light font-bold uppercase tracking-wider">CRASH SHIELD DEACTIVATED</span>
          </div>

          <div className="flex items-center space-x-3 mb-4 text-heist-red">
            <Skull className="w-7 h-7 flex-shrink-0 animate-bounce" />
            <div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-200">REACT EXCEPTION INTERCEPTED</h3>
              <p className="text-[10px] text-slate-500 font-mono">Boundary Target: MoneyPrinter.jsx</p>
            </div>
          </div>

          <div className="bg-red-950/20 border border-heist-red/35 p-3 rounded mb-3 text-xs font-mono text-heist-red-light">
            <strong className="block text-[10px] text-heist-red uppercase mb-1">// Exception Message:</strong>
            {this.state.error && this.state.error.message}
          </div>

          <div className="bg-black/70 border border-heist-border p-3 rounded text-[10px] text-slate-400 font-mono h-28 overflow-y-auto mb-4">
            <div className="text-heist-red/50 uppercase text-[9px] mb-1 font-bold">// Component Stack Trace:</div>
            {this.state.error && this.state.error.stack}
          </div>

          {this.state.healingError && (
            <div className="border border-heist-red/40 bg-heist-red/10 p-3 rounded mb-4 text-xs text-heist-red-light flex items-center space-x-2 font-mono">
              <AlertTriangle className="w-4 h-4 text-heist-red-light flex-shrink-0" />
              <span>AI Shield offline: {this.state.healingError}</span>
            </div>
          )}

          <div className="flex justify-between items-center border-t border-heist-border pt-3">
            <span className="text-[9px] text-slate-500 font-mono tracking-widest">STATE IS NULL ➔ COLLAPSED</span>
            <button
              onClick={this.resetError}
              className="px-3 py-1.5 bg-heist-red/10 hover:bg-heist-red/25 border border-heist-red text-[11px] text-heist-red-light font-bold uppercase rounded flex items-center space-x-1.5 transition duration-150 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Circuit</span>
            </button>
          </div>
        </div>
      );
    }

    // SELF-HEALING MODE (Visual Triage Console)
    if (this.state.healing) {
      if (this.state.lastKnownGoodProps) {
        return (
          <div className="border border-heist-gold bg-heist-dark/95 p-5 rounded-lg font-tactical text-left scanlines relative shadow-2xl space-y-3">
            <div className="flex justify-between items-center border-b border-heist-border pb-2.5">
              <div className="flex items-center space-x-2 text-heist-gold">
                <Cpu className="w-5 h-5 animate-spin" />
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">AI TRIAGE RUNNING</h3>
                  <p className="text-[9px] text-slate-500 font-mono">Telemetry status: Restoring Spooler...</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-heist-gold led-gold"></span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-heist-gold">TRIAGING</span>
              </div>
            </div>

            <div className="border border-heist-gold/30 bg-heist-gold/5 p-2 rounded text-[10px] text-heist-gold flex items-center space-x-2 font-mono">
              <AlertTriangle className="w-4 h-4 text-heist-gold animate-bounce flex-shrink-0" />
              <span>⚠️ SPOOLER FAULT INTERCEPTED: Running on cached buffer while AI generates patch...</span>
            </div>

            <div className="opacity-80 pointer-events-none">
              {React.Children.map(this.props.children, child => {
                if (React.isValidElement(child)) {
                  return React.cloneElement(child, {
                    ...child.props,
                    ...this.state.lastKnownGoodProps
                  });
                }
                return child;
              })}
            </div>

            {this.props.tokenStats && this.props.tokenStats.limit > 0 && (
              <div className="border border-heist-border bg-black/60 p-3 rounded-lg font-mono mt-3">
                <div className="flex justify-between items-center text-[9px] text-slate-400 uppercase tracking-widest mb-1.5 font-bold border-b border-heist-border/30 pb-0.5">
                  <span>🧠 AI Token Metrics</span>
                  <span className="text-heist-gold">{this.props.tokenStats.stage}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-[10px]">
                  <div>
                    <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Context Space:</span>
                    <div className="space-y-1 mt-0.5">
                      <div className="flex justify-between text-[8.5px] text-slate-355">
                        <span>{this.props.tokenStats.usage} / {this.props.tokenStats.limit} tokens</span>
                        <span>{Math.round((this.props.tokenStats.usage / this.props.tokenStats.limit) * 100)}%</span>
                      </div>
                      <div className="w-full bg-slate-900 rounded-full h-1 border border-heist-border overflow-hidden">
                        <div 
                          className="h-full bg-heist-gold transition-all duration-300"
                          style={{ width: `${(this.props.tokenStats.usage / this.props.tokenStats.limit) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Prompt Size:</span>
                    <div className="mt-0.5">
                      <span className="text-slate-200 font-bold text-xs">
                        {this.props.tokenStats.promptSize > 0 ? `${this.props.tokenStats.promptSize} tokens` : '0 tokens'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      }

      return (
        <div className="border border-heist-gold bg-heist-dark/95 p-6 rounded-lg font-tactical text-left scanlines relative shadow-2xl">
          <div className="flex justify-between items-center mb-4 border-b border-heist-border pb-3">
            <div className="flex items-center space-x-2.5 text-heist-gold">
              <Cpu className="w-5 h-5 animate-spin" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">AI TRIAGE RUNNING</h3>
                <p className="text-[9px] text-slate-500 font-mono">Telemetry status: Autopilot Recovery</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-heist-gold led-gold"></span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-heist-gold">TRIAGING</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center py-10 text-heist-gold animate-pulse font-mono border border-dashed border-heist-gold/30 rounded bg-black/45">
            <Cpu className="w-8 h-8 animate-spin text-heist-gold mb-2.5" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-250">AI Triage Intercept Active</span>
            <span className="text-[9px] text-slate-400 mt-1">Synthesizing recovery patch on the right...</span>
          </div>

          {this.props.tokenStats && this.props.tokenStats.limit > 0 && (
            <div className="border border-heist-border bg-black/60 p-3 rounded-lg font-mono mt-3">
              <div className="flex justify-between items-center text-[9px] text-slate-400 uppercase tracking-widest mb-1.5 font-bold border-b border-heist-border/30 pb-0.5">
                <span>🧠 AI Token Metrics</span>
                <span className="text-heist-gold">{this.props.tokenStats.stage}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-[10px]">
                <div>
                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Context Space:</span>
                  <div className="space-y-1 mt-0.5">
                    <div className="flex justify-between text-[8.5px] text-slate-355">
                      <span>{this.props.tokenStats.usage} / {this.props.tokenStats.limit} tokens</span>
                      <span>{Math.round((this.props.tokenStats.usage / this.props.tokenStats.limit) * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1 border border-heist-border overflow-hidden">
                      <div 
                        className="h-full bg-heist-gold transition-all duration-300"
                        style={{ width: `${(this.props.tokenStats.usage / this.props.tokenStats.limit) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Prompt Size:</span>
                  <div className="mt-0.5">
                    <span className="text-slate-200 font-bold text-xs">
                      {this.props.tokenStats.promptSize > 0 ? `${this.props.tokenStats.promptSize} tokens` : '0 tokens'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (this.state.healed && this.state.healedProps) {
      return (
        <div className="border border-heist-green/50 bg-heist-dark/95 p-5 rounded-lg font-tactical text-left scanlines relative shadow-2xl">
          <div className="flex justify-between items-center mb-4 border-b border-heist-border pb-3">
            <div className="flex items-center space-x-2.5 text-heist-green">
              <CheckCircle className="w-5 h-5 text-heist-green" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">SELF-HEALED CONSOLE</h3>
                <p className="text-[9px] text-slate-500 font-mono">Telemetry status: Repaired via AI backup</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-heist-green led-green"></span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-heist-green">REPAIRED</span>
            </div>
          </div>

          <div className="border border-heist-green/25 p-4 rounded bg-heist-dark/50">
            <div className="flex items-center space-x-2 text-heist-green text-xs font-bold uppercase mb-3 border-b border-heist-green/20 pb-1.5">
              <CheckCircle className="w-4.5 h-4.5 text-heist-green" />
              <span>Mitigated Component Mounted (Speed: 0)</span>
            </div>
            {React.Children.map(this.props.children, child => {
              if (React.isValidElement(child)) {
                return React.cloneElement(child, {
                  ...child.props,
                  ...this.props.childProps,
                  ...this.state.healedProps,
                  isHealed: true,
                  healedByAI: true
                });
              }
              return child;
            })}
          </div>

          {this.props.tokenStats && this.props.tokenStats.limit > 0 && (
            <div className="border border-heist-border bg-black/60 p-3 rounded-lg font-mono mt-3">
              <div className="flex justify-between items-center text-[9px] text-slate-400 uppercase tracking-widest mb-1.5 font-bold border-b border-heist-border/30 pb-0.5">
                <span>🧠 AI Token Metrics</span>
                <span className="text-heist-green">{this.props.tokenStats.stage}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-[10px]">
                <div>
                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Context Space:</span>
                  <div className="space-y-1 mt-0.5">
                    <div className="flex justify-between text-[8.5px] text-slate-355">
                      <span>{this.props.tokenStats.usage} / {this.props.tokenStats.limit} tokens</span>
                      <span>{Math.round((this.props.tokenStats.usage / this.props.tokenStats.limit) * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1 border border-heist-border overflow-hidden">
                      <div 
                        className="h-full bg-heist-green transition-all duration-300"
                        style={{ width: `${(this.props.tokenStats.usage / this.props.tokenStats.limit) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Prompt Size:</span>
                  <div className="mt-0.5">
                    <span className="text-slate-200 font-bold text-xs">
                      {this.props.tokenStats.promptSize > 0 ? `${this.props.tokenStats.promptSize} tokens` : '0 tokens'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center mt-3 pt-3 border-t border-heist-border">
            <span className="text-[9px] text-slate-500 font-mono tracking-widest">CONTROL CENTER // AUTOPILOT HEALED</span>
            <button
              onClick={this.resetError}
              className="px-3 py-1.5 bg-heist-gold/15 hover:bg-heist-gold/35 border border-heist-gold text-[10px] text-heist-gold font-bold uppercase rounded flex items-center space-x-1.5 transition duration-150 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Force Reset</span>
            </button>
          </div>
        </div>
      );
    }

    return null;
  }
}

export default ResilientErrorBoundary;
