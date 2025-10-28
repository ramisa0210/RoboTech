'use client';

import { useState, useEffect } from "react";

const GRID_ROWS = 8;
const GRID_COLS = 12;
const CELL_SIZE = 50;

type Position = {
  row: number;
  col: number;
};

const obstacles: Position[] = [
  { row: 2, col: 3 },
  { row: 4, col: 5 },
  { row: 1, col: 7 },
  { row: 5, col: 8 },
];

const goal: Position = { row: 7, col: 11 };

export default function MachinariumPage() {
  const [robotPos, setRobotPos] = useState<Position>({ row: 0, col: 0 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const handleKey = (e: KeyboardEvent) => {
    if (gameOver) return;

    setRobotPos((prev) => {
      let newPos = { ...prev };
      switch (e.key) {
        case "ArrowUp":
          newPos.row = Math.max(0, prev.row - 1);
          break;
        case "ArrowDown":
          newPos.row = Math.min(GRID_ROWS - 1, prev.row + 1);
          break;
        case "ArrowLeft":
          newPos.col = Math.max(0, prev.col - 1);
          break;
        case "ArrowRight":
          newPos.col = Math.min(GRID_COLS - 1, prev.col + 1);
          break;
      }

      // Check collision with obstacles
      for (let obs of obstacles) {
        if (obs.row === newPos.row && obs.col === newPos.col) {
          return prev; // blocked
        }
      }

      // Check goal
      if (newPos.row === goal.row && newPos.col === goal.col) {
        setScore((s) => s + 1);
        setGameOver(true);
      }

      return newPos;
    });
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [gameOver]);

  const restartGame = () => {
    setRobotPos({ row: 0, col: 0 });
    setScore(0);
    setGameOver(false);
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-900 text-white py-10">
      <h1 className="text-3xl font-bold mb-4">🤖 Machinarium</h1>
      <p className="mb-6 text-gray-300">
        Navigate your robot through obstacles to reach the goal. Use arrow keys!
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateRows: `repeat(${GRID_ROWS}, ${CELL_SIZE}px)`,
          gridTemplateColumns: `repeat(${GRID_COLS}, ${CELL_SIZE}px)`,
          gap: 2,
          backgroundColor: "#222",
          border: "3px solid #333",
          borderRadius: 8,
        }}
      >
        {Array.from({ length: GRID_ROWS }).map((_, row) =>
          Array.from({ length: GRID_COLS }).map((_, col) => {
            const isRobot = robotPos.row === row && robotPos.col === col;
            const isObstacle = obstacles.some((o) => o.row === row && o.col === col);
            const isGoal = goal.row === row && goal.col === col;

            return (
              <div
                key={`${row}-${col}`}
                style={{
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  backgroundColor: isRobot
                    ? "#0af"
                    : isObstacle
                    ? "#555"
                    : isGoal
                    ? "#0f0"
                    : "#111",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 24,
                  borderRadius: 4,
                }}
              >
                {isRobot ? "🤖" : isGoal ? "🏁" : isObstacle ? "🟫" : ""}
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4">Score: {score}</div>

      {gameOver && (
        <div className="mt-6 text-red-500 text-2xl flex flex-col items-center">
          <div>Goal Reached!</div>
          <button
            onClick={restartGame}
            className="mt-4 px-6 py-2 bg-green-600 hover:bg-green-700 rounded"
          >
            Restart
          </button>
        </div>
      )}
    </div>
  );
}
