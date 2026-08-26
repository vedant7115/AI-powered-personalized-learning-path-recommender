"use client";

import { useLearning, LearningProvider } from "@/context/LearningContext";
import TrackPicker from "@/components/TrackPicker";
import ChatPanel from "@/components/ChatPanel";

function MainApp() {
  const { track, learningPath } = useLearning();

  if (learningPath) {
    return <div className="text-zinc-100">Dashboard goes here (Step 3)</div>;
  }

  if (!track) {
    return <TrackPicker />;
  }

  return <ChatPanel />;
}

export default function Home() {
  return (
    <LearningProvider>
      <MainApp />
    </LearningProvider>
  );
}
