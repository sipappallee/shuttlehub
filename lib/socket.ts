import { io } from "socket.io-client";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ["websocket", "polling"],
});

export const joinLiveScore = (pertandinganId: number) => {
  if (socket.connected) {
    socket.emit("joinLiveScore", { pertandinganId });
    return;
  }

  socket.once("connect", () => {
    socket.emit("joinLiveScore", { pertandinganId });
  });

  socket.connect();
};