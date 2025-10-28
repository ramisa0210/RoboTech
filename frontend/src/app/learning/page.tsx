"use client";

import { useEffect, useRef, useState } from "react";
import LessonPlayer3D from "../../components/3d/LessonPlayer3D";

const models = [
  {
    url: "/models/cute_home_robot.glb",
    name: "Home Helper Robot",
    description: "This robot assists with daily chores and smart home tasks. Learn each component step-by-step!",
    color: "from-blue-500 to-purple-600",
    icon: "🏠",
    learningContent: [
      { title: "Mobility System", content: "Omni-directional wheels allow movement in any direction without turning." },
      { title: "Manipulator Arms", content: "Precision grippers can handle objects of various shapes and sizes." },
      { title: "Sensors", content: "LiDAR and cameras enable navigation and object recognition in home environments." }
    ]
  },
  {
    url: "/models/DamagedHelmet.glb",
    name: "Industrial Robot",
    description: "Industrial robot used for precise manufacturing tasks. Explore its sensors and AI brain.",
    color: "from-amber-500 to-orange-600",
    icon: "🏭",
    learningContent: [
      { title: "Hydraulic System", content: "High-pressure hydraulics provide the strength needed for heavy lifting." },
      { title: "Control Unit", content: "Advanced processors coordinate complex movements with millimeter precision." },
      { title: "Safety Features", content: "Multiple emergency stop systems and protective shielding ensure operator safety." }
    ]
  },
  {
    url: "/models/lowpoly.glb",
    name: "Exploration Robot",
    description: "Designed for hazardous environment exploration. Rugged and adaptable to various terrains.",
    color: "from-green-500 to-emerald-600",
    icon: "🌋",
    learningContent: [
      { title: "All-Terrain Tracks", content: "Reinforced tracks allow navigation over rough and unstable surfaces." },
      { title: "Environmental Sensors", content: "Air quality, temperature, and radiation sensors for hazard detection." },
      { title: "Communication Array", content: "Satellite uplink maintains connection even in remote locations." }
    ]
  },
  {
    url: "/models/hy3d.glb",
    name: "Robotic Arm",
    description: "Robotic arm for assembly lines. Understand motors, joints, and control logic.",
    color: "from-emerald-500 to-teal-600",
    icon: "🦾",
    learningContent: [
      { title: "Articulated Joints", content: "Six-axis movement provides human-like dexterity for complex tasks." },
      { title: "Force Feedback", content: "Precision sensors detect resistance and adjust pressure accordingly." },
      { title: "Programming Interface", content: "Intuitive teach pendant allows easy programming of movement sequences." }
    ]
  },
];

export default function LearningPage() {
  const [currentModel, setCurrentModel] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeLearningTab, setActiveLearningTab] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // 3D floating animation for cards
  useEffect(() => {
    let rafs: number[] = [];
    
    const animate = (index: number) => {
      let t = index * 0.3;
      const animateFrame = () => {
        t += 0.01;
        if (refs.current[index]) {
          const y = Math.sin(t) * 8;
          const rx = Math.sin(t * 0.5) * 0.5;
          const ry = Math.cos(t * 0.5) * 0.5;
          refs.current[index]!.style.transform = `translateY(${y}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        }
        rafs[index] = requestAnimationFrame(animateFrame);
      };
      rafs[index] = requestAnimationFrame(animateFrame);
    };

    models.forEach((_, index) => animate(index));
    
    return () => rafs.forEach(raf => cancelAnimationFrame(raf));
  }, []);

  // 3D tilt effect for learning cards
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent, index: number) => {
      if (!cardRefs.current[index]) return;
      
      const card = cardRefs.current[index]!;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateY = (x - centerX) / 25;
      const rotateX = (centerY - y) / 25;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    };
    
    const handleMouseLeave = (index: number) => {
      if (!cardRefs.current[index]) return;
      cardRefs.current[index]!.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
    };
    
    // Add event listeners to all cards
    cardRefs.current.forEach((card, index) => {
      if (card) {
        card.addEventListener('mousemove', (e) => handleMouseMove(e, index));
        card.addEventListener('mouseleave', () => handleMouseLeave(index));
      }
    });
    
    return () => {
      // Clean up event listeners
      cardRefs.current.forEach((card, index) => {
        if (card) {
          card.removeEventListener('mousemove', (e) => handleMouseMove(e, index));
          card.removeEventListener('mouseleave', () => handleMouseLeave(index));
        }
      });
    };
  }, [activeLearningTab]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        nextModel();
      } else if (e.key === 'ArrowLeft') {
        prevModel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const changeModel = (direction: 'next' | 'prev') => {
    if (isTransitioning) return;
    
    setIsTransitioning(true);
    setTimeout(() => {
      if (direction === 'next') {
        setCurrentModel((prev) => (prev + 1) % models.length);
      } else {
        setCurrentModel((prev) => (prev - 1 + models.length) % models.length);
      }
      setActiveLearningTab(0); // Reset learning tab when model changes
      setIsTransitioning(false);
    }, 500);
  };

  const nextModel = () => changeModel('next');
  const prevModel = () => changeModel('prev');

  // Progress indicators
  const progressPercentage = ((currentModel + 1) / models.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-4 md:p-8 space-y-8 overflow-x-hidden">
      {/* Header with 3D effect */}
      <header className="text-center pt-4 relative">
        <div className="absolute inset-0 flex justify-center">
          <div className="relative h-16 w-64">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg blur-lg opacity-30 animate-pulse"></div>
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-green-400 bg-clip-text text-transparent relative z-10">
          3D Robotics Learning
        </h1>
        <p className="text-gray-400 mt-2 relative z-10">Explore robotic components in interactive 3D</p>
      </header>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
        {/* 3D Model Viewer */}
        <div className="space-y-6">
          {/* Progress bar */}
          <div className="w-full max-w-2xl mx-auto lg:mx-0">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-400">Model {currentModel + 1} of {models.length}</span>
              <span className="text-sm text-gray-400">{Math.round(progressPercentage)}%</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-purple-500 to-blue-500 h-2.5 rounded-full transition-all duration-500" 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Model Section */}
          <div className="relative w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden">
            {models.map((model, idx) => (
              <section
                key={idx}
                ref={el => refs.current[idx] = el}
                className={`absolute inset-0 w-full h-full rounded-2xl shadow-2xl overflow-hidden transition-all duration-500 ${
                  idx === currentModel 
                    ? "opacity-100 scale-100 z-10" 
                    : "opacity-0 scale-95 pointer-events-none"
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${model.color} opacity-20`}></div>
                <div className="relative bg-gray-900/80 backdrop-blur-md rounded-2xl h-full flex flex-col p-1">
                  <div className="text-center mb-2 p-4">
                    <div className="text-4xl mb-2 transform transition-transform duration-300 hover:scale-110 inline-block">
                      {model.icon}
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-white">
                      {model.name}
                    </h2>
                    <p className="text-gray-300 mt-2">
                      {model.description}
                    </p>
                  </div>
                  
                  <div className="flex-1 rounded-xl overflow-hidden shadow-lg border border-gray-700/50 bg-black">
                    <LessonPlayer3D modelUrl={model.url} />
                  </div>
                </div>
              </section>
            ))}
          </div>

          {/* Model Navigation */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6">
            <button
              onClick={prevModel}
              disabled={isTransitioning}
              className="group flex items-center justify-center px-6 py-3 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-w-[180px] transform hover:-translate-x-1"
            >
              <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Previous Model
            </button>
            
            <div className="flex space-x-2">
              {models.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentModel(idx);
                    setActiveLearningTab(0);
                  }}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    idx === currentModel 
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 scale-125 shadow-lg shadow-purple-500/50' 
                      : 'bg-gray-600 hover:bg-gray-500'
                  }`}
                  aria-label={`Go to model ${idx + 1}`}
                />
              ))}
            </div>
            
            <button
              onClick={nextModel}
              disabled={isTransitioning}
              className="group flex items-center justify-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-w-[180px] transform hover:translate-x-1 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50"
            >
              Next Model
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Keyboard shortcuts hint */}
          <div className="text-center text-gray-500 text-sm mt-4">
            <p>Use ← → arrow keys to navigate between models</p>
          </div>
        </div>

        {/* Learning Content Section */}
        <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-6 border border-gray-700/30 overflow-hidden">
          <div className="flex items-center mb-6">
            <div className="text-2xl font-bold text-white mr-3">Learning Content</div>
            <div className="h-px flex-1 bg-gradient-to-r from-purple-500/50 to-transparent"></div>
          </div>
          
          {/* Learning Tabs */}
          <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
            {models[currentModel].learningContent.map((item, index) => (
              <button
                key={index}
                onClick={() => setActiveLearningTab(index)}
                className={`px-4 py-2 rounded-lg transition-all duration-300 whitespace-nowrap ${
                  activeLearningTab === index
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {item.title}
              </button>
            ))}
          </div>
          
          {/* Learning Cards with 3D effect */}
          <div className="space-y-6">
            {models[currentModel].learningContent.map((item, index) => (
              <div
                key={index}
                ref={el => cardRefs.current[index] = el}
                className={`p-6 rounded-xl border transition-all duration-500 transform-gpu ${
                  activeLearningTab === index
                    ? 'opacity-100 scale-100 bg-gray-800/50 border-purple-500/30 shadow-lg shadow-purple-500/10'
                    : 'opacity-40 scale-95 bg-gray-800/30 border-gray-700/20'
                }`}
                style={{
                  transformStyle: 'preserve-3d',
                  transition: 'transform 0.1s ease, opacity 0.5s ease, scale 0.5s ease'
                }}
              >
                <h3 className="text-xl font-bold text-white mb-3 flex items-center">
                  <span className="inline-block w-2 h-2 rounded-full bg-purple-500 mr-2"></span>
                  {item.title}
                </h3>
                <p className="text-gray-300 leading-relaxed">{item.content}</p>
                
                {/* Interactive elements */}
                <div className="mt-4 flex space-x-3">
                  <button className="px-3 py-1 text-sm bg-gray-700/50 rounded-lg text-gray-300 hover:bg-gray-700 transition-colors">
                    Learn More
                  </button>
                  <button className="px-3 py-1 text-sm bg-purple-500/10 rounded-lg text-purple-300 hover:bg-purple-500/20 transition-colors">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {/* Additional resources */}
          <div className="mt-8 pt-6 border-t border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-3">Additional Resources</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a href="#" className="p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition-colors group">
                <div className="text-blue-400 group-hover:text-blue-300 transition-colors">Technical Specifications →</div>
              </a>
              <a href="#" className="p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition-colors group">
                <div className="text-blue-400 group-hover:text-blue-300 transition-colors">Maintenance Guide →</div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}