'use client';

import { useState } from 'react';
import LessonCard from "@/components/courses/LessonCard";
import Badge from "@/components/misc/Badge";

// Simple SVG icons
const PlayIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z"/>
  </svg>
);

const ShieldIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
  </svg>
);

const LightbulbIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/>
  </svg>
);

const UsersIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
  </svg>
);

const AwardIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17 3c-1.1 0-2 .9-2 2 0 .6.3 1.1.7 1.5-1.5 1-2.7 2.9-2.7 5.5 0 .9.2 1.8.5 2.5-1.9.4-3.5 1.9-3.5 3.5 0 1.9 1.6 3.5 3.5 3.5 1.4 0 2.6-.8 3.2-2h1.8c.6 1.2 1.8 2 3.2 2 1.9 0 3.5-1.6 3.5-3.5 0-1.6-1.2-3.1-2.8-3.5.4-.7.6-1.5.6-2.4 0-2.6-1.2-4.5-2.7-5.5.4-.4.7-.9.7-1.5 0-1.1-.9-2-2-2z"/>
  </svg>
);

const BookOpenIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z"/>
  </svg>
);

export default function KidsPage() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeTab, setActiveTab] = useState('lessons');

  const lessons = [
    { title: "Build a Simple Robot", description: "Learn to assemble a DIY robot with easy step-by-step instructions.", badge: "🤖", level: "Beginner", duration: "45 min" },
    { title: "Robot Coding Basics", description: "Control your robot with simple block-based programming.", badge: "💻", level: "Beginner", duration: "1 hour" },
    { title: "AI for Kids", description: "Understand AI concepts through fun, interactive projects.", badge: "🧠", level: "Intermediate", duration: "1.5 hours" },
    { title: "Robot Art", description: "Create amazing art with drawing robots and creative coding.", badge: "🎨", level: "Beginner", duration: "30 min" },
    { title: "Space Robots", description: "Explore how robots help us discover space and other planets.", badge: "🚀", level: "Intermediate", duration: "1 hour" },
    { title: "Eco Robots", description: "Build robots that help protect our environment and planet.", badge: "🌱", level: "Advanced", duration: "2 hours" }
  ];

  const safetyRules = [
    { icon: <ShieldIcon />, text: "Always ask an adult for help with tools and electricity" },
    { icon: <ShieldIcon />, text: "Keep small parts away from pets and small children" },
    { icon: <ShieldIcon />, text: "Test batteries carefully and never short-circuit them" },
    { icon: <ShieldIcon />, text: "Work in a clean, well-lit area with plenty of space" },
    { icon: <ShieldIcon />, text: "Take breaks every 30 minutes to rest your eyes and hands" }
  ];

  const materials = [
    "Basic robotics kit or DIY materials",
    "Safety goggles and gloves",
    "Rechargeable batteries",
    "Computer or tablet for programming",
    "Simple tools (screwdrivers, pliers)"
  ];

  const bgClass = theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900';
  const cardBg = theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-900';

  return (
    <div className={`min-h-screen transition-colors duration-500 ${bgClass} pt-20`}>
      <div className="container mx-auto px-4 py-12">
        {/* Theme toggle button */}
        <div className="flex justify-end mb-6">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors"
          >
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>

        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className={`text-5xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            🤖 Kids Robotics Hub
          </h1>
          <p className={`text-xl mb-8 max-w-3xl mx-auto ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Welcome to the most exciting robotics adventure! Learn, build, and create amazing robots 
            while having tons of fun. Perfect for young inventors and future engineers!
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <Badge icon={<AwardIcon />} text="Ages 8-14" color="purple" />
            <Badge icon={<BookOpenIcon />} text="25+ Lessons" color="blue" />
            <Badge icon={<UsersIcon />} text="10,000+ Students" color="green" />
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="flex justify-center mb-12">
          <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'} rounded-2xl p-2 shadow-lg flex`}>
            {['lessons', 'safety', 'materials', 'videos'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                    : `${theme === 'dark' ? 'text-gray-300 hover:text-purple-400' : 'text-gray-700 hover:text-purple-600'}`
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Lessons Section */}
        {activeTab === 'lessons' && (
          <section className="mb-16">
            <div className="text-center mb-12">
              <h2 className={`text-4xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                🎯 Fun Learning Paths
              </h2>
              <p className={`text-lg max-w-2xl mx-auto ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                Choose your adventure! Each lesson is designed to be engaging, educational, 
                and most importantly - super fun!
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {lessons.map((lesson, idx) => (
                <LessonCard key={idx} title={lesson.title} description={lesson.description} badge={lesson.badge} level={lesson.level} duration={lesson.duration} theme={theme} />
              ))}
            </div>
          </section>
        )}

        {/* Safety Section */}
        {activeTab === 'safety' && (
          <section className={`${cardBg} rounded-3xl p-8 shadow-2xl mb-16 transition-colors duration-500`}>
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold mb-4">⚠️ Safety First, Superhero!</h2>
              <p className="text-lg">
                Every great inventor follows safety rules. Here's how to stay safe while having fun:
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {safetyRules.map((rule, idx) => (
                <div key={idx} className={`flex items-start gap-4 p-4 rounded-2xl ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-900'}`}>
                  <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-purple-700 text-purple-300' : 'bg-purple-200 text-purple-700'}`}>
                    {rule.icon}
                  </div>
                  <p className="font-medium">{rule.text}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Materials Section */}
        {activeTab === 'materials' && (
          <section className={`${cardBg} rounded-3xl p-8 shadow-2xl mb-16 transition-colors duration-500`}>
            <h2 className="text-4xl font-bold mb-8 text-center">🧰 Your Robotics Toolkit</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-2xl font-semibold mb-4">What You'll Need:</h3>
                <ul className="space-y-3">
                  {materials.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl p-6 text-white">
                <h3 className="text-xl font-semibold mb-4">🎁 Starter Kits</h3>
                <p className="mb-4">We recommend these beginner-friendly kits available in our shop:</p>
                <ul className="space-y-2 text-sm">
                  <li>• RoboKit Junior - Perfect for ages 8-10</li>
                  <li>• TechBuilder Pro - Great for ages 11-14</li>
                  <li>• Creative Coder Pack - For artistic robots</li>
                </ul>
                <button className="mt-6 px-4 py-2 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                  Browse Kits
                </button>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'videos' && (
          <section className="mb-16">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                🎥 Video Tutorials
              </h2>
              <p className="text-lg text-gray-700 max-w-2xl mx-auto">
                Watch, learn, and create! Our video tutorials make robotics easy and fun to understand.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 items-start">
              {/* Main Video */}
              <div className="bg-white rounded-3xl p-6 shadow-2xl">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-purple-600">
                    <PlayIcon />
                  </span>
                  DIY: Make Your First Robot
                </h3>
                <div className="aspect-video bg-black rounded-2xl overflow-hidden mb-4">
      <video
        controls
        className="w-full h-full object-cover"
        poster="/images/cov.jpg" // Optional: add a poster image
      >
        <source src="/diy.mp4" type="video/mp4" />
        <source src="/diy.webm" type="video/webm" /> {/* Optional: add webm format for better browser support */}
        Your browser does not support the video tag.
      </video>
    </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Duration: 15:30</span>
                    <span className="text-sm text-gray-600">Difficulty: 🟢 Easy</span>
                  </div>
                  <p className="text-gray-700">
                    Learn how to build a simple robot that can move, avoid obstacles, and even dance! 
                    Perfect for complete beginners.
                  </p>
                </div>
              </div>

              {/* Video List */}
              <div className="space-y-6">
                {[
                  { title: "Coding Your First Robot", duration: "12:45", level: "Beginner" },
                  { title: "Robot Dance Party", duration: "8:20", level: "Easy" },
                  { title: "Building a Solar Robot", duration: "18:30", level: "Intermediate" },
                  { title: "Robot Art Project", duration: "14:15", level: "Easy" }
                ].map((video, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
                    <div className="flex gap-4">
                      <div className="w-24 h-16 bg-gradient-to-br from-purple-200 to-blue-200 rounded-lg flex items-center justify-center">
                        <span className="text-purple-600">
                          <PlayIcon />
                        </span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800 mb-1">{video.title}</h4>
                        <div className="flex justify-between items-center text-sm text-gray-600">
                          <span>{video.duration}</span>
                          <span>{video.level}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

         {/* Call to Action */}
        <section className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">Ready to Become a Robot Master?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of kids who are already building amazing robots and having fun with technology!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-white text-purple-600 rounded-2xl font-semibold hover:shadow-2xl transition-shadow">
              Start Learning Now
            </button>
            <button className="px-8 py-4 border-2 border-white text-white rounded-2xl font-semibold hover:bg-white hover:text-purple-600 transition-all">
              Explore More Projects
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}