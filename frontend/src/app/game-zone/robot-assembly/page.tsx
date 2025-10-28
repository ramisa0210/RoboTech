'use client';

import { useState, useEffect } from 'react';

type PartType =
  | 'base'
  | 'leftarm'
  | 'rightarm'
  | 'head'
  | 'antenna'
  | 'visor'
  | 'laser'
  | 'console';

type Part = {
  type: PartType;
  x: number;
  y: number;
  width: number;
  height: number;
};

const ASSEMBLY_SEQUENCE: PartType[] = [
  'base',
  'leftarm',
  'rightarm',
  'head',
  'antenna',
  'visor',
  'laser',
  'console',
];

export default function RobotAssemblyGame() {
  const [placedParts, setPlacedParts] = useState<PartType[]>([]);
  const [parts, setParts] = useState<PartType[]>(ASSEMBLY_SEQUENCE);
  const [score, setScore] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);

  const getSlotStyle = (type: PartType) => {
    const baseX = 300;
    const baseY = 100;
    const spacing = 70;
    const positions: Record<PartType, { left: number; top: number }> = {
      base: { left: baseX, top: baseY + spacing * 3 },
      leftarm: { left: baseX - spacing, top: baseY + spacing * 2 },
      rightarm: { left: baseX + spacing, top: baseY + spacing * 2 },
      head: { left: baseX, top: baseY + spacing },
      antenna: { left: baseX, top: baseY },
      visor: { left: baseX, top: baseY + spacing },
      laser: { left: baseX + spacing * 1.5, top: baseY + spacing * 2 },
      console: { left: baseX, top: baseY + spacing * 4 },
    };
    return positions[type] || { left: 0, top: 0 };
  };

  const handleClick = (type: PartType) => {
    const currentTarget = ASSEMBLY_SEQUENCE[placedParts.length];
    if (type !== currentTarget) return;

    setPlacedParts((prev) => [...prev, type]);
    setParts((prev) => prev.filter((p) => p !== type));
    setScore((s) => s + 10);

    if (placedParts.length + 1 === ASSEMBLY_SEQUENCE.length) {
      setGameComplete(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-6">
      <h1 className="text-3xl font-bold mb-4">🤖 RoboTech Assembly</h1>
      

      <div className="relative w-[600px] h-[500px] bg-gray-800 rounded-lg border border-gray-700">
        {/* Drop zones */}
        {ASSEMBLY_SEQUENCE.map((type) => {
          const style = getSlotStyle(type);
          return (
            <div
              key={type}
              className="absolute w-16 h-16 border-2 border-dashed border-blue-400 rounded"
              style={{
                left: style.left,
                top: style.top,
                backgroundColor: placedParts.includes(type)
                  ? 'rgba(0,160,255,0.7)'
                  : 'transparent',
                transition: 'background-color 0.3s ease',
              }}
            >
              {placedParts.includes(type) && (
                <div className="w-full h-full flex items-center justify-center font-bold text-white">
                  {type[0].toUpperCase()}
                </div>
              )}
            </div>
          );
        })}

        {/* Clickable parts */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
          {parts.map((type) => (
            <button
              key={type}
              onClick={() => handleClick(type)}
              className="w-10 h-10 bg-blue-500 hover:bg-blue-600 rounded text-white font-bold"
            >
              {type[0].toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Score */}
      <div className="mt-6 text-lg">Score: {score}</div>

      {/* Completion */}
      {gameComplete && (
        <div className="mt-6 text-green-400 text-xl font-bold">🎉 Robot Assembled Successfully!</div>
      )}
    </div>
  );
}
