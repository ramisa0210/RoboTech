import Link from "next/link";
import { Course } from "../../types";

interface Props {
  course: Course;
}

export default function CourseCard({ course }: Props) {
  return (
    <Link href={`/courses/${course.slug}`}>
      <div className="glass-card hover:shadow-lg transition duration-300 p-4 rounded-lg">
        <img src={course.thumbnail} alt={course.title} className="w-full h-40 object-cover rounded-lg mb-2" />
        <h3 className="text-xl font-bold">{course.title}</h3>
        <p className="text-sm mb-1">{course.description}</p>
      </div>
    </Link>
  );
}
