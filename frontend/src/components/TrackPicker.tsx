"use client";

import { useLearning } from "@/context/LearningContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, Database } from "lucide-react";

export default function TrackPicker() {
  const { setTrack } = useLearning();

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-100">Choose Your Path</h1>
        <p className="text-zinc-400">Select a learning track to start generating your personalized curriculum.</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 transition-colors cursor-pointer" onClick={() => setTrack("backend_developer")}>
          <CardHeader>
            <Code className="w-8 h-8 mb-2 text-primary" />
            <CardTitle>Backend Developer</CardTitle>
            <CardDescription>Master Python, SQL, FastAPI, Docker, and Kubernetes.</CardDescription>
          </CardHeader>
        </Card>
        
        <Card className="border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 transition-colors cursor-pointer" onClick={() => setTrack("data_analyst")}>
          <CardHeader>
            <Database className="w-8 h-8 mb-2 text-primary" />
            <CardTitle>Data Analyst</CardTitle>
            <CardDescription>Learn Python, SQL, Pandas, Data Visualization, and basic ML.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
