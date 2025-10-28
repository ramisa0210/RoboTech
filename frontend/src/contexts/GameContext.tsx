
import React, { createContext, useState, useContext, ReactNode } from "react";

interface Player {
  id: string;
  name: string;
  score: number;
}

interface GameContextType {
  players: Player[];
  addPlayer: (player: Player) => void;
  removePlayer: (id: string) => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [players, setPlayers] = useState<Player[]>([]);

  const addPlayer = (player: Player) => setPlayers((prev) => [...prev, player]);
  const removePlayer = (id: string) =>
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  const resetGame = () => setPlayers([]);

  return (
    <GameContext.Provider value={{ players, addPlayer, removePlayer, resetGame }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within a GameProvider");
  return context;
};
