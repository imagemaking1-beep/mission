// Storage Service - Firebase Implementation
// This replaces localStorage with Firebase Realtime Database
// for multi-device synchronization
import { database } from './firebase';
import { ref, set, get, onValue, remove, update } from 'firebase/database';
import { RoomData, TeamData, LocationId } from '../types';

const ROOM_PATH = 'rooms/current';
const TEAMS_PATH = 'teams';

// --- Room Management ---

export const saveRoomData = (data: RoomData): void => {
  const roomRef = ref(database, ROOM_PATH);
  set(roomRef, data).catch((error) => {
    console.error('❌ Error saving room data:', error);
  });
};

export const getRoomData = (): RoomData | null => {
  // This function is synchronous for compatibility
  // Use subscribeToRoom for real-time updates
  return null; // Will be populated by real-time listener
};

export const clearGameData = (): void => {
  const roomRef = ref(database, ROOM_PATH);
  const teamsRef = ref(database, TEAMS_PATH);

  Promise.all([remove(roomRef), remove(teamsRef)])
    .then(() => console.log('✅ Game data cleared'))
    .catch((error) => console.error('❌ Error clearing data:', error));
};

// --- Team Management ---

export const getTeamsData = (): Record<number, TeamData> => {
  // This function is synchronous for compatibility
  // Use subscribeToTeams for real-time updates
  return {}; // Will be populated by real-time listener
};

export const initializeTeams = (count: number): void => {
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

  const teamsRef = ref(database, TEAMS_PATH);
  set(teamsRef, teams)
    .then(() => console.log(`✅ Initialized ${count} teams`))
    .catch((error) => console.error('❌ Error initializing teams:', error));
};

export const joinTeam = (teamId: number, userName: string): void => {
  const teamRef = ref(database, `${TEAMS_PATH}/${teamId}/members`);

  get(teamRef).then((snapshot) => {
    const members = snapshot.exists() ? (snapshot.val() as string[]) : [];

    if (!members.includes(userName)) {
      members.push(userName);
      set(teamRef, members)
        .then(() => console.log(`✅ ${userName} joined team ${teamId}`))
        .catch((error) => console.error('❌ Error joining team:', error));
    }
  });
};

export const updateTeamProgress = (
  teamId: number,
  updates: Partial<TeamData>
): void => {
  const teamRef = ref(database, `${TEAMS_PATH}/${teamId}`);

  update(teamRef, updates)
    .then(() => console.log(`✅ Team ${teamId} updated`))
    .catch((error) => console.error('❌ Error updating team:', error));
};

// --- Real-time Listeners ---

export const subscribeToRoom = (
  callback: (room: RoomData | null) => void
): (() => void) => {
  const roomRef = ref(database, ROOM_PATH);

  const unsubscribe = onValue(
    roomRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.val() as RoomData);
      } else {
        callback(null);
      }
    },
    (error) => {
      console.error('❌ Room subscription error:', error);
    }
  );

  return unsubscribe;
};

export const subscribeToTeams = (
  callback: (teams: Record<number, TeamData>) => void
): (() => void) => {
  const teamsRef = ref(database, TEAMS_PATH);

  const unsubscribe = onValue(
    teamsRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.val() as Record<number, TeamData>);
      } else {
        callback({});
      }
    },
    (error) => {
      console.error('❌ Teams subscription error:', error);
    }
  );

  return unsubscribe;
};
