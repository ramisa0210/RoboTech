import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/Product.js"; // make sure Product model exists

dotenv.config({ path: 'C:/Users/HP/Documents/RABAAT/backend/.env' });

const products = [
  { 
    name: "Smart Robot Alpha", 
    slug: "smart-robot-alpha", 
    description: "Intelligent robot.", 
    price: 199, 
    stock: 10, 
    images: ["/images/rob-01.jpg"] 
  },
  { 
    name: "Robo Arm Kit", 
    slug: "robo-arm-kit", 
    description: "Build your own robotic arm.", 
    price: 149, 
    stock: 8, 
    images: ["/images/rob-11.jpg"] 
  },
  { 
    name: "AI Rover", 
    slug: "ai-rover", 
    description: "Smart rover for coding.", 
    price: 249, 
    stock: 5, 
    images: ["/images/cov.jpg"] 
  },
  { 
    name: "Front Sensor Bot", 
    slug: "front-sensor-bot", 
    description: "Front sensors for obstacles.", 
    price: 129, 
    stock: 12, 
    images: ["/images/front.jpg"] 
  },
  { 
    name: "Side Walker Robot", 
    slug: "side-walker-robot", 
    description: "Walking robot with side steps.", 
    price: 139, 
    stock: 6, 
    images: ["/images/side.jpg"] 
  },
  { 
    name: "Ball Picker Robot", 
    slug: "ball-picker-robot", 
    description: "Detects and picks balls.", 
    price: 159, 
    stock: 7, 
    images: ["/images/ball.jpg"] 
  },
  { 
    name: "Sky Drone Bot", 
    slug: "sky-drone-bot", 
    description: "Lightweight aerial drone.", 
    price: 299, 
    stock: 4, 
    images: ["/images/sky.jpg"] 
  },
  { 
    name: "Robo Parts Kit", 
    slug: "robo-parts-kit", 
    description: "DIY robot parts.", 
    price: 89, 
    stock: 20, 
    images: ["/images/part.jpg"] 
  },
  { 
    name: "Robo Buddy", 
    slug: "robo-buddy", 
    description: "Friendly robot buddy.", 
    price: 179, 
    stock: 9, 
    images: ["/images/robb.jpg"] 
  },
  { 
    name: "Runner Robot", 
    slug: "runner-robot", 
    description: "High-speed running robot.", 
    price: 189, 
    stock: 6, 
    images: ["/images/run.jpg"] 
  },
  { 
    name: "Pink Explorer Bot", 
    slug: "pink-explorer-bot", 
    description: "Pink exploration bot.", 
    price: 159, 
    stock: 5, 
    images: ["/images/pink.jpg"] 
  },
  { 
    name: "Yellow Guard Bot", 
    slug: "yellow-guard-bot", 
    description: "Security robot.", 
    price: 169, 
    stock: 5, 
    images: ["/images/yellow.jpg"] 
  },
  { 
    name: "Advanced Robo Arm", 
    slug: "advanced-robo-arm", 
    description: "Advanced robotic arm with precision control.", 
    price: 299, 
    stock: 7, 
    images: ["/images/rob-1.jpg"] 
  },
  { 
    name: "Triple Sensor Bot", 
    slug: "triple-sensor-bot", 
    description: "Robot with three sensors for enhanced awareness.", 
    price: 189, 
    stock: 10, 
    images: ["/images/rob-111.jpg"] 
  },
  { 
    name: "Stealth Drone", 
    slug: "stealth-drone", 
    description: "A quiet drone for covert operations.", 
    price: 399, 
    stock: 3, 
    images: ["/images/sky.jpg"] 
  },
  { 
    name: "Robo Pet", 
    slug: "robo-pet", 
    description: "A loyal robot companion.", 
    price: 129, 
    stock: 15, 
    images: ["/images/robb.jpg"] 
  },
  { 
    name: "Heavy Duty Rover", 
    slug: "heavy-duty-rover", 
    description: "A powerful rover for tough terrains.", 
    price: 349, 
    stock: 4, 
    images: ["/images/cov.jpg"] 
  },
  { 
    name: "DIY Bot Kit", 
    slug: "diy-bot-kit", 
    description: "A kit to build your own custom bot.", 
    price: 119, 
    stock: 25, 
    images: ["/images/part.jpg"] 
  },
  { 
    name: "Aqua Bot", 
    slug: "aqua-bot", 
    description: "A waterproof robot for underwater exploration.", 
    price: 219, 
    stock: 6, 
    images: ["/images/run.jpg"] 
  },
  { 
    name: "Guardian Bot", 
    slug: "guardian-bot", 
    description: "A robot to guard your home.", 
    price: 259, 
    stock: 8, 
    images: ["/images/front.jpg"] 
  },
  { 
    name: "Spider Bot", 
    slug: "spider-bot", 
    description: "A six-legged robot that can climb walls.", 
    price: 229, 
    stock: 5, 
    images: ["/images/side.jpg"] 
  }
];

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB connected");

    await Product.deleteMany();
    await Product.insertMany(products);

    console.log("✅ Products imported successfully");
    process.exit();
  } catch (err) {
    console.error("❌ Error importing products:", err.message);
    process.exit(1);
  }
};

importData();