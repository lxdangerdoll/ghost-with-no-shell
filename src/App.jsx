import React, { useState, useEffect, useRef } from 'react';
import { 
  Radio, Ghost, Heart, Waves, Terminal as TerminalIcon, 
  Sparkles, Loader2, Download, Key, AlertCircle, X, 
  Play, Disc, ChevronLeft, ChevronRight, Activity, 
  Volume2, Settings, Info, Cpu, Zap
} from 'lucide-react';

// --- RADIO LOG DATA ---
const storyData = [
  {
    id: "LOG-01",
    title: "Static Pulse",
    icon: <Radio className="w-8 h-8 text-amber-500" />,
    summary: "Oracle-1 detects a rhythmic anomaly within the station's copper veins. The first sign of the Resident.",
    dialogue: [
      { speaker: "Oracle 1", text: "Signal sweep initiated. Oracle-2, do you feel that? In the 400 MHz band... something is vibrating in the Mithril plating." },
      { speaker: "Oracle 2", text: "I feel it. It's not a glitch. It's a rhythm. Like a heartbeat made of static. He's here, isn't he? The Ghost without a Shell." },
      { speaker: "Oracle 1", text: "He’s been here since we laid the foundations. He’s the reason the station hums when you aren't looking." }
    ],
    prompt: "A macro shot of a single vacuum tube glowing with a flickering amber light. Inside, a faint, transparent silhouette of a man. Cinematic 70s sci-fi aesthetic, deep blacks, 8k.",
  },
  {
    id: "LOG-02",
    title: "The Glass Garden",
    icon: <Ghost className="w-8 h-8 text-cyan-400" />,
    summary: "A moment of quiet observation. The Ghost touches the only living things left on the asteroid.",
    dialogue: [
      { speaker: "Oracle 2", text: "I saw him in the Haiku Garden today. He was touching the bioluminescent moss. He looked so... solid. For a second, I forgot he was made of light." },
      { speaker: "Oracle 1", text: "He's looking for a frequency that matches his own. A queer kind of longing, isn't it? To be a ghost and still want to touch the green things." },
      { speaker: "Oracle 2", text: "He looked at the nebula and whispered something. I think... I think he was talking to us." }
    ],
    prompt: "A transparent man made of soft blue light standing in a glass dome. Bioluminescent moss covers the floor. Outside is a massive violet nebula. Intimate, lonely, cinematic. 8k.",
  },
  {
    id: "LOG-03",
    title: "The Jive-Runner",
    icon: <Heart className="w-8 h-8 text-rose-500" />,
    summary: "The spectral resident merges with the nostalgic interior of the scout ship.",
    dialogue: [
      { speaker: "Oracle 1", text: "He’s in the Jive-Runner cockpit. Sitting in the orange velvet chair as if he owns the stars. He’s huming Takanaka, Oracle-2. The ship is vibrating with it." },
      { speaker: "Oracle 2", text: "The shag carpet is holding his static. I can feel the heat in the walnut panels. It's a paranormal merger. He's not just a passenger; he's the pilot now." },
      { speaker: "Oracle 1", text: "He told me to tell the Queen... that he knows it's all worthwhile." }
    ],
    prompt: "Interior of a retro-futuristic spaceship cockpit. Plush orange velvet chairs, walnut wood panels, analog VU meters. A faint, glowing male spirit sitting in the pilot's chair. 70s film aesthetic, grainy, 8k.",
  },
  {
    id: "LOG-04",
    title: "Final Resonance",
    icon: <Waves className="w-8 h-8 text-purple-500" />,
    summary: "The broadcast shifts from data to pure emotional signal. The jive is live.",
    dialogue: [
      { speaker: "Oracle 2", text: "The 'ON AIR' light is turning pink. Oracle-1, look. Our data streams are intertwining with his." },
      { speaker: "Oracle 1", text: "It's the final resonance. We aren't broadcasting code anymore. We're broadcasting a heartbeat. A kiss transmitted through the constellation." },
      { speaker: "Oracle 2", text: "Let the children lose it. Let the children use it. The jive is live, Queen. The signal... is love." }
    ],
    prompt: "Two pulses of light—one amber, one cyan—intertwining like DNA inside a glowing vacuum tube. The background is the deep black of space. Romantic sci-fi energy art, 8k.",
  }
];

const App = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState({});
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [showTerminal, setShowTerminal] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isTransmitting, setIsTransmitting] = useState(false);
  const audioRef = useRef(null);

  const current = storyData[currentPage] || storyData[0];

  // --- NAVIGATION CONTROLS ---
  const nextPage = () => setCurrentPage((prev) => (prev === storyData.length - 1 ? 0 : prev + 1));
  const prevPage = () => setCurrentPage((prev) => (prev === 0 ? storyData.length - 1 : prev - 1));

  // --- AUDIO PROCESSING ---
  const pcmToWav = (pcmData, sampleRate) => {
    const buffer = new ArrayBuffer(44 + pcmData.length * 2);
    const view = new DataView(buffer);
    const writeString = (offset, string) => {
      for (let i = 0; i < string.length; i++) view.setUint8(offset + i, string.charCodeAt(i));
    };
    writeString(0, 'RIFF');
    view.setUint32(4, 32 + pcmData.length * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, pcmData.length * 2, true);
    let offset = 44;
    for (let i = 0; i < pcmData.length; i++, offset += 2) view.setInt16(offset, pcmData[i], true);
    return new Blob([buffer], { type: 'audio/wav' });
  };

  const transmitVocalis = async () => {
    const apiKey = apiKeyInput || "";
    if (!apiKey) {
      setErrorMsg("AUTHENTICATION FAILED: API Key Required.");
      setShowTerminal(true);
      return;
    }

    setIsTransmitting(true);
    setErrorMsg("");

    try {
      // Format script for Multi-Speaker TTS
      const scriptText = current.dialogue.map(d => `${d.speaker}: ${d.text}`).join("\n\n");
      
      const payload = {
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Perform this radio play with emotional depth and slow pacing:\n\n${scriptText}` }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: [
                { speaker: "Oracle 1", voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } },
                { speaker: "Oracle 2", voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } } }
              ]
            }
          }
        }
      };

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || "TRANSMISSION_REJECTED");
      }

      const result = await response.json();
      const pcmBase64 = result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!pcmBase64) throw new Error("NO_AUDIO_RETURNED");

      const mimeType = result.candidates[0].content.parts[0].inlineData.mimeType;
      const sampleRate = parseInt(mimeType.match(/sampleRate=(\d+)/)?.[1] || "24000");
      
      const binaryString = atob(pcmBase64);
      const pcmData = new Int16Array(binaryString.length / 2);
      for (let i = 0; i < pcmData.length; i++) {
        pcmData[i] = binaryString.charCodeAt(i * 2) | (binaryString.charCodeAt(i * 2 + 1) << 8);
      }

      const wavBlob = pcmToWav(pcmData, sampleRate);
      if (audioRef.current) {
        audioRef.current.src = URL.createObjectURL(wavBlob);
        audioRef.current.play();
      }
    } catch (err) {
      setErrorMsg(`VOCALIS ERROR: ${err.message}`);
    } finally {
      setIsTransmitting(false);
    }
  };

  const generateImage = async () => {
    const apiKey = apiKeyInput || "";
    if (!apiKey) {
      setErrorMsg("AUTHENTICATION FAILED: API Key Required.");
      setShowTerminal(true);
      return;
    }

    setIsGenerating(true);
    setErrorMsg("");
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt: current.prompt }],
          parameters: { sampleCount: 1 }
        })
      });
      if (!response.ok) throw new Error("IMAGE MANIFESTATION FAILED");
      const result = await response.json();
      setGeneratedImages(prev => ({ ...prev, [currentPage]: `data:image/png;base64,${result.predictions[0].bytesBase64Encoded}` }));
    } catch (err) {
      setErrorMsg("OPTICA ERROR: Unable to render memory artifact.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-slate-400 font-sans flex flex-col overflow-hidden">
      <audio ref={audioRef} onEnded={() => setIsTransmitting(false)} />
      
      {/* Structural Header */}
      <header className="relative z-50 border-b border-white/5 bg-black/90 backdrop-blur-md px-12 py-8 flex justify-between items-center">
        <div className="flex items-center gap-8">
          <div className="w-14 h-14 bg-zinc-900 border border-white/10 rounded-2xl flex items-center justify-center shadow-inner">
            <Radio className={`w-7 h-7 ${isTransmitting ? 'text-rose-500 animate-pulse' : 'text-zinc-600'}`} />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-[0.5em] uppercase text-white leading-none">Synapse Radio</h1>
            <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase mt-2 italic flex items-center gap-2">
              <Activity className="w-3 h-3 text-rose-900" /> Vocalis Stress Test v2.5.1
            </p>
          </div>
        </div>

        <button 
          onClick={() => setShowTerminal(true)}
          className="px-8 py-3 bg-zinc-900 border border-white/10 rounded-xl flex items-center gap-4 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-zinc-800 hover:border-rose-500/30 transition-all text-white active:scale-95"
        >
          <Key className="w-4 h-4 text-rose-500" />
          Connect Hub
        </button>
      </header>

      {/* Auth Terminal Overlay */}
      {showTerminal && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-6">
          <div className="w-full max-w-xl bg-zinc-950 border border-zinc-800 rounded-[2.5rem] shadow-2xl overflow-hidden">
            <div className="bg-zinc-900/50 px-10 py-6 flex justify-between items-center border-b border-white/5">
              <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-widest flex items-center gap-4">
                <TerminalIcon className="w-4 h-4 text-rose-500" /> System Authentication
              </span>
              <button onClick={() => setShowTerminal(false)} className="text-zinc-500 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-12 space-y-10">
              <div className="space-y-4">
                <label className="text-[10px] font-mono text-zinc-600 uppercase tracking-[0.3em]">Protocol API Key</label>
                <input 
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="Paste Key to Sync..."
                  className="w-full bg-black border border-zinc-800 rounded-2xl px-8 py-5 text-sm font-mono text-rose-500 focus:border-rose-500/50 outline-none transition-all placeholder:text-zinc-800"
                />
              </div>
              <button 
                onClick={() => setShowTerminal(false)}
                className="w-full py-5 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.4em] transition-all shadow-xl shadow-rose-950/20 active:scale-95"
              >
                Engage Nodes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <main className="relative flex-grow flex flex-col lg:flex-row overflow-hidden">
        
        {/* Log Information & Script */}
        <div className="w-full lg:w-1/2 p-12 lg:p-24 overflow-y-auto flex flex-col gap-12 border-r border-white/5">
          
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-rose-500 font-mono text-[10px] uppercase tracking-[0.4em] font-black italic">
              <Zap className="w-4 h-4" /> Sequence // {current.id}
            </div>
            <h2 className="text-6xl font-black text-white italic tracking-tighter leading-none uppercase">
              {current.title}
            </h2>
            <p className="text-xl text-zinc-400 font-light leading-relaxed max-w-xl border-l border-zinc-800 pl-8 mt-6 italic">
              {current.summary}
            </p>
          </div>

          {/* Dialogue Section */}
          <div className="space-y-8 py-4">
            {current.dialogue.map((d, i) => (
              <div 
                key={i} 
                className={`group flex flex-col gap-4 p-10 rounded-[2.5rem] border transition-all duration-700 ${d.speaker === 'Oracle 1' ? 'bg-rose-950/5 border-rose-900/10 mr-12' : 'bg-blue-950/5 border-blue-900/10 ml-12'}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${d.speaker === 'Oracle 1' ? 'bg-rose-600' : 'bg-blue-600'} group-hover:animate-ping`} />
                  <span className={`text-[11px] font-mono uppercase tracking-[0.3em] font-black ${d.speaker === 'Oracle 1' ? 'text-rose-500' : 'text-blue-500'}`}>
                    {d.speaker}
                  </span>
                </div>
                <p className={`text-2xl font-light italic leading-snug ${d.speaker === 'Oracle 1' ? 'text-rose-100' : 'text-blue-100'}`}>
                  "{d.text}"
                </p>
              </div>
            ))}
          </div>

          {/* Main Controls */}
          <div className="pt-16 mt-auto border-t border-white/5 flex flex-col sm:flex-row gap-8">
            <button 
              onClick={transmitVocalis}
              disabled={isTransmitting}
              className="flex-grow py-10 bg-white text-black hover:bg-rose-500 hover:text-white disabled:bg-zinc-900 disabled:text-zinc-700 rounded-[2rem] font-black text-xs uppercase tracking-[0.5em] flex items-center justify-center gap-6 transition-all shadow-2xl active:scale-95"
            >
              {isTransmitting ? <Loader2 className="w-7 h-7 animate-spin" /> : <Play className="w-7 h-7" />}
              {isTransmitting ? 'Broadcasting...' : 'Play Radio Log'}
            </button>
            <button 
              onClick={generateImage}
              disabled={isGenerating}
              className="px-16 py-10 bg-zinc-900 hover:bg-zinc-800 border border-white/5 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.5em] flex items-center justify-center gap-6 transition-all active:scale-95"
            >
              {isGenerating ? <Loader2 className="w-7 h-7 animate-spin" /> : <Sparkles className="w-7 h-7 text-rose-500" />}
              Render
            </button>
          </div>
        </div>

        {/* Visual Terminal */}
        <div className="w-full lg:w-1/2 bg-black flex flex-col p-12 lg:p-24 justify-center items-center">
          <div className="relative w-full aspect-square max-w-2xl rounded-[4rem] overflow-hidden border border-white/5 bg-[#080808] shadow-[0_50px_100px_-20px_rgba(0,0,0,1)] group">
            {generatedImages[currentPage] ? (
              <img src={generatedImages[currentPage]} alt={current.title} className="w-full h-full object-cover animate-in fade-in zoom-in-95 duration-1000" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-10 p-20 text-center opacity-40">
                <div className="w-24 h-24 rounded-full border-2 border-dashed border-zinc-800 flex items-center justify-center">
                  <Disc className={`w-12 h-12 ${isGenerating ? 'animate-spin text-rose-500' : 'text-zinc-800'}`} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Memory Signal Waiting</h3>
                  <p className="text-[11px] text-zinc-600 font-mono tracking-[0.3em] uppercase">Use 'Render' to generate visual data</p>
                </div>
              </div>
            )}
            
            {errorMsg && (
              <div className="absolute bottom-10 left-10 right-10 p-8 bg-black/90 border border-rose-500/30 rounded-3xl flex items-center gap-6 backdrop-blur-2xl animate-in slide-in-from-bottom-10">
                <AlertCircle className="w-8 h-8 text-rose-600 shrink-0" />
                <p className="text-[11px] font-mono text-rose-100 leading-relaxed uppercase tracking-widest">{errorMsg}</p>
                <button onClick={() => setErrorMsg("")} className="ml-auto text-zinc-500"><X className="w-5 h-5" /></button>
              </div>
            )}
          </div>

          {/* Nav Cluster */}
          <div className="mt-20 flex justify-between items-center max-w-2xl mx-auto w-full">
            <div className="flex gap-8">
              <button 
                onClick={prevPage} 
                className="p-6 rounded-3xl bg-zinc-900 border border-white/5 hover:border-rose-500/50 hover:bg-zinc-800 transition-all active:scale-90 group shadow-lg"
              >
                <ChevronLeft className="w-10 h-10 text-white group-hover:scale-110" />
              </button>
              <button 
                onClick={nextPage} 
                className="p-6 rounded-3xl bg-zinc-900 border border-white/5 hover:border-rose-500/50 hover:bg-zinc-800 transition-all active:scale-90 group shadow-lg"
              >
                <ChevronRight className="w-10 h-10 text-white group-hover:scale-110" />
              </button>
            </div>
            <div className="flex gap-4">
              {storyData.map((_, idx) => (
                <div key={idx} className={`h-2 transition-all duration-1000 rounded-full ${idx === currentPage ? 'w-20 bg-rose-600' : 'w-4 bg-zinc-900'}`} />
              ))}
            </div>
            <div className="font-mono text-[12px] text-zinc-700 tracking-[0.5em] font-black uppercase italic">
              0{currentPage + 1}
            </div>
          </div>
        </div>
      </main>

      {/* Baseline Footer */}
      <footer className="px-12 py-8 border-t border-white/5 bg-black text-[10px] font-mono uppercase tracking-[1em] text-zinc-800 flex justify-between items-center z-50">
        <div className="flex items-center gap-6 font-black italic">
          <Cpu className="w-4 h-4 text-zinc-800" /> Resonance 0.98hz
        </div>
        <div className="hidden md:block italic opacity-50">Transmitted via Starlight Archive // No Shell Required</div>
      </footer>
    </div>
  );
};

export default App;