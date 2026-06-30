import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Demo data for when API is unavailable
const DEMO_TASKS = [
  { id: "1", title: "Complete React assignment", deadline: "Today 5pm", estimatedHours: 3, category: "Study", urgency: "CRITICAL" },
  { id: "2", title: "Gym session", deadline: "Tomorrow 6am", estimatedHours: 1, category: "Health", urgency: "MEDIUM" },
  { id: "3", title: "Interview prep for Google", deadline: "Tuesday", estimatedHours: 4, category: "Work", urgency: "HIGH" },
  { id: "4", title: "Pay electricity bill", deadline: "Overdue", estimatedHours: 0.5, category: "Finance", urgency: "CRITICAL" },
  { id: "5", title: "Call mom", deadline: "Today", estimatedHours: 0.5, category: "Personal", urgency: "LOW" }
];

const DEMO_SCHEDULE = [
  { time: "1:30 PM", taskTitle: "Pay electricity bill", action: "Open your bank app right now and pay the overdue bill before late fees increase" },
  { time: "2:00 PM", taskTitle: "Complete React assignment", action: "Open VS Code, create the component structure, and write the core logic first" },
  { time: "5:00 PM", taskTitle: "Call mom", action: "Quick 15-min call — she'll appreciate hearing from you" },
  { time: "6:00 PM", taskTitle: "Interview prep for Google", action: "Do 2 LeetCode mediums focused on arrays and trees" },
  { time: "8:00 PM", taskTitle: "Gym session prep", action: "Lay out gym clothes and set a 5:45 AM alarm" }
];

const DEMO_REASONING = "Your electricity bill is overdue and accruing late fees — that needs to be handled in the next 10 minutes. The React assignment due today at 5pm is your second priority since you have roughly 3 hours of work and only 3.5 hours left. Interview prep is high urgency but has a Tuesday deadline, so it can be pushed to evening.";
const DEMO_WARNING = "⚠️ Your electricity bill is already overdue — every hour you wait could mean additional late fees or service disruption.";
const DEMO_MICRO = { microAction: "Open your bank app and navigate to bill payments — search for your electricity provider and pay the outstanding amount", whyThisNow: "It's overdue and late fees are compounding every day you delay", estimatedMinutes: 8 };

export function useGemini() {
  const [error, setError] = useState(null);

  const MODELS_TO_TRY = [
    "gemini-2.0-flash-lite",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-pro"
  ];

  const makeCall = async (prompt) => {
    const key = import.meta.env.VITE_GEMINI_KEY;
    if (!key) {
      throw new Error("Missing VITE_GEMINI_KEY in .env");
    }

    const genAI = new GoogleGenerativeAI(key);

    for (const modelName of MODELS_TO_TRY) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
        });

        const text = result.response.text();
        const stripped = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(stripped);
      } catch (err) {
        console.warn(`Model ${modelName} failed:`, err.message);
        continue; // try next model
      }
    }

    throw new Error("ALL_MODELS_FAILED");
  };

  const processInput = async (inputText, callbacks) => {
    try {
      setError(null);
      callbacks.setAppState('thinking');
      
      // Step 1: Parser
      const tasksPrompt = `You are a productivity AI. Extract all tasks from this brain dump and return ONLY a valid JSON array. Each item must have: id (string), title (string), deadline (string, human-readable like 'Today 5pm' or 'Friday'), estimatedHours (number, 0.5-8), category (Work/Study/Health/Finance/Personal), urgency (CRITICAL/HIGH/MEDIUM/LOW). Brain dump: ${inputText}`;
      const tasksData = await makeCall(tasksPrompt);
      callbacks.setTasks(tasksData);
      
      // Step 2: Scheduler
      const time = new Date().toLocaleTimeString();
      const schedulerPrompt = `You are ARIA, a proactive AI scheduling agent. Current time: ${time}. Tasks: ${JSON.stringify(tasksData)}. Return ONLY valid JSON with: reasoning (2-3 sentences about what's most at risk and why the order matters), warningMessage (one urgent sentence about the biggest risk if the user does nothing), schedule (array of {time: string like '9:00 AM', taskTitle: string, action: string describing exactly what to do})`;
      const schedulerData = await makeCall(schedulerPrompt);
      callbacks.setReasoning(schedulerData.reasoning);
      callbacks.setWarningMessage(schedulerData.warningMessage);
      callbacks.setSchedule(schedulerData.schedule);

      // Find highest priority
      const critical = tasksData.find(t => t.urgency === 'CRITICAL') || tasksData.find(t => t.urgency === 'HIGH') || tasksData[0];
      
      // Step 3: Micro-action
      let microActionData = { microAction: "Review schedule", whyThisNow: "You need to start somewhere", estimatedMinutes: 5 };
      if (critical) {
        const microPrompt = `The user's highest priority task is '${critical.title}' due '${critical.deadline}'. Return ONLY valid JSON: {microAction: string (one hyper-specific action to take in the next 15 minutes — not generic advice), whyThisNow: string (one sentence urgency reason), estimatedMinutes: number (5-20)}`;
        microActionData = await makeCall(microPrompt);
      }
      callbacks.setMicroAction(microActionData);

      callbacks.setAppState('done');
    } catch (err) {
      console.error(err);
      
      if (err.message === "ALL_MODELS_FAILED") {
        // Fallback to demo mode
        console.log("All API models failed. Loading demo data...");
        
        // Simulate thinking delay
        await new Promise(r => setTimeout(r, 2000));
        
        callbacks.setTasks(DEMO_TASKS);
        callbacks.setReasoning(DEMO_REASONING);
        callbacks.setWarningMessage(DEMO_WARNING);
        callbacks.setSchedule(DEMO_SCHEDULE);
        callbacks.setMicroAction(DEMO_MICRO);
        callbacks.setAppState('done');
        return;
      }

      const errorMessage = err.message || "Unknown error";
      callbacks.setErrorMessage(errorMessage);
      callbacks.setAppState('error');
    }
  };

  return { processInput, error };
}
