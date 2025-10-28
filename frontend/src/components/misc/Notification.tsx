interface Props {
  message: string;
}

export default function Notification({ message }: Props) {
  if (!message) return null;
  return (
    <div className="fixed top-5 right-5 bg-brand text-black px-4 py-2 rounded-lg shadow-lg">
      {message}
    </div>
  );
}
