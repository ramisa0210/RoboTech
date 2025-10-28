// frontend/src/components/courses/LessonCard.tsx
interface LessonCardProps {
  title: string;
  description: string;
  badge: string;
  level?: string;
  duration?: string;
}

export default function LessonCard({ title, description, badge, level, duration }: LessonCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
      <div className="flex items-start justify-between mb-4">
        <div className="text-4xl">{badge}</div>
        {level && (
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            level === 'Beginner' ? 'bg-green-100 text-green-800' :
            level === 'Intermediate' ? 'bg-blue-100 text-blue-800' :
            'bg-purple-100 text-purple-800'
          }`}>
            {level}
          </span>
        )}
      </div>
      
      <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600 mb-4">{description}</p>
      
      <div className="flex items-center justify-between">
        {duration && (
          <span className="text-sm text-gray-500">⏱️ {duration}</span>
        )}
        <button className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-sm font-semibold hover:shadow-md transition-shadow">
          Start Lesson
        </button>
      </div>
    </div>
  );
}