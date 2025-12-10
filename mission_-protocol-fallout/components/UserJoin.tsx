import React, { useState, useEffect } from 'react';
import { RoomData, TeamData } from '../types';
import { getTeamsData, joinTeam } from '../services/storageService';
import { User, Users, LogIn } from 'lucide-react';

interface Props {
  room: RoomData;
  onJoin: (name: string, teamId: number) => void;
  onBack: () => void;
}

const UserJoin: React.FC<Props> = ({ room, onJoin, onBack }) => {
  const [name, setName] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<number | null>(null);
  const [teams, setTeams] = useState<Record<number, TeamData>>({});

  useEffect(() => {
    // Initial load
    setTeams(getTeamsData());

    // Listen for updates (to see if other people joined teams)
    const handleStorageChange = () => setTeams(getTeamsData());
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(handleStorageChange, 1000);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleJoin = () => {
    if (name && selectedTeam) {
      joinTeam(selectedTeam, name);
      onJoin(name, selectedTeam);
    }
  };

  return (
    <div className="min-h-screen bg-imf-black p-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-white mb-2">{room.orgName}</h1>
          <p className="text-imf-cyan font-mono text-sm tracking-widest">MISSION BRIEFING ROOM</p>
        </div>

        <div className="bg-imf-dark border border-gray-800 rounded-xl p-6 shadow-2xl space-y-6">
           <div>
             <label className="flex items-center gap-2 text-gray-400 text-sm font-bold mb-3">
               <User size={16} /> 요원명 (Agent Name)
             </label>
             <input 
               type="text" 
               value={name}
               onChange={(e) => setName(e.target.value)}
               className="w-full bg-black border border-gray-700 text-white p-4 rounded focus:border-imf-cyan outline-none transition-all"
               placeholder="이름을 입력하세요"
             />
           </div>

           <div>
             <label className="flex items-center gap-2 text-gray-400 text-sm font-bold mb-3">
               <Users size={16} /> 소속 팀 선택 (Select Squad)
             </label>
             <div className="grid grid-cols-4 gap-2 max-h-60 overflow-y-auto custom-scrollbar">
               {Array.from({ length: room.totalTeams }, (_, i) => i + 1).map((id) => {
                 const team = teams[id];
                 const memberCount = team?.members?.length || 0;
                 return (
                   <button
                     key={id}
                     onClick={() => setSelectedTeam(id)}
                     className={`
                       p-3 rounded border text-sm font-bold transition-all relative
                       ${selectedTeam === id 
                         ? 'bg-imf-cyan text-black border-imf-cyan' 
                         : 'bg-gray-900 text-gray-300 border-gray-700 hover:border-gray-500'}
                     `}
                   >
                     {id}조
                     {memberCount > 0 && (
                       <span className="absolute top-0 right-0 -mt-1 -mr-1 w-4 h-4 bg-gray-600 text-[9px] text-white rounded-full flex items-center justify-center">
                         {memberCount}
                       </span>
                     )}
                   </button>
                 );
               })}
             </div>
           </div>

           <button 
             onClick={handleJoin}
             disabled={!name || !selectedTeam}
             className="w-full mt-4 bg-gradient-to-r from-imf-cyan to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-bold py-4 rounded uppercase tracking-widest transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
           >
             <LogIn size={20} /> 작전 합류 (Join)
           </button>
        </div>

        <button onClick={onBack} className="w-full text-center mt-6 text-gray-600 hover:text-white text-sm">
          메인으로 돌아가기
        </button>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #111;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #333;
          border-radius: 2px;
        }
      `}</style>
    </div>
  );
};

export default UserJoin;