import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGemini } from '../hooks/useGemini';
import Magnet from './ReactBits/Magnet';

export default function InputPanel({ appState, setAppState, setTasks, setSchedule, setMicroAction, setReasoning, setWarningMessage, setErrorMessage }) {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const { processInput } = useGemini();
  const recognitionRef = useRef(null);

  const handleMicClick = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Voice not supported, try Chrome.");
      return;
    }
    
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;

    recognitionRef.current.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        setText(prev => prev + ' ' + finalTranscript);
      }
    };

    recognitionRef.current.onerror = () => setIsRecording(false);
    recognitionRef.current.onend = () => setIsRecording(false);
    
    recognitionRef.current.start();
    setIsRecording(true);
  };

  const handleSubmit = () => {
    if (!text.trim() || appState === 'thinking') return;
    processInput(text, { setAppState, setTasks, setSchedule, setMicroAction, setReasoning, setWarningMessage, setErrorMessage });
  };

  const handleRippleClick = (e) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ripple = document.createElement('span');
    ripple.className = 'absolute bg-white/20 rounded-full pointer-events-none z-0';
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.style.width = ripple.style.height = '150px';
    ripple.style.transform = 'translate(-50%, -50%) scale(0)';
    ripple.style.animation = 'ripple 600ms cubic-bezier(0.4, 0, 0.2, 1)';
    
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
    
    handleSubmit();
  };

  const examples = [
    "Assignment due Friday, gym tomorrow, interview prep for Tuesday, pay electricity bill overdue, call mom",
    "Team presentation Monday 9am, dentist Wednesday 3pm, finish quarterly report EOD today, birthday dinner Saturday",
    "Hackathon submission tonight 11pm, code review 3pm today, laundry, bank call about credit card limit"
  ];

  return (
    <div className="w-full relative group">
      {/* Outer ambient glow behind panel */}
      <div className="absolute -inset-4 bg-gradient-to-br from-indigo/20 via-cyan-500/10 to-amber-500/10 rounded-[32px] blur-[30px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

      {/* Main Glass Panel */}
      <div className="relative w-full bg-[#030303]/40 backdrop-blur-[40px] border border-white/[0.08] rounded-[24px] p-8 mb-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_20px_40px_rgba(0,0,0,0.5)] transition-all duration-500 hover:border-white/[0.15]">
        
        {/* Decorative corner accents */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-white/20 rounded-tl-[24px] pointer-events-none" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-white/20 rounded-tr-[24px] pointer-events-none" />
        
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo animate-pulse" />
          <div className="text-[10px] tracking-[0.3em] uppercase text-white/40 font-medium">Data Intake Stream</div>
        </div>
        
        {/* Input Area */}
        <div className="relative mb-6 group/input">
          <textarea 
            className="w-full bg-white/[0.02] border border-white/[0.05] rounded-[16px] p-6 pb-12 text-white font-sans text-[16px] font-[300] leading-[1.8] resize-none outline-none transition-all duration-300 focus:bg-white/[0.04] focus:border-indigo/40 focus:shadow-[0_0_30px_rgba(99,102,241,0.1)] custom-scrollbar"
            rows={5}
            placeholder="Dump everything here. Don't worry about formatting or grammar. Just get it out of your head..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />
          
          {/* Animated Gradient Border effect on focus */}
          <div className={`absolute inset-0 rounded-[16px] pointer-events-none p-[1px] transition-opacity duration-300 ${isFocused ? 'opacity-100' : 'opacity-0'}`}
               style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.5), rgba(6,182,212,0.5), transparent, transparent)', mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', maskComposite: 'exclude', WebkitMaskComposite: 'xor' }}
          />

          {/* Character count */}
          <div className="absolute bottom-4 right-4 text-[10px] text-white/20 font-mono">
            {text.length} bytes
          </div>
        </div>

        {/* Examples */}
        <div className="flex flex-wrap gap-2 mb-8">
          {examples.map((ex, i) => (
            <button 
              key={i}
              onClick={() => setText(ex)}
              className="group/chip relative overflow-hidden text-[11px] font-medium tracking-wide bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] rounded-full px-5 py-2.5 text-white/40 hover:text-white/80 transition-all duration-300"
            >
              <span className="relative z-10 flex items-center gap-2">
                <span className="text-indigo opacity-50 group-hover/chip:opacity-100">0{i + 1}</span>
                Quick Load
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo/20 to-transparent opacity-0 group-hover/chip:opacity-100 transition-opacity duration-300" />
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <Magnet>
            <button 
              onClick={handleMicClick}
              className={`w-[60px] h-[60px] flex items-center justify-center rounded-full transition-all duration-300 relative group/mic ${
                isRecording 
                  ? 'bg-red-500/20 border border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.3)]' 
                  : 'bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.08] hover:border-white/20'
              }`}
            >
              {isRecording && (
                <motion.div 
                  animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "easeOut" }}
                  className="absolute inset-0 rounded-full border border-red-500/50"
                />
              )}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={`transition-colors ${isRecording ? 'text-red-400' : 'text-white/60 group-hover/mic:text-white'}`}>
                <path d="M12 2C9.79086 2 8 3.79086 8 6V11C8 13.2091 9.79086 15 12 15C14.2091 15 16 13.2091 16 11V6C16 3.79086 14.2091 2 12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M19 10V11C19 14.866 15.866 18 12 18M5 10V11C5 14.866 8.13401 18 12 18M12 18V22M8 22H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </Magnet>

          <button 
            onClick={handleRippleClick}
            disabled={!text.trim() || appState === 'thinking'}
            className="flex-grow relative rounded-full h-[60px] overflow-hidden interactive group/btn disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(6,182,212,0.1))',
              border: '1px solid rgba(99,102,241,0.4)',
              boxShadow: '0 10px 30px rgba(99,102,241,0.1), inset 0 1px 0 rgba(255,255,255,0.2)',
            }}
          >
            {/* Hover shine sweep */}
            <div className="absolute inset-0 overflow-hidden">
              <div 
                className="absolute inset-0 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500"
                style={{
                  background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.08) 55%, transparent 60%)',
                  animation: 'shineSweep 2.5s infinite',
                }}
              />
            </div>

            <span className="relative z-10 flex items-center justify-center gap-3 font-sans text-[14px] font-[500] tracking-[0.1em] uppercase text-white/90 group-hover/btn:text-white transition-colors">
              {appState === 'thinking' ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-indigo animate-pulse" />
                  Processing Core Data
                </>
              ) : (
                <>
                  Analyze Chaos
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="group-hover/btn:translate-x-1 transition-transform">
                    <path d="M3 8h10m0 0L9 4m4 4L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </>
              )}
            </span>
          </button>
        </div>

        <style jsx>{`
          @keyframes ripple {
            0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
            100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
          }
          /* Custom scrollbar for textarea */
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(255,255,255,0.1);
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(255,255,255,0.2);
          }
        `}</style>
      </div>
    </div>
  );
}
