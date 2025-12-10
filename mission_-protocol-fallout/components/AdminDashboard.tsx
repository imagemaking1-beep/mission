import React, { useState, useEffect } from 'react';
import { RoomData, TeamData, LocationId } from '../types';
import { saveRoomData, getTeamsData, initializeTeams, updateTeamProgress, clearGameData } from '../services/storageService';
import { Users, Play, Trophy, Ban, RefreshCcw, Activity, Clock } from 'lucide-react';
import BackgroundMusic from './BackgroundMusic';

interface Props {
  room: RoomData | null;
}

const TOTAL_STAGES = 4; // Blue House, SF, France, Incheon

const AdminDashboard: React.FC<Props> = ({ room: initialRoom }) => {
  const [orgName, setOrgName] = useState('');
  const [teamCount, setTeamCount] = useState(2);
  const [localRoom, setLocalRoom] = useState<RoomData | null>(initialRoom);
  const [teams, setTeams] = useState<Record<number, TeamData>>({});
  const [showResults, setShowResults] = useState(false);

  // Sync teams locally for dashboard
  useEffect(() => {
    const sync = () => {
      setTeams(getTeamsData());
      const currentRoom = localStorage.getItem('imf_room_data');
      if (currentRoom) setLocalRoom(JSON.parse(currentRoom));
    };
    sync();
    const interval = setInterval(sync, 1000); // Poll every second for updates
    return () => clearInterval(interval);
  }, []);

  const handleCreateRoom = () => {
    if (!orgName) return;
    const newRoom: RoomData = {
      orgName,
      totalTeams: teamCount,
      isStarted: false,
      startTime: null,
      isEnded: false,
    };
    saveRoomData(newRoom);
    initializeTeams(teamCount);
    setLocalRoom(newRoom);
  };

  const handleStartGame = () => {
    if (!localRoom) return;
    const updatedRoom = { ...localRoom, isStarted: true, startTime: Date.now() };
    saveRoomData(updatedRoom);
    setLocalRoom(updatedRoom);
  };

  const handleEndGame = () => {
    if (!localRoom) return;
    const updatedRoom = { ...localRoom, isEnded: true };
    saveRoomData(updatedRoom);
    setLocalRoom(updatedRoom);
    setShowResults(true);
  };

  const handleReset = () => {
    if (window.confirm("정말로 모든 데이터를 초기화하시겠습니까? 복구할 수 없습니다.")) {
      clearGameData();
      setLocalRoom(null);
      setTeams({});
      setOrgName('');
      setShowResults(false);
    }
  };

  const calculateProgress = (team: TeamData) => {
    // Basic calculation: completed locations / total stages
    // If finished, 100%
    if (team.finishTime) return 100;
    const completedCount = team.completedLocations.length;
    return Math.min(100, Math.round((completedCount / TOTAL_STAGES) * 100));
  };

  const getSortedTeams = () => {
    return Object.values(teams).sort((a, b) => {
      // 1. Finished first
      if (a.finishTime && b.finishTime) return a.finishTime - b.finishTime;
      if (a.finishTime) return -1;
      if (b.finishTime) return 1;
      // 2. More completed locations
      return b.completedLocations.length - a.completedLocations.length;
    });
  };

  // --- Render: Setup Screen ---
  if (!localRoom) {
    return (
      <div className="min-h-screen bg-imf-dark text-gray-200 p-8 flex flex-col items-center justify-center">
         <BackgroundMusic />
         <div className="max-w-xl w-full bg-black border border-imf-gray p-8 rounded-xl shadow-2xl">
            <h1 className="text-3xl font-bold text-imf-cyan mb-2 uppercase tracking-widest">Mission Control Setup</h1>
            <p className="text-gray-500 font-mono text-sm mb-8">INITIATE NEW OPERATION</p>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold mb-2 text-white">기관/단체명 (Organization)</label>
                <input 
                  type="text" 
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 p-4 rounded text-white focus:border-imf-cyan outline-none"
                  placeholder="예: 삼성전자 신입사원 연수"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2 text-white">참가 조 개수 (Teams): <span className="text-imf-cyan text-xl">{teamCount}</span>개조</label>
                <input 
                  type="range" 
                  min="2" 
                  max="20" 
                  value={teamCount}
                  onChange={(e) => setTeamCount(Number(e.target.value))}
                  className="w-full accent-imf-cyan h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-2 font-mono">
                  <span>2 Teams</span>
                  <span>20 Teams</span>
                </div>
              </div>

              <button 
                onClick={handleCreateRoom}
                disabled={!orgName}
                className="w-full bg-imf-cyan hover:bg-cyan-400 text-black font-bold py-4 rounded uppercase tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
              >
                방 개설 (Create Room)
              </button>
            </div>
         </div>
      </div>
    );
  }

  // --- Render: Live Dashboard ---
  return (
    <div className="min-h-screen bg-imf-black text-gray-200 font-sans flex flex-col">
       <BackgroundMusic />
       
       {/* Dashboard Header */}
       <header className="bg-imf-dark border-b border-imf-gray p-4 flex justify-between items-center sticky top-0 z-20">
         <div>
           <h2 className="text-xl font-bold text-white tracking-wider flex items-center gap-2">
             <Activity className="text-imf-red animate-pulse" />
             {localRoom.orgName} <span className="text-gray-500 text-sm">| CONTROL TOWER</span>
           </h2>
           {localRoom.isStarted && !localRoom.isEnded && (
             <p className="text-xs text-imf-cyan font-mono mt-1">OPERATION IN PROGRESS</p>
           )}
         </div>

         <div className="flex items-center gap-4">
            {!localRoom.isStarted ? (
               <button onClick={handleStartGame} className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded font-bold uppercase tracking-wide animate-pulse shadow-[0_0_15px_rgba(0,255,0,0.3)]">
                 <Play size={18} /> 미션 시작 (Start)
               </button>
            ) : !localRoom.isEnded ? (
               <button onClick={handleEndGame} className="bg-gray-800 border border-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded text-sm font-mono">
                 결과 확인 (Finish)
               </button>
            ) : (
              <button onClick={() => setShowResults(!showResults)} className="bg-imf-gold/20 text-imf-gold border border-imf-gold px-4 py-2 rounded font-bold">
                {showResults ? '대시보드 보기' : '순위표 보기'}
              </button>
            )}
            
            <button onClick={handleReset} className="text-gray-600 hover:text-red-500 p-2" title="Reset All Data">
              <RefreshCcw size={18} />
            </button>
         </div>
       </header>

       {/* Main Content */}
       <main className="flex-1 p-6 overflow-y-auto">
         {showResults ? (
           // Results View
           <div className="max-w-4xl mx-auto">
              <h1 className="text-3xl text-center font-bold text-imf-gold mb-8 uppercase tracking-[0.5em] drop-shadow-lg">Final Mission Report</h1>
              <div className="space-y-4">
                {getSortedTeams().map((team, index) => {
                  const duration = team.finishTime && localRoom.startTime ? team.finishTime - localRoom.startTime : 0;
                  const minutes = Math.floor(duration / 60000);
                  const seconds = Math.floor((duration % 60000) / 1000);
                  
                  return (
                    <div key={team.teamId} className={`relative flex items-center justify-between p-6 rounded-lg border ${index === 0 ? 'bg-gradient-to-r from-yellow-900/30 to-black border-imf-gold' : 'bg-gray-900 border-gray-700'}`}>
                       <div className="flex items-center gap-6">
                          <div className={`text-4xl font-black font-mono w-16 text-center ${index === 0 ? 'text-imf-gold' : index === 1 ? 'text-gray-300' : index === 2 ? 'text-amber-700' : 'text-gray-600'}`}>
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-white">{team.name}</h3>
                            <p className="text-sm text-gray-400 flex items-center gap-2">
                               <Users size={14} /> {team.members.join(', ')}
                            </p>
                          </div>
                       </div>
                       
                       <div className="text-right">
                          {team.finishTime ? (
                            <>
                              <div className="text-3xl font-mono font-bold text-imf-cyan">{minutes}분 {seconds}초</div>
                              <div className="text-xs text-gray-500 uppercase tracking-wider">Mission Complete</div>
                            </>
                          ) : (
                            <div className="text-red-500 font-bold uppercase tracking-widest">Failed / Incomplete</div>
                          )}
                       </div>
                       {index === 0 && <Trophy className="absolute -top-4 -right-4 text-imf-gold w-12 h-12 drop-shadow-glow animate-bounce" />}
                    </div>
                  );
                })}
              </div>
           </div>
         ) : (
           // Live Grid View
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
             {Object.values(teams).map((team) => {
               const progress = calculateProgress(team);
               const isFinished = !!team.finishTime;
               const isBomb = team.isDead; // Not currently used but in type

               return (
                 <div key={team.teamId} className={`relative bg-gray-900 border-t-4 rounded-b-lg p-5 shadow-lg overflow-hidden ${isFinished ? 'border-imf-cyan' : isBomb ? 'border-red-600' : 'border-gray-600'}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white">{team.name}</h3>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {team.members.length > 0 ? (
                             team.members.map((m, i) => <span key={i} className="text-xs bg-gray-800 px-1.5 py-0.5 rounded text-gray-400">{m}</span>)
                          ) : (
                             <span className="text-xs text-gray-600 italic">접속 대기중...</span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                         <span className={`text-2xl font-bold font-mono ${isFinished ? 'text-imf-cyan' : 'text-gray-500'}`}>{progress}%</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden mb-4">
                       <div 
                         className={`h-full transition-all duration-1000 ${isFinished ? 'bg-imf-cyan' : 'bg-imf-gold'}`} 
                         style={{ width: `${progress}%` }}
                       ></div>
                    </div>

                    {/* Status Text */}
                    <div className="flex justify-between items-center text-xs font-mono">
                       <span className="text-gray-400">
                          {isFinished ? 'MISSION COMPLETED' : team.currentLocationId ? `LOC: ${team.currentLocationId.toUpperCase()}` : 'READY'}
                       </span>
                       {team.hintCount > 0 && (
                         <span className="text-imf-red flex items-center gap-1">
                           <Ban size={10} /> HINTS: {team.hintCount}
                         </span>
                       )}
                    </div>
                    
                    {/* Overlay for finished */}
                    {isFinished && (
                       <div className="absolute inset-0 bg-imf-cyan/5 flex items-center justify-center pointer-events-none">
                          <Trophy className="text-imf-cyan opacity-20 w-32 h-32" />
                       </div>
                    )}
                 </div>
               );
             })}
           </div>
         )}
       </main>

       {/* Global Mission Complete Overlay (Mockup for admin to see what users see) */}
       {localRoom.isStarted && Object.values(teams).every(t => t.finishTime) && !showResults && (
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-imf-gold text-black px-6 py-3 rounded-full font-bold shadow-lg animate-bounce z-50 cursor-pointer" onClick={() => setShowResults(true)}>
             모든 팀 미션 완료! 결과 확인하기
          </div>
       )}
    </div>
  );
};

export default AdminDashboard;