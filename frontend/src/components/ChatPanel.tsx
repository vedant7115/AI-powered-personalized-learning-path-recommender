"use client";

import { useState } from "react";
import { useLearning } from "@/context/LearningContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ChatPanel() {
  const { track, setTrack, isLoading, setIsLoading, setGenerationResult } = useLearning();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setIsLoading(true);
    setError(null);
    
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
      const response = await fetch(`${baseUrl}/generate-path`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversation_text: text,
          target_track: track,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();
      setGenerationResult(data);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-12">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-display font-bold tracking-tight text-text-primary">
          Tell us about your background
        </h2>
        <Button variant="ghost" onClick={() => setTrack(null)} className="text-accent-blue hover:text-blue-400 hover:bg-transparent">
          Change Track
        </Button>
      </div>
      
      <Card className="border border-surface bg-surface shadow-2xl rounded-2xl">
        <CardHeader className="pb-4">
          <CardTitle className="font-display text-2xl text-text-primary">What do you already know?</CardTitle>
          <CardDescription className="text-text-muted text-base mt-2">
            Briefly describe your current skills, prior courses, and your learning goals. 
            Keep it natural — we will analyze this to build your custom path.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <textarea
              className="w-full h-40 p-4 bg-bg-main border border-surface rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent-blue resize-none font-sans text-lg shadow-inner"
              placeholder="e.g. I know some basic Python and I took a database class in college, but I've never built a real API before. I want to become a backend engineer."
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={isLoading}
            />
            
            {error && <div className="text-red-400 text-sm">{error}</div>}
            
            <Button type="submit" disabled={isLoading || !text.trim()} className="w-full bg-accent-amber text-bg-main font-semibold text-lg py-6 rounded-xl hover:brightness-110 transition-all shadow-lg cursor-pointer">
              {isLoading ? "Analyzing & Generating Path..." : "Generate Learning Path"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
