"use client";

import { GapReport } from "@/context/LearningContext";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle } from "lucide-react";

interface SkillProgressProps {
  gapReport: GapReport;
}

export default function SkillProgress({ gapReport }: SkillProgressProps) {
  const { have = [], missing = [] } = gapReport;
  const total = have.length + missing.length;
  const mastered = have.length;
  const progressPercent = total === 0 ? 0 : Math.round((mastered / total) * 100);

  const allSkills = [
    ...have.map((s) => ({ name: s, hasIt: true })),
    ...missing.map((s) => ({ name: s, hasIt: false })),
  ];

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-display font-medium text-text-primary mb-3">Skill Mastery</h3>
        <div className="flex items-center justify-between text-base text-text-muted mb-3 font-sans">
          <span>{mastered} of {total} skills mastered</span>
          <span className="font-semibold text-text-primary">{progressPercent}%</span>
        </div>
        <Progress value={progressPercent} className="h-3 bg-bg-main" />
      </div>

      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
        {allSkills.map((skill, i) => (
          <div key={i} className="flex items-center gap-4 text-base font-mono">
            {skill.hasIt ? (
              <CheckCircle2 className="w-6 h-6 text-accent-amber flex-shrink-0 drop-shadow-[0_0_8px_rgba(232,163,61,0.4)]" />
            ) : (
              <Circle className="w-6 h-6 text-surface border-text-muted flex-shrink-0" />
            )}
            <span className={skill.hasIt ? "text-text-primary" : "text-text-muted"}>
              {skill.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
