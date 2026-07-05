import React from "react";
import { motion } from "motion/react";
import { ArrowRight, CheckCircle2, CloudLightning, Landmark, Smartphone, Zap, Star } from "lucide-react";
import { PaymentRail, RouteOption } from "../types";
import { cn } from "../lib/utils";

interface RouteCardProps {
  route: RouteOption;
  isSelected: boolean;
  onSelect: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent) => void;
}

export const RouteCard: React.FC<RouteCardProps> = ({ 
  route, 
  isSelected, 
  onSelect, 
  isFavorite, 
  onToggleFavorite 
}) => {
  const Icon = {
    [PaymentRail.BANK]: Landmark,
    [PaymentRail.MOBILE_MONEY]: Smartphone,
    [PaymentRail.QUANTUM]: Zap,
    [PaymentRail.SWIFT]: CloudLightning,
  }[route.rail];

  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={cn(
        "relative p-4 rounded-xl border transition-all cursor-pointer group",
        isSelected 
          ? "border-primary bg-primary/5 shadow-sm" 
          : "border-border bg-white hover:border-gray-400"
      )}
    >
      {route.isOptimal && (
        <div className={cn(
          "absolute -top-3 left-4 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
          isSelected ? "bg-primary text-white" : "bg-green-100 text-green-700 border border-green-200"
        )}>
          Best Value
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="relative group/star">
          <div className={cn(
            "p-2 rounded-lg",
            isSelected ? "bg-primary/10 text-primary" : "bg-gray-100 text-gray-500"
          )}>
            <Icon size={20} />
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.(e);
            }}
            className={cn(
              "absolute -top-1 -left-1 p-1 rounded-full border bg-white shadow-sm transition-all hover:scale-110",
              isFavorite ? "text-yellow-500 border-yellow-100 opacity-100" : "text-gray-300 border-border opacity-0 group-hover/star:opacity-100"
            )}
          >
            <Star size={8} fill={isFavorite ? "currentColor" : "none"} strokeWidth={3} />
          </button>
        </div>
        <div className="text-right">
          <p className="label-caps mb-0">
            Receive
          </p>
          <p className={cn("font-mono text-lg font-semibold tracking-tighter", isSelected ? "text-primary" : "text-main")}>
            {(route?.totalReceive ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} KES
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="label-caps lowercase first-letter:uppercase font-normal">Provider</span>
          <span className="font-medium text-main">{route.provider}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="label-caps lowercase first-letter:uppercase font-normal">Time</span>
          <span className="font-medium flex items-center gap-1 text-main">
            <ArrowRight size={12} className={route.estimatedTime === "Instant" ? "text-green-500" : ""} />
            {route.estimatedTime}
          </span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="label-caps lowercase first-letter:uppercase font-normal">Fee</span>
          <span className="font-medium text-main">£{(route?.fee ?? 0).toFixed(2)}</span>
        </div>
      </div>

      {isSelected && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 pt-4 border-t border-border flex items-center gap-2 text-xs font-semibold text-primary"
        >
          <CheckCircle2 size={14} />
          Protocol Optimized
        </motion.div>
      )}
    </motion.div>
  );
}
