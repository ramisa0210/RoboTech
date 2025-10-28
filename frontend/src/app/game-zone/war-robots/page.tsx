'use client';

import { useState, useEffect, useRef } from "react";

type Robot = {
  id: number;
  top: number;
  left: number;
  speed: number;
  alive: boolean;
};

const GAME_WIDTH = 800;
const GAME_HEIGHT = 400;
const ROBOT_SIZE = 60;
const MAX_MISSES = 5;
const SPAWN_INTERVAL_MS = 1500;
const MOVE_INTERVAL_MS = 100;

export default function WarRobotsPage() {
  const [robots, setRobots] = useState<Robot[]>([]);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const nextRobotId = useRef(1);
  const spawnTimer = useRef<number>();
  const moveTimer = useRef<number>();

  // Spawn robots
  useEffect(() => {
    if (gameOver) return;
    spawnTimer.current = window.setInterval(() => {
      const newRobot: Robot = {
        id: nextRobotId.current++,
        top: Math.random() * (GAME_HEIGHT - ROBOT_SIZE),
        left: GAME_WIDTH,
        speed: 3 + Math.random() * 4,
        alive: true,
      };
      setRobots((prev) => [...prev, newRobot]);
    }, SPAWN_INTERVAL_MS);
    return () => clearInterval(spawnTimer.current);
  }, [gameOver]);

  // Move robots
  useEffect(() => {
    if (gameOver) return;
    moveTimer.current = window.setInterval(() => {
      setRobots((prevRobots) =>
        prevRobots
          .map((r) => {
            const newLeft = r.left - r.speed;
            if (newLeft <= 0 && r.alive) {
              setMisses((m) => m + 1);
              return null;
            }
            return { ...r, left: newLeft };
          })
          .filter((r): r is Robot => r !== null)
      );
    }, MOVE_INTERVAL_MS);
    return () => clearInterval(moveTimer.current);
  }, [gameOver]);

  // Game over
  useEffect(() => {
    if (misses >= MAX_MISSES) {
      setGameOver(true);
      clearInterval(spawnTimer.current);
      clearInterval(moveTimer.current);
    }
  }, [misses]);

  // Shoot robot
  const shootRobot = (id: number) => {
    if (gameOver) return;
    setRobots((prev) => {
      const index = prev.findIndex((r) => r.id === id);
      if (index === -1) return prev;
      const updated = [...prev];
      updated.splice(index, 1);
      setScore((s) => s + 1);
      return updated;
    });
  };

  // Restart
  const restartGame = () => {
    setRobots([]);
    setScore(0);
    setMisses(0);
    setGameOver(false);
    nextRobotId.current = 1;
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-900 text-white py-10">
      <h1 className="text-3xl font-bold mb-4">🤖 War Robots Shooter</h1>
      <p className="mb-6 text-gray-300">
        Click on enemy robots before they reach your base. Miss 5 and it's game over!
      </p>

      <div
        style={{
          width: GAME_WIDTH,
          height: GAME_HEIGHT,
          border: "3px solid #333",
          backgroundColor: "#111",
          position: "relative",
          overflow: "hidden",
          borderRadius: 10,
          userSelect: "none",
        }}
      >
        {/* Scoreboard */}
        <div style={{ position: "absolute", top: 10, left: 10, fontWeight: "bold" }}>
          Score: {score}
        </div>
        <div style={{ position: "absolute", top: 10, right: 10, fontWeight: "bold" }}>
          Misses: {misses} / {MAX_MISSES}
        </div>

        {/* Robots */}
        {robots.map((r) => (
          <div
            key={r.id}
            onClick={() => shootRobot(r.id)}
            style={{
              position: "absolute",
              width: ROBOT_SIZE,
              height: ROBOT_SIZE,
              backgroundColor: "#00aaff",
              borderRadius: "15%",
              top: r.top,
              left: r.left,
              cursor: "pointer",
              boxShadow: "0 0 15px 2px #00ffff88",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              color: "#fff",
              fontSize: 24,
            }}
          >
            🤖
          </div>
        ))}

        {/* Game Over */}
        {gameOver && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.85)",
              color: "#ff4444",
              fontSize: 36,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 10,
            }}
          >
            <div>Game Over</div>
            <div style={{ marginTop: 20, fontSize: 18 }}>Final Score: {score}</div>
            <button
              onClick={restartGame}
              style={{
                marginTop: 30,
                padding: "10px 20px",
                fontSize: 18,
                cursor: "pointer",
                borderRadius: 8,
                backgroundColor: "#28a745",
                color: "#fff",
              }}
            >
              Restart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
