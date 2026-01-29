"use client";

import dynamic from "next/dynamic";

const ChatInterface = dynamic(
  () => import("@/components/chat/ChatInterface").then((mod) => mod.ChatInterface),
  { ssr: false }
);

export default function Home() {
  return <ChatInterface />;
}
