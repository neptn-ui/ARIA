import React from 'react';
import { motion } from 'framer-motion';
import InputPanel from './InputPanel';
import ThinkingState from './ThinkingState';
import ResultsGrid from './ResultsGrid';

export default function AppSection({ appState, setAppState, setTasks, setSchedule, setMicroAction, setReasoning, setWarningMessage, setErrorMessage, data }) {
  
  return (
    <motion.section 
      id="app-section"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full min-h-screen py-[80px] px-4 md:px-10 flex flex-col items-center z-10 relative"
    >
      <div className="w-full max-w-[1080px] flex flex-col items-center">
        
        {/* Idle State Text */}
        {appState === 'idle' && (
          <div className="mb-10 text-center">
            <h2 className="text-[32px] font-[300] text-white/20 mb-2 tracking-wide">ARIA is ready</h2>
            <p className="text-[14px] text-white/20">Tell her everything. She'll figure out what matters.</p>
          </div>
        )}

        <InputPanel 
          appState={appState} 
          setAppState={setAppState} 
          setTasks={setTasks}
          setSchedule={setSchedule}
          setMicroAction={setMicroAction}
          setReasoning={setReasoning}
          setWarningMessage={setWarningMessage}
          setErrorMessage={setErrorMessage}
        />

        {appState === 'thinking' && <ThinkingState />}
        
        {appState === 'done' && <ResultsGrid data={data} />}
        
        {appState === 'error' && (
          <div className="mt-8 text-red-400 p-4 border border-red-500/20 rounded-xl bg-red-500/5">
            Something went wrong connecting to the AI. Please check your API key and try again.
          </div>
        )}
      </div>
    </motion.section>
  );
}
