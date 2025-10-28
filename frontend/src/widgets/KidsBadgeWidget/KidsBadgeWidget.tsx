interface KidsBadgeProps {
  badge: string;
  title: string;
}

export default function KidsBadgeWidget({ badge, title }: KidsBadgeProps) {
  return (
    <div className="flex flex-col items-center p-4 bg-gray-800 rounded-lg shadow hover:shadow-lg">
      <div className="text-5xl">{badge}</div>
      <p className="mt-2 text-white font-bold">{title}</p>
    </div>
  );
}
