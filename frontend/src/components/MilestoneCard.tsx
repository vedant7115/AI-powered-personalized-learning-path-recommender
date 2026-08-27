"use client";

import { LearningPathMilestone } from "@/context/LearningContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, CheckCircle2, Circle, ExternalLink, FastForward, ThumbsUp } from "lucide-react";
import { useState } from "react";

interface MilestoneCardProps {
  milestone: LearningPathMilestone;
  index: number;
  explanationText?: string;
  isNext: boolean;
  onMarkComplete: (feedback: "too_easy" | "just_right") => void;
  isAdapting: boolean;
}

export default function MilestoneCard({
  milestone,
  index,
  explanationText,
  isNext,
  onMarkComplete,
  isAdapting,
}: MilestoneCardProps) {
  const [showFeedback, setShowFeedback] = useState(false);
  const isCompleted = milestone.completed;

  return (
    <div className="relative flex gap-8">
      {/* Timeline visual */}
      <div className="flex flex-col items-center">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 z-10 shrink-0 ${
            isCompleted
              ? "bg-accent-amber border-accent-amber text-bg-main"
              : isNext
              ? "bg-transparent border-accent-amber text-accent-amber shadow-[0_0_15px_rgba(232,163,61,0.3)]"
              : "bg-surface border-surface text-text-muted"
          }`}
        >
          {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
        </div>
        {/* Connecting line */}
        <div className={`w-0.5 h-full mt-3 ${isCompleted ? "bg-accent-amber" : "bg-surface"}`} />
      </div>

      {/* Card */}
      <Card
        className={`flex-1 mb-10 border transition-all duration-300 rounded-2xl ${
          isNext ? "border-accent-amber shadow-lg shadow-accent-amber/10 bg-surface" : "border-surface bg-surface"
        } ${isCompleted ? "opacity-75 hover:opacity-100" : ""}`}
      >
        <CardContent className="p-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                  {milestone.week_range}
                </span>
                {isNext && (
                  <Badge variant="default" className="bg-accent-amber text-bg-main font-semibold hover:bg-yellow-500 text-[10px] px-2 py-0.5 rounded-full">
                    Up Next
                  </Badge>
                )}
                {isCompleted && (
                  <Badge variant="outline" className="text-accent-amber border-accent-amber/50 text-[10px] px-2 py-0.5 rounded-full">
                    Completed
                  </Badge>
                )}
              </div>
              <h3 className="text-2xl font-display font-medium text-text-primary">
                <a
                  href={milestone.resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent-blue transition-colors flex items-center gap-2"
                >
                  {milestone.resource.title}
                  <ExternalLink className="w-5 h-5 opacity-50" />
                </a>
              </h3>
            </div>
            <Badge variant="secondary" className="bg-bg-main text-text-muted border border-surface font-mono text-xs whitespace-nowrap">
              {milestone.resource.skill_node}
            </Badge>
          </div>

          {explanationText && (
            <div className="text-base text-text-primary/90 bg-bg-main/50 p-4 rounded-xl mb-6 leading-relaxed border border-surface/50">
              {explanationText}
            </div>
          )}

          {!isCompleted && (
            <div className="pt-4 border-t border-surface flex items-center gap-4">
              {!showFeedback ? (
                <Button
                  variant="default"
                  size="sm"
                  className="w-full sm:w-auto bg-accent-amber text-bg-main hover:brightness-110 font-semibold"
                  onClick={() => setShowFeedback(true)}
                  disabled={isAdapting}
                >
                  <Check className="w-4 h-4 mr-2" /> Mark Complete
                </Button>
              ) : (
                <div className="flex items-center gap-2 w-full sm:w-auto bg-bg-main p-1.5 rounded-lg border border-surface">
                  <span className="text-xs text-text-muted px-3 font-medium">How was it?</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs hover:bg-surface hover:text-text-primary"
                    onClick={() => onMarkComplete("just_right")}
                    disabled={isAdapting}
                  >
                    <ThumbsUp className="w-3.5 h-3.5 mr-1.5 text-accent-blue" /> Just Right
                  </Button>
                  <div className="w-px h-5 bg-surface" />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs hover:bg-surface hover:text-text-primary"
                    onClick={() => onMarkComplete("too_easy")}
                    disabled={isAdapting}
                  >
                    <FastForward className="w-3.5 h-3.5 mr-1.5 text-accent-amber" /> Too Easy
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
