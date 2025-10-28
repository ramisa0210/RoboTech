"use client";
import Link from "next/link";
import Image from "next/image";

const games = [
     
  {
    slug: "war-robots",
    title: "War Robots",
    desc: "Multiplayer mech shooter with real-time 6v6 battles. Fast-paced and customizable.",
    img: "/images/WAR.jpg",
    studio: "Plarium",
  },
  {
    slug: "zombie",
    title: "Zombie Shooter",
    desc: "Click to shoot zombies before they reach you. Survive as long as possible!",
    img: "/images/zombie.jpg",
    studio: "Indie",
  },

  {
    slug: "titanfall-2",
    title: "Titanfall 2",
    desc: "Story-driven FPS with epic titan battles and fast infantry combat.",
    img: "/images/TITANFALL.jpg",
    studio: "Plarium",
  },
  {
    slug: "robot-assembly",
    title: "Robot Assembly",
    desc: "Build and customize robots using parts and creative mechanics.",
    img: "/images/assemly.jpeg",
    studio: "GamePix",
  },
  
   {
    slug: "machinarium",
    title: "Machinarium",
    desc: "Hand-drawn puzzle adventure about a small robot saving his city.",
    img: "/images/assem.avif",
    studio: "Amanita Design",
  },
  {
    slug: "mayan-death-robots",
    title: "Mayan Death Robots",
    desc: "Explosive tactical robot battles against alien invaders with retro vibes.",
    img: "/images/mayan.jpg",
    studio: "Plarium",
  },
 
];

export default function GameZone() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black py-16 px-6">
      <h1 className="text-4xl md:text-5xl font-bold text-center text-white mb-12">
        🎮 Game Zone
      </h1>

      <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
        {games.map((game) => (
          <div
            key={game.slug}
            className="bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:scale-105 transform transition"
          >
            <Image
              src={game.img}
              alt={game.title}
              width={500}
              height={300}
              className="w-full h-48 object-cover"
            />
            <div className="p-5">
              <h2 className="text-xl font-bold text-white">{game.title}</h2>
              <p className="text-gray-400 text-sm mt-1 italic">{game.studio}</p>
              <p className="text-gray-300 text-sm mt-3">{game.desc}</p>
              <Link
                href={`/game-zone/${game.slug}`}
                className="inline-block mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
              >
                Play Now
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
