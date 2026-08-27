"use client";

import { useState } from "react";
import { useLearning, LearningProvider } from "@/context/LearningContext";
import TrackPicker from "@/components/TrackPicker";
import ChatPanel from "@/components/ChatPanel";
import Dashboard from "@/components/Dashboard";
import LandingPage from "@/components/LandingPage";

function MainApp() {
  const { track, learningPath, setTrack } = useLearning();
  const [hasStarted, setHasStarted] = useState(false);

  const handleStart = (selectedTrack?: string) => {
    setHasStarted(true);
    if (selectedTrack) {
      setTrack(selectedTrack);
    }
  };

  if (learningPath) {
    return <Dashboard />;
  }

  if (!track) {
    if (!hasStarted) {
      return <LandingPage onStart={handleStart} />;
    }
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
