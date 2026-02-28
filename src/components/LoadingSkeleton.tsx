"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function LoadingSkeleton() {
  return (
    <div className="w-[450px] h-[280px] rounded-xl border border-muted-foreground/20 bg-muted/30 p-4 shadow-sm relative overflow-hidden flex flex-col gap-4">
      {/* Background decoration skeleton */}
      <div className="absolute inset-0 bg-gradient-to-br from-muted/50 to-transparent" />
      
      {/* Header */}
      <div className="flex justify-center items-center gap-2 mb-2 relative z-10">
        <Skeleton className="h-4 w-3/4 rounded" />
      </div>
      
      <div className="flex gap-4 relative z-10">
        {/* Photo area */}
        <div className="flex flex-col gap-2">
          <Skeleton className="w-[100px] h-[130px] rounded-md" />
          <Skeleton className="h-3 w-[100px] rounded-sm" />
          <Skeleton className="h-3 w-[100px] rounded-sm" />
        </div>
        
        {/* Details area */}
        <div className="flex-1 space-y-3">
          <Skeleton className="h-6 w-full rounded" />
          
          <div className="grid grid-cols-[80px_1fr] gap-2 items-center">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-full" />
            
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-4/5" />
            
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-5/6" />
          </div>
          
          <div className="pt-2">
            <Skeleton className="h-10 w-full rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

interface StatsBarProps {
  label: string;
  value: number; // 0-100
  leftLabel?: string;
  rightLabel?: string;
  className?: string;
}

export function StatsBar({ label, value, leftLabel = "Introvert", rightLabel = "Ekstrovert", className }: StatsBarProps) {
  const [progress, setProgress] = useState(0);

  // Animate on mount
  useEffect(() => {
    const timer = setTimeout(() => setProgress(value), 300);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        <span>{leftLabel}</span>
        <span className="text-foreground">{label} ({value}%)</span>
        <span>{rightLabel}</span>
      </div>
      <Progress value={progress} className="h-2 bg-muted/50" />
    </div>
  );
}
