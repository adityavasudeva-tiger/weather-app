import { PlanningRecommendations } from "../types";
import { Sparkles, Shirt, Compass, Heart, AlertTriangle, Key } from "lucide-react";

interface PlanningRecommendationsViewProps {
  recommendations: PlanningRecommendations | null;
  isLoading: boolean;
  isConfigError: boolean;
}

export default function PlanningRecommendationsView({
  recommendations,
  isLoading,
  isConfigError,
}: PlanningRecommendationsViewProps) {
  if (isLoading) {
    return (
      <div className="bg-white dark:bg-[#0f172a] p-6 rounded-2xl border border-slate-200 dark:border-[#1e293b] shadow-xl flex flex-col items-center justify-center min-h-[300px]">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-sky-500/20 border-t-sky-500 rounded-full animate-spin"></div>
          <Sparkles className="w-5 h-5 text-sky-500 absolute animate-pulse" />
        </div>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-4">Drafting planning recommendations...</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Analyzing weather metrics & upcoming trends</p>
      </div>
    );
  }

  if (!recommendations) return null;

  return (
    <div id="recommendations-container" className="space-y-6">
      {/* Alert if using Local Rule Advisor instead of Gemini */}
      {isConfigError && (
        <div id="config-error-banner" className="bg-amber-500/10 dark:bg-amber-500/5 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3.5 shadow-sm">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
            <Key className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <h4 className="text-xs font-semibold text-amber-800 dark:text-amber-400">Local Rule Advisor Enabled</h4>
            <p className="text-[10px] text-amber-700 dark:text-amber-500 mt-0.5">
              To activate customized, highly contextual AI planning recommendations, add your <strong className="font-semibold">GEMINI_API_KEY</strong> in the <strong className="font-semibold">Settings &gt; Secrets</strong> panel.
            </p>
          </div>
        </div>
      )}

      {/* Main recommendation summary banner */}
      <div id="highlights-card" className="relative overflow-hidden bg-white dark:bg-[#0f172a] border-l-4 border-l-sky-500 border border-slate-200 dark:border-[#1e293b] p-5 rounded-r-2xl rounded-l-md text-slate-800 dark:text-slate-100 shadow-xl">
        <div className="relative flex items-start gap-3.5">
          <div className="p-2.5 bg-sky-500/10 rounded-xl">
            <Sparkles className="w-5 h-5 text-sky-500 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-slate-400 dark:text-slate-500 block">Atmosphere Planning Recommendation</span>
            <p className="text-xs sm:text-sm font-medium leading-relaxed mt-1.5 text-slate-700 dark:text-slate-200">
              {recommendations.highlights.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Structured Advice Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Clothing section */}
        <div
          id="clothing-card"
          className="bg-white dark:bg-[#0f172a] p-5 rounded-2xl border border-slate-200 dark:border-[#1e293b] shadow-xl flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-800 transition-all duration-300"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-xl bg-sky-500/10 dark:bg-sky-500/15 text-sky-500">
                <Shirt className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase text-slate-500 tracking-wider">
                {recommendations.clothing.title}
              </h4>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              {recommendations.clothing.summary}
            </p>
          </div>
          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-4">
            {recommendations.clothing.items.map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-1.5 flex-shrink-0" />
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Activities section */}
        <div
          id="activities-card"
          className="bg-white dark:bg-[#0f172a] p-5 rounded-2xl border border-slate-200 dark:border-[#1e293b] shadow-xl flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-800 transition-all duration-300"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-500">
                <Compass className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase text-slate-500 tracking-wider">
                {recommendations.activities.title}
              </h4>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              {recommendations.activities.summary}
            </p>
          </div>
          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-4">
            {recommendations.activities.items.map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Health & Comfort section */}
        <div
          id="health-card"
          className="bg-white dark:bg-[#0f172a] p-5 rounded-2xl border border-slate-200 dark:border-[#1e293b] shadow-xl flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-800 transition-all duration-300"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-xl bg-rose-500/10 dark:bg-rose-500/15 text-rose-500">
                <Heart className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase text-slate-500 tracking-wider">
                {recommendations.health.title}
              </h4>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              {recommendations.health.summary}
            </p>
          </div>
          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-4">
            {recommendations.health.items.map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 flex-shrink-0" />
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
