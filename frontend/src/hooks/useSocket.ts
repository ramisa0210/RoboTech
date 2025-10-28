import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

export default function useSocket(url: string) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(url, { autoConnect: true });
    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [url]);

  return socketRef;
}
