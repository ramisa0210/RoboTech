'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function HomePage() {
  const [isMounted, setIsMounted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setIsMounted(true);

    // Try to autoplay video
    const tryPlayVideo = () => {
      if (videoRef.current) {
        videoRef.current.play().catch(() => {
          document.addEventListener('click', tryPlayVideo, { once: true });
        });
      }
    };

    tryPlayVideo();
    return () => {
      document.removeEventListener('click', tryPlayVideo);
    };
  }, []);

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8 } }
  };

  const staggerChildren = {
    visible: { transition: { staggerChildren: 0.15 } }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Video - Full opacity like AI chat intro */}
        <div className="absolute inset-0 z-0">
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover opacity-100"
          >
            <source src="/bg.mp4" type="video/mp4" />
          </video>
          {/* Light overlay for better text readability */}
          <div className="absolute inset-0 bg-black/20"></div>
        </div>

        {/* 3D Animated Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute top-20 left-20 w-32 h-32 rounded-full bg-purple-600/40 blur-3xl"
            animate={{ y: [0, -30, 0] }}
            transition={{ repeat: Infinity, duration: 6 }}
          />
          <motion.div
            className="absolute bottom-20 right-20 w-40 h-40 rounded-full bg-blue-500/40 blur-3xl"
            animate={{ y: [0, 40, 0] }}
            transition={{ repeat: Infinity, duration: 8 }}
          />
          <motion.div
            className="absolute top-1/3 right-1/4 w-24 h-24 rounded-full bg-cyan-400/30 blur-3xl"
            animate={{ 
              scale: [1, 1.3, 1],
              rotate: [0, 180, 360]
            }}
            transition={{ repeat: Infinity, duration: 12 }}
          />
        </div>

         {/* Hero Content */}
        <div className="relative z-10 container mx-auto px-6 text-center lg:text-left">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerChildren}
            className="max-w-2xl lg:max-w-3xl"
          >
            <motion.h1 
              variants={fadeInUp}
              className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight drop-shadow-lg"
            >
              Building the Future with{" "}
              <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                Robotics
              </span>
            </motion.h1>
            <motion.p 
              variants={fadeInUp}
              className="text-lg md:text-xl text-gray-300 mb-10"
            >
              Discover the latest in robotics technology, from AI-powered
              automation to educational kits for all skill levels. Join our
              community of innovators and enthusiasts.
            </motion.p>
            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <Link
                href="/shop"
                            className="mt-6 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-lg rounded-xl shadow-lg transition-all hover:scale-105 transform duration-300 animate-pulse"

              >
                Explore Products
              </Link>
              <Link
                href="/courses"
className="mt-6 px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold text-lg rounded-xl shadow-lg transition-all hover:scale-105 transform duration-300"
              >
                Learn Robotics
              </Link>
            </motion.div>
          </motion.div>
        </div>


        {/* Scroll indicator */}
        <motion.div 
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-6 h-10 border-2 border-purple-400 rounded-full flex justify-center">
            <motion.div
              className="w-1 h-3 bg-purple-400 rounded-full mt-2"
              animate={{ opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}
            />
          </div>
        </motion.div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-20 px-6 relative">
        <div className="container mx-auto">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-center mb-16"
          >
            Why Choose <span className="text-purple-400">RoboTech</span>
          </motion.h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "🚀",
                title: "Cutting-Edge Technology",
                desc: "Our robots use the latest AI, computer vision, and ML advancements for unmatched performance.",
              },
              {
                icon: "🎓",
                title: "Educational Resources",
                desc: "From beginner to expert, explore structured courses, tutorials, and project guides.",
              },
              {
                icon: "🤝",
                title: "Vibrant Community",
                desc: "Collaborate with thousands of enthusiasts, researchers, and engineers worldwide.",
              },
            ].map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: i * 0.2 }}
                viewport={{ once: true }}
                className="p-8 rounded-2xl bg-gray-900/70 backdrop-blur-xl border border-purple-600/30 shadow-lg hover:shadow-purple-500/40 transition-all hover:scale-105 group"
                whileHover={{ rotateY: 5, rotateX: 5 }}
              >
                <div className="text-5xl mb-4">{f.icon}</div>
                <h3 className="text-2xl font-semibold mb-4 text-white">{f.title}</h3>
                <p className="text-gray-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLORE ROBOTECH SECTION - Exact text as specified */}
      <section className="py-20 px-6 bg-gradient-to-br from-gray-950 to-gray-900">
        <div className="container mx-auto">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl text-center font-bold mb-6"
          >
            Explore <span className="text-purple-400">RoboTech</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-gray-400 text-center mb-12 max-w-2xl mx-auto"
          >
            Learn, build, and play with robotics. Shop products, join courses, try games, chat with AI, and engage kids.
          </motion.p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {[
              { icon: "🛒", label: "Shop Robots", link: "/shop" },
              { icon: "📚", label: "Learning Courses", link: "/learning" },
              { icon: "🎮", label: "Game Zone", link: "/game-zone" },
              { icon: "💬", label: "AI Chatbot", link: "/ai-chat" },
              { icon: "🧒", label: "Kids Hub", link: "/kids" },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.1, rotate: 2 }}
                className="p-6 rounded-xl bg-gray-800/80 border border-purple-700/40 shadow-lg hover:shadow-purple-500/40 transition text-center cursor-pointer group"
              >
                <Link href={item.link}>
                  <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform duration-300">{item.icon}</div>
                  <h3 className="font-semibold text-white group-hover:text-purple-300 transition-colors">{item.label}</h3>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TECHNOLOGY SHOWCASE */}
      <section className="py-20 px-6 relative">
        <div className="container mx-auto">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-center mb-16"
          >
            Advanced <span className="text-blue-400">Technologies</span>
          </motion.h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "AI & Machine Learning", icon: "🧠", color: "from-purple-500 to-pink-500" },
              { name: "Computer Vision", icon: "👁️", color: "from-blue-500 to-cyan-500" },
              { name: "IoT Integration", icon: "📶", color: "from-green-500 to-emerald-500" },
              { name: "Robotic Systems", icon: "⚙️", color: "from-amber-500 to-orange-500" },
            ].map((tech, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="p-6 rounded-2xl bg-gray-900/80 border border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 text-center group"
                whileHover={{ y: -5 }}
              >
                <div className={`text-4xl mb-3 bg-gradient-to-r ${tech.color} bg-clip-text text-transparent`}>{tech.icon}</div>
                <h3 className="font-semibold text-white group-hover:text-gray-100 transition-colors">{tech.name}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* APPLICATIONS SECTION */}
      <section className="py-20 px-6 bg-gradient-to-b from-gray-900 to-gray-950 relative">
        <div className="container mx-auto">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-center mb-16"
          >
            Real World <span className="text-cyan-400">Applications</span>
          </motion.h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Education & Research",
                description: "Interactive learning platforms for schools and universities",
                icon: "🎓"
              },
              {
                title: "Industrial Automation",
                description: "Efficient manufacturing and logistics solutions",
                icon: "🏭"
              },
              {
                title: "Healthcare Robotics",
                description: "Assistive devices and surgical robots",
                icon: "🏥"
              },
              {
                title: "Agricultural Tech",
                description: "Automated farming and crop monitoring",
                icon: "🌾"
              },
              {
                title: "Space Exploration",
                description: "Rovers and drones for extraterrestrial research",
                icon: "🚀"
              },
              {
                title: "Smart Home",
                description: "Intelligent home assistance systems",
                icon: "🏠"
              },
            ].map((app, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="p-6 rounded-2xl bg-gray-900/80 backdrop-blur-lg border border-purple-600/30 shadow-lg hover:shadow-purple-500/20 transition-all duration-500 group"
                whileHover={{ y: -5 }}
              >
                <div className="text-4xl mb-4 text-purple-400">{app.icon}</div>
                <h3 className="text-xl font-semibold mb-2 text-white group-hover:text-cyan-300 transition-colors">{app.title}</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors">{app.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 px-6 relative">
        <div className="container mx-auto">
          <motion.h3 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="text-3xl font-bold mb-12 text-center"
          >
            What Our <span className="text-purple-400">Community</span> Says
          </motion.h3>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quote:
                  "Great platform for kids and educators. Hands-on lessons and clear course flow.",
                author: "— Ayesha, STEM Teacher",
              },
              {
                quote:
                  "The robot assemblies are intuitive and the community helped me build my first bot.",
                author: "— Adnan, Hobbyist",
              },
              {
                quote:
                  "Fast support and quality kits. Highly recommend for STEM clubs.",
                author: "— Rina, Club Lead",
              },
            ].map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: i * 0.2 }}
                viewport={{ once: true }}
                className="p-8 rounded-2xl bg-gray-900/80 backdrop-blur-lg border border-purple-600/30 shadow-lg hover:scale-105 transition"
                whileHover={{ y: -5 }}
              >
                <p className="text-gray-200 mb-4 italic">"{t.quote}"</p>
                <div className="text-sm text-gray-400">{t.author}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-20 px-6 bg-gradient-to-tr from-gray-900 to-purple-900/30 relative">
        <div className="container mx-auto text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold mb-6"
          >
            Ready to Explore the Future of Robotics?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-gray-300 mb-10 max-w-2xl mx-auto"
          >
            Join thousands of enthusiasts and professionals who are shaping the future with robotics
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <Link
              href="/ai-chat"
              className="inline-block px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold text-lg rounded-xl shadow-lg transition-all hover:scale-105"
            >
              Start Your Journey
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}