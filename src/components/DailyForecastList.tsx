import { DailyForecast } from "../types";
import { formatDayName, formatFullDate, getWeatherStyle } from "../utils/weather";
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  Snowflake,
  CloudLightning,
  Calendar,
} from "lucide-react";

const IconMap: { [key: string]: any } = {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  Snowflake,
  CloudLightning,
};

interface DailyForecastListProps {
  daily: DailyForecast;
}

export default function DailyForecastList({ daily }: DailyForecastListProps) {
  return (
    <div id="forecast-card" className="bg-white dark:bg-[#0f172a] p-5 rounded-2xl border border-slate-200 dark:border-[#1e293b] shadow-xl flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 rounded-lg bg-sky-500/10 dark:bg-sky-500/15">
          <Calendar className="w-4 h-4 text-sky-500" />
        </div>
        <div>
          <h3 className="font-bold tracking-tight text-slate-800 dark:text-slate-100 text-xs uppercase text-slate-500">NEXT 7D FORECAST</h3>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">Daily precision temperature ranges</p>
        </div>
      </div>

      <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-y-auto pr-1">
        {daily.dates.map((date, idx) => {
          const code = daily.weatherCode[idx];
          const style = getWeatherStyle(code, true);
          const IconComponent = IconMap[style.iconName] || Cloud;
          const isToday = idx === 0;

          return (
            <div
              id={`forecast-row-${idx}`}
              key={date}
              className={`flex items-center justify-between py-3.5 transition-all duration-150 ${
                isToday ? "bg-indigo-50/20 dark:bg-indigo-950/5 px-2 -mx-2 rounded-xl" : ""
              }`}
            >
              {/* Day info */}
              <div className="w-24">
                <span className={`text-xs font-semibold block ${isToday ? "text-indigo-600 dark:text-indigo-400" : "text-slate-700 dark:text-slate-200"}`}>
                  {formatDayName(date)}
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
                  {new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </div>

              {/* Icon & Weather Label */}
              <div className="flex-1 flex items-center gap-2.5 px-2">
                <div className={`p-1.5 rounded-lg ${style.bgClass} ${style.textColor}`}>
                  <IconComponent className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-1">
                  {style.label}
                </span>
              </div>

              {/* Temperatures */}
              <div className="flex items-center gap-3 text-right">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 font-mono w-8">
                  {Math.round(daily.tempMax[idx])}°
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-mono w-8">
                  {Math.round(daily.tempMin[idx])}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
