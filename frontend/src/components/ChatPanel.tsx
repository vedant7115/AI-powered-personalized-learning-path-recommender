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
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-100">
          Tell us about your background
        </h2>
        <Button variant="ghost" onClick={() => setTrack(null)}>
          Change Track
        </Button>
      </div>
      
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardHeader>
          <CardTitle>What do you already know?</CardTitle>
          <CardDescription>
            Briefly describe your current skills, prior courses, and your learning goals. 
            Keep it natural — we will analyze this to build your custom path.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
              className="w-full h-32 p-3 bg-zinc-950 border border-zinc-800 rounded-md text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="e.g. I know some basic Python and I took a database class in college, but I've never built a real API before. I want to become a backend engineer."
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={isLoading}
            />
            
            {error && <div className="text-red-400 text-sm">{error}</div>}
            
            <Button type="submit" disabled={isLoading || !text.trim()} className="w-full">
              {isLoading ? "Analyzing & Generating Path..." : "Generate Learning Path"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
