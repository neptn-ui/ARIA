import React, { useState } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import AppSection from './components/AppSection';
import CustomCursor from './components/CustomCursor';
import LoadingScreen from './components/LoadingScreen';
import LiquidEther from './components/ReactBits/LiquidEther';
import GridOverlay from './components/GridOverlay';

function App() {
  const [appState, setAppState] = useState('idle'); // idle, thinking, done, error
  const [tasks, setTasks] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [microAction, setMicroAction] = useState(null);
  const [reasoning, setReasoning] = useState(null);
  const [warningMessage, setWarningMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [loadingComplete, setLoadingComplete] = useState(false);

  return (
    <div 
      className="min-h-screen font-sans text-white relative selection:bg-indigo-500/30 bg-[#080808]"
      style={{ cursor: 'none' }}
    >
      <LoadingScreen onComplete={() => setLoadingComplete(true)} />
      <CustomCursor />
      
      {loadingComplete && (
        <>
          <div className="fixed inset-0 z-0 opacity-50">
            <LiquidEther 
              colors={['#080808', '#6366f1', '#06b6d4', '#f59e0b', '#080808']}
              mouseForce={30}
              cursorSize={80}
              isViscous={true}
              viscous={40}
              iterationsViscous={16}
              iterationsPoisson={16}
              resolution={0.25} 
              autoDemo={true}
              autoSpeed={0.3}
              autoIntensity={1.5}
            />
          </div>
          <GridOverlay />
          
          <div className="relative z-10 flex flex-col w-full h-full">
            <Nav />
            <Hero appState={appState} />
            <AppSection 
              appState={appState} 
              setAppState={setAppState}
              setTasks={setTasks}
              setSchedule={setSchedule}
              setMicroAction={setMicroAction}
              setReasoning={setReasoning}
              setWarningMessage={setWarningMessage}
              setErrorMessage={setErrorMessage}
              data={{ tasks, schedule, microAction, reasoning, warningMessage, errorMessage }}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default App;
