import React, { useState, useEffect } from 'react';
import { GameState, Stage, LocationId, RoomData } from './types';
import { PUZZLES } from './constants';
import { getRoomData, getTeamsData, updateTeamProgress } from './services/storageService';

// Screens
import IntroScreen from './components/IntroScreen';
import MapScreen from './components/MapScreen';
import PuzzleView from './components/PuzzleView';
import SuccessScreen from './components/SuccessScreen';
import FailureScreen from './components/FailureScreen';
import Timer from './components/Timer';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import UserJoin from './components/UserJoin';
import BackgroundMusic from './components/BackgroundMusic';
import { UserCog, Users } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    stage: Stage.LOGIN_SELECT,
    myTeamId: null,
    myName: null,
    currentLocationId: null,
    room: null,
    teams: {},
  });

  // Optimized Sync Room Data globally with adaptive polling
  useEffect(() => {
    const syncData = () => {
      const room = getRoomData();
      const teams = getTeamsData();

      setGameState(prev => {
        // If user is waiting in room and game starts, move to Intro/Map
        let nextStage = prev.stage;

        if (prev.stage === Stage.WAITING_ROOM && room?.isStarted) {
           nextStage = Stage.INTRO;
        }

        // If game ended, move to success (or result view)
        if (room?.isEnded && prev.stage !== Stage.SUCCESS && prev.stage !== Stage.ADMIN_DASHBOARD) {
            // Force end for users
           // Ideally show a "Game Over - Check Main Screen" but reusing Success for now or Failure
        }

        return { ...prev, room, teams, stage: nextStage };
      });
    };

    // Adaptive polling interval based on current stage
    const getPollingInterval = () => {
      const stage = gameState.stage;
      if (stage === Stage.WAITING_ROOM || stage === Stage.ADMIN_DASHBOARD) {
        return 1000; // 1s for critical stages (waiting/admin monitoring)
      } else if (stage === Stage.MAP || stage === Stage.PUZZLE_VIEW) {
        return 2000; // 2s during active gameplay
      }
      return 5000; // 5s for other stages
    };

    syncData();
    window.addEventListener('storage', syncData);
    const interval = setInterval(syncData, getPollingInterval());

    return () => {
      window.removeEventListener('storage', syncData);
      clearInterval(interval);
    }
  }, [gameState.stage]);

  // --- Handlers ---

  const handleAdminLoginSuccess = () => {
    setGameState(prev => ({ ...prev, stage: Stage.ADMIN_DASHBOARD }));
  };

  const handleUserJoin = (name: string, teamId: number) => {
    setGameState(prev => ({
      ...prev,
      myName: name,
      myTeamId: teamId,
      stage: Stage.WAITING_ROOM
    }));
  };

  const handleStartGame = () => {
    // User moves from Intro to Map
    setGameState(prev => ({ 
      ...prev, 
      stage: Stage.MAP,
    }));
  };

  const handleTimeExpire = () => {
    setGameState(prev => ({
        ...prev,
        stage: Stage.FAILURE
    }));
  };

  const handleSelectLocation = (id: LocationId) => {
    setGameState(prev => ({ 
      ...prev, 
      stage: Stage.PUZZLE_VIEW,
      currentLocationId: id
    }));
  };

  const handleBackToMap = () => {
    setGameState(prev => ({ 
      ...prev, 
      stage: Stage.MAP,
      currentLocationId: null
    }));
  };

  const handleSolvePuzzle = () => {
    const { currentLocationId, myTeamId, teams } = gameState;
    if (!currentLocationId || !myTeamId) return;
    
    // Update local and storage state for the team
    const currentTeam = teams[myTeamId];
    if (!currentTeam) return;

    const newCompleted = [...currentTeam.completedLocations, currentLocationId];
    const newUnlocked = [...currentTeam.unlockedLocations];
    const newCompletionTimes = { ...currentTeam.completionTimes, [currentLocationId]: Date.now() };

    const puzzle = PUZZLES[currentLocationId];
    let isFinished = false;

    if (puzzle.nextLocationId) {
       if (!newUnlocked.includes(puzzle.nextLocationId)) {
         newUnlocked.push(puzzle.nextLocationId);
       }
    } else {
      // End Game
      isFinished = true;
    }

    // Persist to storage
    updateTeamProgress(myTeamId, {
      completedLocations: newCompleted,
      unlockedLocations: newUnlocked,
      completionTimes: newCompletionTimes,
      finishTime: isFinished ? Date.now() : null,
      currentLocationId: null // Reset current location on map
    });

    // Update Local UI
    setGameState(prev => ({
       ...prev,
       stage: isFinished ? Stage.SUCCESS : Stage.MAP,
       currentLocationId: null
    }));
  };

  const handleUseHint = () => {
    const { myTeamId, teams } = gameState;
    if (myTeamId && teams[myTeamId]) {
       const newCount = teams[myTeamId].hintCount + 1;
       updateTeamProgress(myTeamId, { hintCount: newCount });
    }
  };

  // --- Render Flow ---

  // 1. Initial Selection Screen
  if (gameState.stage === Stage.LOGIN_SELECT) {
    return (
      <div className="min-h-screen bg-imf-black flex flex-col items-center justify-center p-6 space-y-8">
         <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-2 tracking-tighter">Mission: Protocol Fallout</h1>
            <p className="text-gray-500 font-mono">SECURE ACCESS TERMINAL</p>
         </div>
         
         <div className="flex flex-col md:flex-row gap-6 w-full max-w-2xl">
            <button 
              onClick={() => setGameState(prev => ({ ...prev, stage: Stage.USER_JOIN }))}
              className="flex-1 bg-gray-900 border border-gray-700 hover:border-imf-cyan hover:bg-gray-800 p-8 rounded-xl transition-all group"
            >
               <Users className="w-12 h-12 text-imf-cyan mb-4 group-hover:scale-110 transition-transform" />
               <h3 className="text-xl font-bold text-white mb-2">요원 접속 (Agent)</h3>
               <p className="text-sm text-gray-500">팀에 합류하여 미션을 수행합니다.</p>
            </button>

            <button 
              onClick={() => setGameState(prev => ({ ...prev, stage: Stage.ADMIN_LOGIN }))}
              className="flex-1 bg-gray-900 border border-gray-700 hover:border-imf-red hover:bg-gray-800 p-8 rounded-xl transition-all group"
            >
               <UserCog className="w-12 h-12 text-imf-red mb-4 group-hover:scale-110 transition-transform" />
               <h3 className="text-xl font-bold text-white mb-2">관리자 (Admin)</h3>
               <p className="text-sm text-gray-500">방을 개설하고 현황을 모니터링합니다.</p>
            </button>
         </div>
      </div>
    );
  }

  // 2. Admin Flows
  if (gameState.stage === Stage.ADMIN_LOGIN) {
    return <AdminLogin onLoginSuccess={handleAdminLoginSuccess} onBack={() => setGameState(prev => ({ ...prev, stage: Stage.LOGIN_SELECT }))} />;
  }
  if (gameState.stage === Stage.ADMIN_DASHBOARD) {
    return <AdminDashboard room={gameState.room} />;
  }

  // 3. User Flows
  if (gameState.stage === Stage.USER_JOIN) {
    // If no room exists, show warning
    if (!gameState.room) {
      return (
        <div className="min-h-screen bg-imf-black flex items-center justify-center text-center p-6">
           <div className="max-w-md">
             <h2 className="text-xl font-bold text-white mb-4">개설된 작전 구역이 없습니다.</h2>
             <p className="text-gray-500 mb-8">관리자가 방을 개설할 때까지 대기하십시오.</p>
             <button onClick={() => setGameState(prev => ({ ...prev, stage: Stage.LOGIN_SELECT }))} className="text-imf-cyan underline">뒤로가기</button>
           </div>
        </div>
      );
    }
    return <UserJoin room={gameState.room} onJoin={handleUserJoin} onBack={() => setGameState(prev => ({ ...prev, stage: Stage.LOGIN_SELECT }))} />;
  }

  if (gameState.stage === Stage.WAITING_ROOM) {
    return (
      <div className="min-h-screen bg-imf-black flex flex-col items-center justify-center p-6 relative overflow-hidden">
         {/* Simple animation waiting for start */}
         <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop')] bg-cover opacity-20 animate-pulse"></div>
         <div className="z-10 text-center">
            <div className="inline-block px-4 py-2 bg-imf-cyan/10 border border-imf-cyan rounded-full text-imf-cyan font-bold animate-pulse mb-6">
               WAITING FOR SIGNAL...
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">작전 대기 중</h1>
            <p className="text-gray-400 font-mono">관리자가 미션을 시작하면 자동으로 화면이 전환됩니다.</p>
            <div className="mt-8 text-xl font-bold text-white">
               {gameState.myTeamId}조 - {gameState.myName} 요원
            </div>
         </div>
      </div>
    );
  }

  // Game Logic Access
  // We need to pull specific team data for the logged-in user
  const currentTeamData = gameState.myTeamId ? gameState.teams[gameState.myTeamId] : null;
  const unlockedLocations = currentTeamData?.unlockedLocations || [LocationId.BLUE_HOUSE];
  const completedLocations = currentTeamData?.completedLocations || [];
  const hintCount = currentTeamData?.hintCount || 0;
  const completionTimes = currentTeamData?.completionTimes || {};

  // 4. Game Stages
  if (gameState.stage === Stage.INTRO) {
    return <IntroScreen onStart={handleStartGame} />;
  }

  if (gameState.stage === Stage.FAILURE) {
    return <FailureScreen />;
  }

  if (gameState.stage === Stage.SUCCESS) {
    return (
      <SuccessScreen 
        gameStartTime={gameState.room?.startTime || Date.now()}
        completionTimes={completionTimes}
        hintCount={hintCount}
      />
    );
  }

  // Main Game Loop
  return (
    <>
        {/* Global Timer synced with Server/Room Start Time */}
        {gameState.room?.startTime && (
            <Timer
                startTime={gameState.room.startTime}
                durationMinutes={60}
                onTimeExpire={handleTimeExpire}
            />
        )}

        {/* Background Music - Available during active gameplay */}
        {(gameState.stage === Stage.MAP || gameState.stage === Stage.PUZZLE_VIEW) && (
            <BackgroundMusic />
        )}

        {gameState.stage === Stage.PUZZLE_VIEW && gameState.currentLocationId ? (
            <PuzzleView
                puzzle={PUZZLES[gameState.currentLocationId]}
                onBack={handleBackToMap}
                onSolve={handleSolvePuzzle}
                hintCount={hintCount}
                onUseHint={handleUseHint}
            />
        ) : (
            <MapScreen
                unlockedLocations={unlockedLocations}
                completedLocations={completedLocations}
                onSelectLocation={handleSelectLocation}
            />
        )}
    </>
  );
};

export default App;