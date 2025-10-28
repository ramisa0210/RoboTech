const responses = {
  "hello": "Hello there! How can I help you today?",
  "how are you": "I am a robot, but I'm feeling fantastic! Thanks for asking.",
  "what is your name": "I am a Robotech assistant. I don't have a name yet.",
  "what can you do": "I can answer your questions, and soon I'll be able to control the robot in the 3D view!",
  "tell me a joke": "Why don't scientists trust atoms? Because they make up everything!",
  "wave": "I will wave for you.",
  "jump": "I will jump for you.",
  "dance": "I will dance for you.",
  "default": "I'm not sure how to answer that. I am still learning. Try asking me something else."
};

export const chatAI = async (req, res) => {
  const { message } = req.body;
  const lowerCaseMessage = message.toLowerCase();
  
  let reply = responses.default;

  for (const keyword in responses) {
    if (lowerCaseMessage.includes(keyword)) {
      reply = responses[keyword];
      break;
    }
  }

  res.json({ reply });
};