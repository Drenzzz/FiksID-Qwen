"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function LoadingSkeleton() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-[500px] h-[314px] rounded-base border-4 border-border bg-[#f4f4f5] p-4 shadow-shadow relative overflow-hidden flex flex-col gap-4"
    >
      {/* Background decoration pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />
      
      {/* Header */}
      <div className="flex justify-center items-center gap-2 mb-2 relative z-10 border-b-4 border-border pb-2">
        <Skeleton className="h-6 w-3/4 bg-main/30 border-2 border-border" />
      </div>
      
      <div className="flex gap-4 relative z-10 h-full">
        {/* Photo area */}
        <div className="flex flex-col items-center gap-2 shrink-0">
          <Skeleton className="w-[110px] h-[146px] bg-white border-2 border-border shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" />
          <Skeleton className="h-4 w-[80px] mt-2 bg-main/30 border-2 border-border" />
          <Skeleton className="h-10 w-[40px] mt-auto rounded-full bg-white border-2 border-border" />
        </div>
        
        {/* Details area */}
        <div className="flex-1 space-y-3 flex flex-col">
          <Skeleton className="h-8 w-full bg-main/20 border-2 border-border" />
          
          <div className="grid grid-cols-[80px_1fr] gap-x-2 gap-y-1 items-center flex-1">
            <Skeleton className="h-3 w-16 bg-foreground/20" />
            <Skeleton className="h-4 w-full bg-foreground/10" />
            
            <Skeleton className="h-3 w-16 bg-foreground/20" />
            <Skeleton className="h-4 w-4/5 bg-foreground/10" />
            
            <Skeleton className="h-3 w-16 bg-foreground/20" />
            <Skeleton className="h-4 w-5/6 bg-foreground/10" />
            
            <Skeleton className="h-3 w-16 bg-foreground/20" />
            <Skeleton className="h-5 w-12 bg-main border-2 border-border mt-1" />
          </div>
          
          <div className="pt-2 mt-auto border-t-2 border-border border-dashed">
            <Skeleton className="h-12 w-full bg-white border-2 border-border shadow-shadow" />
          </div>
        </div>
      </div>
    </motion.div>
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
      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider text-foreground">
        <span>{leftLabel}</span>
        <span className="bg-main px-2 py-0.5 border border-border shadow-[2px_2px_0_rgba(0,0,0,1)]">{label} ({value}%)</span>
        <span>{rightLabel}</span>
      </div>
      <Progress value={progress} className="h-3 bg-white border-2 border-border shadow-inner [&>div]:bg-foreground" />
    </div>
  );
}
