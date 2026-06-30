import React, { useState } from 'react';
import { motion } from 'framer-motion';
import TiltCard from './ReactBits/TiltCard';
import CountUp from './ReactBits/CountUp';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

export default function ResultsGrid({ data }) {
  const { tasks = [], schedule = [], microAction, reasoning, warningMessage } = data;
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = schedule.map(s => `${s.time} - ${s.taskTitle}: ${s.action}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getUrgencyColor = (urgency) => {
    switch(urgency) {
      case 'CRITICAL': return 'bg-red-500/10 text-red-500';
      case 'HIGH': return 'bg-amber-500/10 text-amber-500';
      case 'MEDIUM': return 'bg-indigo/10 text-indigo';
      default: return 'bg-white/5 text-white/30';
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="w-full flex flex-col gap-6"
    >
      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Card 1 - Reasoning (Full Width) */}
        <motion.div variants={cardVariants} className="md:col-span-2">
          <TiltCard className="w-full h-full bg-white/[0.03] backdrop-blur-[24px] border border-white/[0.08] rounded-[20px] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] glow-border-top accent-line-indigo relative">
            <div className="text-[10px] tracking-[0.2em] uppercase text-white/20 mb-4">— ARIA'S ANALYSIS</div>
            <p className="text-[14px] text-white/55 italic leading-[1.8]">
              {reasoning || "Analyzing all inputs to determine the optimal schedule."}
            </p>
          </TiltCard>
        </motion.div>

        {/* Card 2 - Risk Alert */}
        <motion.div variants={cardVariants} className="md:col-span-1 h-full">
          <TiltCard className="w-full h-full bg-white/[0.03] backdrop-blur-[24px] border border-white/[0.08] rounded-[20px] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] glow-border-top accent-line-amber relative flex flex-col">
            <div className="text-[10px] tracking-[0.2em] uppercase text-amber-500/50 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              — RISK ALERT
            </div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 1 }}
              className="text-amber-500/90 text-[15px] leading-[1.6]"
            >
              {warningMessage || "No immediate risks detected in the current schedule."}
            </motion.p>
          </TiltCard>
        </motion.div>

        {/* Card 3 - Priority Queue */}
        <motion.div variants={cardVariants} className="md:col-span-1 h-full">
          <TiltCard className="w-full h-full bg-white/[0.03] backdrop-blur-[24px] border border-white/[0.08] rounded-[20px] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] relative">
            <div className="text-[10px] tracking-[0.2em] uppercase text-indigo/50 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo"></span>
              — PRIORITY QUEUE
            </div>
            <div className="flex flex-col gap-2 max-h-[250px] overflow-y-auto pr-2">
              {tasks.map((task, i) => (
                <div key={i} className="group relative flex items-center gap-3 p-2 rounded-[8px] transition-colors hover:bg-white/[0.02] overflow-hidden">
                  {/* Hover Accent */}
                  <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-indigo transform -translate-y-full group-hover:translate-y-0 transition-transform duration-200" />
                  
                  <div className={`text-[10px] px-2 py-0.5 rounded ${getUrgencyColor(task.urgency)} font-medium shrink-0`}>
                    {task.urgency}
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="text-[13px] text-white truncate">{task.title}</div>
                    <div className="text-[11px] text-white/30 truncate">Due: {task.deadline}</div>
                  </div>
                  <div className="text-[12px] font-mono text-white/40 shrink-0">
                    <CountUp end={task.estimatedHours} duration={1.5} />h
                  </div>
                </div>
              ))}
            </div>
          </TiltCard>
        </motion.div>

        {/* Card 4 - Today's Schedule (Full Width on Mobile, Left on Desktop) */}
        <motion.div variants={cardVariants} className="md:col-span-1 h-full">
          <TiltCard className="w-full h-full bg-white/[0.03] backdrop-blur-[24px] border border-white/[0.08] rounded-[20px] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] relative">
            <div className="text-[10px] tracking-[0.2em] uppercase text-white/20 mb-4">— TODAY'S SCHEDULE</div>
            <div className="flex flex-col">
              {schedule.map((slot, i) => (
                <div key={i} className="flex gap-4 py-3 border-b border-white/[0.04] last:border-0 group">
                  <div className="text-[11px] font-mono text-indigo shrink-0 pt-0.5 w-[60px]">
                    {slot.time}
                  </div>
                  <div className="flex flex-col">
                    <div className="text-[13px] text-white">{slot.taskTitle}</div>
                    <div className="text-[11px] text-white/40 mt-1">{slot.action}</div>
                  </div>
                </div>
              ))}
            </div>
          </TiltCard>
        </motion.div>

        {/* Card 5 - Do This Now */}
        <motion.div variants={cardVariants} className="md:col-span-1 h-full">
          <TiltCard className="w-full h-full bg-white/[0.03] backdrop-blur-[24px] border border-white/[0.08] rounded-[20px] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] glow-border-top accent-line-emerald relative flex flex-col justify-center">
            <div className="flex items-start gap-4">
              <div className="w-[44px] h-[44px] shrink-0 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex items-center justify-center text-[20px] text-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                ⚡
              </div>
              <div className="flex flex-col">
                <div className="text-[15px] font-[500] text-emerald-500 mb-1">
                  {microAction?.microAction || "Take a deep breath and start."}
                </div>
                <div className="text-[13px] text-white/40 mb-2">
                  {microAction?.whyThisNow || "It's the most impactful thing you can do right now."}
                </div>
                <div className="text-[11px] font-mono text-white/20">
                  EST: <CountUp end={microAction?.estimatedMinutes || 5} />m
                </div>
              </div>
            </div>
          </TiltCard>
        </motion.div>

      </div>

      <motion.button 
        variants={cardVariants}
        onClick={handleCopy}
        className="w-full mt-2 border border-white/20 rounded-full py-4 text-[14px] tracking-[0.1em] uppercase text-white hover:bg-white/5 transition-colors interactive"
      >
        {copied ? 'Copied ✓' : 'Copy schedule for Google Calendar'}
      </motion.button>
    </motion.div>
  );
}
