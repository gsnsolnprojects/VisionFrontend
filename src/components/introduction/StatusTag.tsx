import React from "react";
import { cn } from "@/lib/utils";
import { STATUS_LABEL, type ModelTypeStatus } from "./modelTypes";

export const StatusTag: React.FC<{ status: ModelTypeStatus }> = ({ status }) => (
  <span
    className={cn(
      "shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold",
      status === "soon" ? "border text-muted-foreground" : "bg-pg-ink text-pg-accent"
    )}
  >
    {STATUS_LABEL[status]}
  </span>
);
