import React from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { placeOf, startDetour, type LearnState } from "./learnState";
import { topicInfo, topicPath, type TopicId } from "./topics";

const pill =
  "inline-flex min-h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-ring/50 bg-secondary/60 px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-ring hover:bg-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm";

/** A small button beside a concept: opens its page in the Learning centre, which leads back to this very spot */
export const KnowMore: React.FC<{ topics: TopicId[]; className?: string }> = ({ topics, className }) => {
  const { pathname, search } = useLocation();
  const state: LearnState = { from: placeOf(pathname, search) };
  const leave = () => startDetour(pathname + search);
  if (topics.length === 1) {
    return (
      <Link to={topicPath(topics[0])} state={state} onClick={leave} aria-label={`Know more: ${topicInfo(topics[0])!.name}`} className={cn(pill, className)}>
        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Know more
      </Link>
    );
  }
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)} role="group" aria-label="Know more">
      <span className="mr-0.5 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground sm:text-sm" aria-hidden="true">
        <BookOpen className="h-3.5 w-3.5" /> Know more:
      </span>
      {topics.map((id) => (
        <Link key={id} to={topicPath(id)} state={state} onClick={leave} aria-label={`Know more: ${topicInfo(id)!.name}`} className={pill}>
          {topicInfo(id)!.name}
        </Link>
      ))}
    </div>
  );
};
