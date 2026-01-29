"use client";

import { useState } from "react";
import {
  Brain,
  Search,
  GitBranch,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ThinkingStep, ThinkingStepType } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ThinkingStepsProps {
  steps: ThinkingStep[];
  isStreaming?: boolean;
}

const stepIcons: Record<ThinkingStepType, React.ReactNode> = {
  classify: <Brain className="h-4 w-4" />,
  graph_walk: <GitBranch className="h-4 w-4" />,
  vector_search: <Search className="h-4 w-4" />,
  generate: <Sparkles className="h-4 w-4" />,
};

const stepLabels: Record<ThinkingStepType, string> = {
  classify: "Query Classification",
  graph_walk: "Graph Traversal",
  vector_search: "Semantic Search",
  generate: "Response Generation",
};

export function ThinkingSteps({ steps, isStreaming = false }: ThinkingStepsProps) {
  const [isOpen, setIsOpen] = useState(true);

  if (steps.length === 0) {
    return null;
  }

  const lastStep = steps[steps.length - 1];
  const isLastStepComplete = lastStep?.type === "generate" && !isStreaming;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="mx-4 my-2 rounded-lg border bg-muted/30">
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-3 hover:bg-muted/50 transition-colors rounded-t-lg">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Reasoning</span>
              <span className="text-xs text-muted-foreground">
                ({steps.length} step{steps.length > 1 ? "s" : ""})
              </span>
            </div>
            {isOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-3 pb-3 space-y-2">
            {steps.map((step, index) => {
              const isCurrentStep = index === steps.length - 1 && isStreaming;
              const isCompleted = !isCurrentStep && (index < steps.length - 1 || isLastStepComplete);

              return (
                <div
                  key={step.step}
                  className={cn(
                    "flex items-start gap-2 p-2 rounded-md",
                    isCurrentStep && "bg-primary/5 border border-primary/20"
                  )}
                >
                  <div className={cn(
                    "flex-shrink-0 mt-0.5",
                    isCurrentStep && "text-primary animate-pulse",
                    isCompleted && "text-green-600 dark:text-green-500"
                  )}>
                    {isCurrentStep ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isCompleted ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      stepIcons[step.type]
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-muted-foreground">
                      {stepLabels[step.type]}
                    </div>
                    <div className="text-sm">{step.description}</div>
                    {step.details && (
                      <div className="text-xs text-muted-foreground mt-1">
                        {Object.entries(step.details).map(([key, value]) => (
                          <span key={key} className="mr-2">
                            {key}: {String(value)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
