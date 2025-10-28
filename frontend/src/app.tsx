import React from "react";
import Navbar from "./components/ui/Navbar";
import Footer from "./components/ui/Footer";
import RealtimeRobotScene from "./components/3d/RealtimeRobotScene";

export default function App() {
  return (
    <div className="bg-gray-900 text-white min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="h-[600px] w-full">
          <RealtimeRobotScene />
        </section>
        <section className="p-8">
          <h1 className="text-4xl font-bold mb-4">Welcome to Think Unlimited Robotics</h1>
          <p>Learn, play, and shop robotics with AI-powered 3D robots.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
