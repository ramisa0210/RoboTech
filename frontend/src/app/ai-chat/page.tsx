'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Mic, Bot, ArrowLeft, VolumeX } from 'lucide-react';
import axios from 'axios';
import ChatMessage from '../../components/chatbot/ChatMessage';

export default function AiChatPage() {
  const [messages, setMessages] = useState([
    { sender: 'ai', text: "Hello! I'm your friendly robot assistant. How can I help you today?" },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMouthMoving, setIsMouthMoving] = useState(false); // NEW for mouth animation

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const roboAudioRef = useRef<HTMLAudioElement>(null); // NEW audio ref

  // predefined Q&A
  const predefinedQA: Record<string, string> = {
    "who are you": "I am Chitti Robot 2.0, inspired by Rajnikant's movie character!",
    "who created you?": "I was created by Waziha Mam.",
    "tell me a joke": "Why don't robots ever get tired? Because they recharge overnight!",
    "how are you?": "I am always running at 100 percent efficiency!",
    "what can you do?": "I can chat with you, answer your questions, and assist with tasks.",
    "how to make diy robot": "To make a DIY robot, start with a chassis, add motors, connect an Arduino or Raspberry Pi, and use sensors for control.",
    "tell me more": "To make a DIY robot, start with a microcontroller like Arduino, connect motors, sensors, and a power source. Then, program it using C++ or Python.",
    "benefits of robot": "Robots can help in healthcare, manufacturing, education, and daily life by improving efficiency and reducing human effort.",
    "what is ai": "Artificial Intelligence is the simulation of human intelligence in machines that can learn, reason, and make decisions.",
    "what is machine learning": "Machine Learning is a subset of AI where systems learn from data and improve automatically without being explicitly programmed.",
    "who invented the first robot": "The first industrial robot was invented by George Devol in 1954, called Unimate.",
    "how do robots help in healthcare": "Robots assist in surgeries, rehabilitation, patient care, and delivering medicines in hospitals.",
    "give your intro": "I am Chitti Robot 2.0, inspired by Rajnikant's movie character!" // NEW special case
  };

  // Optimize video playback
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playsInline = true;
      videoRef.current.muted = true;
      videoRef.current.setAttribute('muted', '');
      videoRef.current.setAttribute('playsinline', '');
    }
  }, []);

  // auto scroll
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setIsListening(true);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          alert('Microphone access is not allowed. Please enable microphone permissions in your browser settings.');
        }
      };

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setTimeout(() => handleSendMessage(), 500);
      };
    }
  }, []);

  // text-to-speech (Chitti voice simulation)
  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      // Stop any ongoing speech
      window.speechSynthesis.cancel();
      
      const voices = speechSynthesis.getVoices();
      const chittiVoice =
        voices.find((v) => v.name.toLowerCase().includes('google uk english male')) ||
        voices.find((v) => v.name.toLowerCase().includes('english')) ||
        voices[0];

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = chittiVoice;
      utterance.pitch = 0.7; // deep voice
      utterance.rate = 0.9;  // robotic slow style
      utterance.volume = 1;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleSendMessage = async () => {
    if (input.trim() === '') return;

    const newMessages = [...messages, { sender: 'user', text: input }];
    setMessages(newMessages);
    const messageToSend = input.toLowerCase().trim();
    setInput('');
    setIsTyping(true);

    // normalize input
    const normalizedInput = messageToSend.toLowerCase().replace(/[^\w\s]/gi, '');

    // --- Special case: "give your intro"
    if (normalizedInput.includes("give your intro")) {
      const aiResponse = { sender: 'ai', text: predefinedQA["give your intro"] };
      setMessages((prev) => [...prev, aiResponse]);

      // play robo.mp3
      if (roboAudioRef.current) {
        roboAudioRef.current.currentTime = 0;
        roboAudioRef.current.play().catch((err) => console.error("Audio play error:", err));
        setIsMouthMoving(true);
        roboAudioRef.current.onended = () => setIsMouthMoving(false);
      }

      setIsTyping(false);
      return;
    }

    // check predefined answers
    let foundMatch = false;
    for (const [question, answer] of Object.entries(predefinedQA)) {
      const normalizedQuestion = question.toLowerCase().replace(/[^\w\s]/gi, '');
      if (normalizedInput.includes(normalizedQuestion) || normalizedQuestion.includes(normalizedInput)) {
        const aiResponse = { sender: 'ai', text: answer };
        setMessages((prev) => [...prev, aiResponse]);
        speak(answer);
        setIsTyping(false);
        foundMatch = true;
        break;
      }
    }

    if (foundMatch) return;

    // fallback API
    try {
      const response = await axios.post('http://localhost:5000/api/ai', { message: messageToSend });
      const aiReply = response.data.reply;

      const aiResponse = { sender: 'ai', text: aiReply };
      setMessages((prev) => [...prev, aiResponse]);
      speak(aiReply);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorResponse = { sender: 'ai', text: "Sorry, I'm having trouble connecting. Please try again later." };
      setMessages((prev) => [...prev, errorResponse]);
      speak(errorResponse.text);
    } finally {
      setIsTyping(false);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }
    try {
      recognitionRef.current.start();
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      alert('Error accessing microphone. Please check your permissions.');
    }
  };

  return (
    <div className="min-h-screen w-full">
      {/* Hidden robo.mp3 */}
      <audio ref={roboAudioRef} src="/assets/robo.mp3" preload="auto" />

      {!isChatOpen ? (
        // Landing Page
        <div className="relative h-screen w-full flex items-center overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover brightness-110 contrast-125 saturate-120"
            preload="auto"
          >
            <source src="/bg.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/30"></div>

          {/* Floating blobs */}
          <div className="absolute top-1/4 left-1/4 w-20 h-20 bg-purple-500/30 rounded-full animate-float1"></div>
          <div className="absolute top-1/3 right-1/4 w-16 h-16 bg-blue-500/30 rounded-full animate-float2"></div>
          <div className="absolute bottom-1/4 left-1/3 w-24 h-24 bg-pink-500/30 rounded-full animate-float3"></div>

          {/* Content */}
          <div className="relative z-10 text-left px-8 md:px-20 animate-float4">
            <h2 className="text-xl md:text-2xl text-purple-200 mb-2 font-semibold drop-shadow-md">INTRODUCING</h2>
            <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight drop-shadow-lg">
              NEW ROBOT <br /> ASSISTANT FOR YOU!
            </h1>
            <button
              onClick={() => setIsChatOpen(true)}
              className="mt-6 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-lg rounded-xl shadow-lg transition-all hover:scale-105 transform duration-300 animate-pulse"
            >
              Open Assistant
            </button>
          </div>
        </div>
      ) : (
        // Chat Interface
        <div className="min-h-screen bg-gradient-to-br from-gray-900 to-purple-900 text-white flex flex-col p-4 md:p-6">
          <button
            onClick={() => setIsChatOpen(false)}
            className="mb-4 flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-lg shadow-lg hover:scale-105 transition-transform self-start"
          >
            <ArrowLeft size={20} /> Back to Intro
          </button>

          <h1 className="text-3xl font-bold mb-4 text-center text-purple-200 drop-shadow-md">AI Robot Chat</h1>
          <div className="flex-1 grid md:grid-cols-2 gap-6 overflow-hidden">
            {/* Robot / Animation */}
            <div className="bg-gray-800/90 p-4 rounded-2xl shadow-2xl flex items-center justify-center border border-purple-500/30 animate-float1 relative">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover rounded-lg brightness-110 contrast-125"
                preload="auto"
              >
                <source src="/bg.mp4" type="video/mp4" />
              </video>
              {isMouthMoving && (
                <div className="absolute bottom-10 w-16 h-6 bg-pink-500 rounded-full animate-pulse"></div>
              )}
            </div>

            {/* Chat Interface */}
            <div className="bg-gray-800/90 rounded-2xl shadow-2xl flex flex-col h-full border border-purple-500/30">
              <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto custom-scrollbar">
                {messages.map((msg, index) => (
                  <ChatMessage key={index} message={msg} />
                ))}
                {isTyping && (
                  <div className="flex items-start gap-3 my-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-md">
                      <Bot size={20} />
                    </div>
                    <div className="px-4 py-2 rounded-lg max-w-lg bg-gray-700 text-gray-200 rounded-bl-none">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-300"></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-gray-700/50">
                <div className="flex items-center bg-gray-700 rounded-xl">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask the robot anything..."
                    className="flex-1 p-3 bg-transparent focus:outline-none placeholder-gray-400"
                  />
                  {isSpeaking ? (
                    <button
                      onClick={stopSpeaking}
                      className="p-3 text-red-400 hover:text-red-300 transition-colors"
                      title="Stop speaking"
                    >
                      <VolumeX size={20} />
                    </button>
                  ) : (
                    <button
                      onClick={handleVoiceInput}
                      className={`p-3 transition-colors ${
                        isListening 
                          ? 'text-red-500 animate-pulse' 
                          : 'text-gray-400 hover:text-white'
                      }`}
                      title="Voice input"
                    >
                      <Mic size={20} />
                    </button>
                  )}
                  <button
                    onClick={handleSendMessage}
                    className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-r-xl hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50"
                    disabled={!input.trim() || isTyping}
                  >
                    <Send size={20} />
                  </button>
                </div>
                <div className="mt-2 text-xs text-gray-400 flex justify-between">
                  <span>
                    {isListening 
                      ? "Listening... Speak now" 
                      : isSpeaking 
                        ? "Robot is speaking" 
                        : "Press microphone for voice input"}
                  </span>
                  <span>{isListening && <span className="inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
