"use client";

import { useState } from "react";
import { useLearning } from "@/context/LearningContext";
import MilestoneCard from "@/components/MilestoneCard";
import SkillProgress from "@/components/SkillProgress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Bot, Cpu, RefreshCw, Zap } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Dashboard() {
  const { profile, gapReport, learningPath, explanations, setGenerationResult, setTrack } = useLearning();
  const [isAdapting, setIsAdapting] = useState(false);
  const [adaptError, setAdaptError] = useState<string | null>(null);

  if (!profile || !gapReport || !learningPath || !explanations) {
    return null; // Should be handled by parent
  }

  const handleMarkComplete = async (milestoneId: string, feedback: "too_easy" | "just_right") => {
    setIsAdapting(true);
    setAdaptError(null);

    // Optimistically mark as completed to immediately feedback user
    // (We rely on the backend to return the true new state, but for a split second it feels better)
    
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
      const response = await fetch(`${baseUrl}/adapt`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          feedback: {
            milestone_id: milestoneId,
            status: feedback,
          },
          current_path: learningPath,
          profile: profile,
          gap_report: gapReport,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to adapt path: ${response.statusText}`);
      }

      const data = await response.json();
      setGenerationResult(data);
    } catch (err: any) {
      setAdaptError(err.message || "Something went wrong while updating your path.");
    } finally {
      setIsAdapting(false);
    }
  };

  const generatedViaGap = gapReport.metadata?.generated_via || "unknown";
  const generatedViaExp = explanations.metadata?.generated_via || "unknown";
  const isFallback = generatedViaGap === "fallback" || generatedViaExp === "fallback";

  // Find the first incomplete milestone
  const nextIncompleteIndex = learningPath.milestones.findIndex(m => !m.completed);

  return (
    <div className="max-w-6xl mx-auto py-8 px-6">
      <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-10 border-b border-surface pb-6">
        <div>
          <h2 className="text-4xl font-display font-bold tracking-tight text-text-primary mb-3">Your Learning Path</h2>
          <div className="flex items-center gap-4 text-base">
            <span className="text-text-muted capitalize">
              Track: <span className="font-medium text-text-primary font-sans">{gapReport.target_track.replace("_", " ")}</span>
            </span>
            <span className="text-surface font-bold">•</span>
            {isFallback ? (
              <Badge variant="outline" className="border-accent-amber/50 text-accent-amber bg-accent-amber/10 gap-1.5 font-mono text-xs">
                <Cpu className="w-3 h-3" />
                fallback
              </Badge>
            ) : (
              <Badge variant="outline" className="border-accent-blue/50 text-accent-blue bg-accent-blue/10 gap-1.5 font-mono text-xs">
                <Bot className="w-3 h-3" />
                llm_generated
              </Badge>
            )}
          </div>
        </div>
        <Button variant="outline" className="shrink-0 text-accent-blue border-surface hover:bg-surface hover:text-blue-400" onClick={() => setTrack(null)}>
          Start Over
        </Button>
      </div>

      {adaptError && (
        <Alert variant="destructive" className="mb-8 border-red-900/50 bg-red-900/10">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Update Failed</AlertTitle>
          <AlertDescription className="flex items-center justify-between">
            {adaptError}
            <Button variant="outline" size="sm" onClick={() => setAdaptError(null)}>Dismiss</Button>
          </AlertDescription>
        </Alert>
      )}

      {isAdapting && (
        <Alert className="mb-8 border-accent-amber/30 bg-accent-amber/5 text-accent-amber">
          <RefreshCw className="h-4 w-4 animate-spin text-accent-amber" />
          <AlertTitle className="text-accent-amber font-semibold">Adapting your path...</AlertTitle>
          <AlertDescription className="text-accent-amber/80">
            We are analyzing your feedback and adjusting the upcoming milestones to better fit your pace.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid lg:grid-cols-[1fr_350px] gap-12">
        {/* Left Column: Timeline */}
        <div className={`transition-opacity duration-300 ${isAdapting ? "opacity-50 pointer-events-none" : ""}`}>
          {learningPath.milestones.map((milestone, i) => {
            const explanation = explanations.explanations.find(e => e.milestone_id === milestone.milestone_id);
            return (
              <MilestoneCard
                key={milestone.milestone_id}
                index={i}
                milestone={milestone}
                isNext={i === nextIncompleteIndex}
                explanationText={explanation?.reason_text}
                isAdapting={isAdapting}
                onMarkComplete={(feedback) => handleMarkComplete(milestone.milestone_id, feedback)}
              />
            );
          })}
        </div>

        {/* Right Column: Progress Radar / Sidebar */}
        <div className="lg:sticky lg:top-24 self-start">
          <div className="bg-surface border border-surface rounded-2xl p-8 shadow-xl">
            <SkillProgress gapReport={gapReport} />
          </div>
        </div>
      </div>
    </div>
  );
}
