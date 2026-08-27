"use client";

import { useLearning } from "@/context/LearningContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, Database } from "lucide-react";

export default function TrackPicker() {
  const { setTrack } = useLearning();

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-12 flex flex-col items-center min-h-screen justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-display font-bold tracking-tight text-text-primary">Choose Your Path</h1>
        <p className="text-text-muted text-lg">Select a learning track to start generating your personalized curriculum.</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-8 w-full px-6">
        <Card className="border border-surface bg-surface hover:border-accent-blue transition-all cursor-pointer p-6 shadow-xl rounded-2xl" onClick={() => setTrack("backend_developer")}>
          <CardHeader>
            <Code className="w-10 h-10 mb-4 text-accent-amber" />
            <CardTitle className="font-display text-2xl text-text-primary">Backend Developer</CardTitle>
            <CardDescription className="text-text-muted text-base mt-2">Master Python, SQL, FastAPI, Docker, and Kubernetes.</CardDescription>
          </CardHeader>
        </Card>
        
        <Card className="border border-surface bg-surface hover:border-accent-blue transition-all cursor-pointer p-6 shadow-xl rounded-2xl" onClick={() => setTrack("data_analyst")}>
          <CardHeader>
            <Database className="w-10 h-10 mb-4 text-accent-amber" />
            <CardTitle className="font-display text-2xl text-text-primary">Data Analyst</CardTitle>
            <CardDescription className="text-text-muted text-base mt-2">Learn Python, SQL, Pandas, Data Visualization, and basic ML.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
