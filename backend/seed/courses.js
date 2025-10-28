import mongoose from "mongoose";
import dotenv from "dotenv";
import Course from "../models/Course.js";

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected for seeding courses"))
  .catch(err => console.log(err));

const courses = [
  {
    title: "Build a Simple Robot",
    description: "Learn how to assemble a DIY robot from scratch.",
    slug: "build-simple-robot",
    lessons: [
      {
        title: "Introduction to Robotics",
        videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        glbModelUrl: "/models/lesson1.glb",
        content: "Basic robotics concepts, motors, and sensors."
      },
      {
        title: "Assemble the Robot",
        videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        glbModelUrl: "/models/lesson2.glb",
        content: "Step-by-step robot assembly instructions."
      }
    ]
  },
  {
    title: "AI Robot Dog Programming",
    description: "Learn to program your AI robot dog.",
    slug: "ai-robot-dog-programming",
    lessons: [
      {
        title: "Introduction to AI Dog",
        videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        glbModelUrl: "/models/lesson3.glb",
        content: "Learn AI basics and robot dog interactions."
      }
    ]
  }
];

const seedCourses = async () => {
  try {
    await Course.deleteMany();
    await Course.insertMany(courses);
    console.log("Courses seeded!");
    mongoose.disconnect();
  } catch (err) {
    console.log(err);
    mongoose.disconnect();
  }
};

seedCourses();
