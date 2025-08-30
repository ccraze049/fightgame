import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "menu" | "fighting" | "round_end" | "match_end";

interface PlayerStats {
  health: number;
  wins: number;
  lastUpdate: number; // Add timestamp to force re-renders
}

interface FightingState {
  gamePhase: GamePhase;
  player1: PlayerStats;
  player2: PlayerStats;
  winner: number | null;
  roundNumber: number;
  
  // Actions
  startFight: () => void;
  endRound: (winnerId: number) => void;
  setWinner: (winnerId: number) => void;
  resetMatch: () => void;
  backToMenu: () => void;
  updatePlayerHealth: (playerId: number, health: number) => void;
}

export const useFighting = create<FightingState>()(
  subscribeWithSelector((set, get) => ({
    gamePhase: "menu",
    player1: { health: 100, wins: 0 },
    player2: { health: 100, wins: 0 },
    winner: null,
    roundNumber: 1,
    
    startFight: () => {
      set({
        gamePhase: "fighting",
        player1: { ...get().player1, health: 100 },
        player2: { ...get().player2, health: 100 },
        winner: null
      });
    },
    
    endRound: (winnerId: number) => {
      const state = get();
      const updatedPlayer1 = winnerId === 1 
        ? { ...state.player1, wins: state.player1.wins + 1 }
        : state.player1;
      const updatedPlayer2 = winnerId === 2 
        ? { ...state.player2, wins: state.player2.wins + 1 }
        : state.player2;
      
      // Check if match is over (best of 3)
      const matchComplete = updatedPlayer1.wins >= 2 || updatedPlayer2.wins >= 2;
      
      set({
        gamePhase: matchComplete ? "match_end" : "round_end",
        player1: updatedPlayer1,
        player2: updatedPlayer2,
        winner: winnerId,
        roundNumber: matchComplete ? state.roundNumber : state.roundNumber + 1
      });
    },
    
    setWinner: (winnerId: number) => {
      get().endRound(winnerId);
    },
    
    resetMatch: () => {
      set({
        gamePhase: "fighting",
        player1: { health: 100, wins: 0 },
        player2: { health: 100, wins: 0 },
        winner: null,
        roundNumber: 1
      });
    },
    
    backToMenu: () => {
      set({
        gamePhase: "menu",
        player1: { health: 100, wins: 0 },
        player2: { health: 100, wins: 0 },
        winner: null,
        roundNumber: 1
      });
    },
    
    updatePlayerHealth: (playerId: number, health: number) => {
      set((state) => {
        if (playerId === 1) {
          return { player1: { ...state.player1, health } };
        } else {
          return { player2: { ...state.player2, health } };
        }
      });
    }
  }))
);
