import { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import { DailyForecast } from "../types";
import { formatDayName, formatFullDate } from "../utils/weather";
import { Thermometer, Umbrella } from "lucide-react";

interface WeatherChartsProps {
  daily: DailyForecast;
  isDarkMode: boolean;
}

export default function WeatherCharts({ daily, isDarkMode }: WeatherChartsProps) {
  const [activeTab, setActiveTab] = useState<"temp" | "precip">("temp");

  const chartData = daily.dates.map((date, idx) => ({
    name: formatDayName(date),
    fullDate: formatFullDate(date),
    tempMax: Math.round(daily.tempMax[idx]),
    tempMin: Math.round(daily.tempMin[idx]),
    precipitationProbability: daily.precipitationProbability[idx],
    precipitationSum: daily.precipitationSum[idx],
  }));

  const gridStroke = isDarkMode ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)";
  const axisColor = isDarkMode ? "#94a3b8" : "#64748b";

  // Custom tooltips
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl text-xs font-sans">
          <p className="font-semibold text-slate-800 dark:text-slate-100 mb-1">
            {payload[0].payload.fullDate}
          </p>
          {activeTab === "temp" ? (
            <div className="space-y-1">
              <p className="text-orange-500 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-orange-500" />
                Max Temp: {payload[0].value}°C
              </p>
              <p className="text-cyan-500 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-500" />
                Min Temp: {payload[1].value}°C
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-blue-500 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                Rain Probability: {payload[0].value}%
              </p>
              <p className="text-teal-500 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-500" />
                Precipitation: {payload[1]?.value || 0} mm
              </p>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div id="chart-card" className="bg-white dark:bg-[#0f172a] p-5 rounded-2xl border border-slate-200 dark:border-[#1e293b] shadow-xl flex flex-col h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h3 className="font-bold tracking-tight text-slate-800 dark:text-slate-100 text-xs uppercase text-slate-500">TEMP PERFORMANCE (7D)</h3>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">Precision Open-Meteo Visual Trend Line</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-900 border border-transparent dark:border-slate-800/80 p-0.5 rounded-xl self-stretch sm:self-auto">
          <button
            id="tab-temp-button"
            onClick={() => setActiveTab("temp")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === "temp"
                ? "bg-white dark:bg-[#1e293b] text-slate-800 dark:text-sky-400 shadow-sm border border-transparent dark:border-sky-500/20"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Thermometer className="w-3.5 h-3.5 text-sky-500" />
            Temperature
          </button>
          <button
            id="tab-precip-button"
            onClick={() => setActiveTab("precip")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === "precip"
                ? "bg-white dark:bg-[#1e293b] text-slate-800 dark:text-sky-400 shadow-sm border border-transparent dark:border-sky-500/20"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Umbrella className="w-3.5 h-3.5 text-blue-500" />
            Rain Probability
          </button>
        </div>
      </div>

      <div className="flex-1 w-full h-[240px] sm:h-[280px]">
        {activeTab === "temp" ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTempMax" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorTempMin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="name"
                stroke={axisColor}
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dy={8}
              />
              <YAxis
                stroke={axisColor}
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${val}°`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: gridStroke, strokeWidth: 1 }} />
              <Area
                type="monotone"
                dataKey="tempMax"
                stroke="#f97316"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorTempMax)"
                animationDuration={600}
              />
              <Area
                type="monotone"
                dataKey="tempMin"
                stroke="#06b6d4"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorTempMin)"
                animationDuration={600}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPrecip" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.3}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="name"
                stroke={axisColor}
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dy={8}
              />
              <YAxis
                stroke={axisColor}
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: isDarkMode ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)" }} />
              <Bar
                dataKey="precipitationProbability"
                fill="url(#colorPrecip)"
                radius={[6, 6, 0, 0]}
                animationDuration={600}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
