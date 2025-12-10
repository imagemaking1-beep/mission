import { RoomData, TeamData, LocationId } from '../types';

const STORAGE_KEY_ROOM = 'imf_room_data';
const STORAGE_KEY_TEAMS = 'imf_teams_data';

// --- Room Management ---

export const saveRoomData = (data: RoomData) => {
  localStorage.setItem(STORAGE_KEY_ROOM, JSON.stringify(data));
  window.dispatchEvent(new Event('storage')); // Trigger update for same-tab
};

export const getRoomData = (): RoomData | null => {
  const data = localStorage.getItem(STORAGE_KEY_ROOM);
  return data ? JSON.parse(data) : null;
};

export const clearGameData = () => {
  localStorage.removeItem(STORAGE_KEY_ROOM);
  localStorage.removeItem(STORAGE_KEY_TEAMS);
  window.dispatchEvent(new Event('storage'));
};

// --- Team Management ---

export const getTeamsData = (): Record<number, TeamData> => {
  const data = localStorage.getItem(STORAGE_KEY_TEAMS);
  return data ? JSON.parse(data) : {};
};

export const initializeTeams = (count: number) => {
  const teams: Record<number, TeamData> = {};
  for (let i = 1; i <= count; i++) {
    teams[i] = {
      teamId: i,
      name: `${i}조`,
      members: [],
      currentLocationId: null,
      unlockedLocations: [LocationId.BLUE_HOUSE],
      completedLocations: [],
      completionTimes: {},
      finishTime: null,
      hintCount: 0,
      isDead: false,
    };
  }
  localStorage.setItem(STORAGE_KEY_TEAMS, JSON.stringify(teams));
  window.dispatchEvent(new Event('storage'));
};

export const joinTeam = (teamId: number, userName: string) => {
  const teams = getTeamsData();
  if (teams[teamId]) {
    if (!teams[teamId].members.includes(userName)) {
      teams[teamId].members.push(userName);
      localStorage.setItem(STORAGE_KEY_TEAMS, JSON.stringify(teams));
      window.dispatchEvent(new Event('storage'));
    }
  }
};

export const updateTeamProgress = (
  teamId: number, 
  updates: Partial<TeamData>
) => {
  const teams = getTeamsData();
  if (teams[teamId]) {
    teams[teamId] = { ...teams[teamId], ...updates };
    localStorage.setItem(STORAGE_KEY_TEAMS, JSON.stringify(teams));
    window.dispatchEvent(new Event('storage'));
  }
};
