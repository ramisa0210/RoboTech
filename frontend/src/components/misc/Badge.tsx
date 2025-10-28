// frontend/src/components/misc/Badge.tsx
interface BadgeProps {
  icon: React.ReactNode;
  text: string;
  color?: 'purple' | 'blue' | 'green' | 'yellow';
}

export default function Badge({ icon, text, color = 'purple' }: BadgeProps) {
  const colorClasses = {
    purple: 'bg-purple-100 text-purple-800 border-purple-200',
    blue: 'bg-blue-100 text-blue-800 border-blue-200',
    green: 'bg-green-100 text-green-800 border-green-200',
    yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200'
  };

  return (
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${colorClasses[color]}`}>
      {icon}
      <span className="font-medium">{text}</span>
    </div>
  );
}