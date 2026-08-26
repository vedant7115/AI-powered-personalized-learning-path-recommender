"use client";

import React, { createContext, useContext, useState } from "react";

export type Profile = {
  current_skills: string[];
  prior_courses: string[];
  goal: string;
  explicit_gaps: string[];
  metadata: Record<string, any>;
};

export type GapReport = {
  target_track: string;
  have: string[];
  missing: string[];
  priority_order: string[];
  metadata: Record<string, any>;
};

export type Candidate = {
  resource_id: string;
  title: string;
  skill_node: string;
  difficulty: string;
  url: string;
  score?: number;
};

export type LearningPathMilestone = {
  milestone_id: string;
  resource: Candidate;
  week_range: string;
  depends_on: string[];
  completed?: boolean;
};

export type LearningPath = {
  milestones: LearningPathMilestone[];
};

export type Explanation = {
  milestone_id: string;
  reason_text: string;
};

export type Explanations = {
  explanations: Explanation[];
  metadata: Record<string, any>;
};

export type UpdatedPath = {
  new_profile: Profile;
  new_gap_report: GapReport;
  new_path: LearningPath;
  new_explanations: Explanations;
};

interface LearningContextType {
  track: string | null;
  setTrack: (track: string | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  profile: Profile | null;
  gapReport: GapReport | null;
  learningPath: LearningPath | null;
  explanations: Explanations | null;
  setGenerationResult: (result: UpdatedPath) => void;
  reset: () => void;
}

const LearningContext = createContext<LearningContextType | undefined>(undefined);

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [track, setTrack] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [gapReport, setGapReport] = useState<GapReport | null>(null);
  const [learningPath, setLearningPath] = useState<LearningPath | null>(null);
  const [explanations, setExplanations] = useState<Explanations | null>(null);

  const setGenerationResult = (result: UpdatedPath) => {
    setProfile(result.new_profile);
    setGapReport(result.new_gap_report);
    setLearningPath(result.new_path);
    setExplanations(result.new_explanations);
  };

  const reset = () => {
    setTrack(null);
    setProfile(null);
    setGapReport(null);
    setLearningPath(null);
    setExplanations(null);
  };

  return (
    <LearningContext.Provider
      value={{
        track,
        setTrack,
        isLoading,
        setIsLoading,
        profile,
        gapReport,
        learningPath,
        explanations,
        setGenerationResult,
        reset,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const context = useContext(LearningContext);
  if (context === undefined) {
    throw new Error("useLearning must be used within a LearningProvider");
  }
  return context;
}
