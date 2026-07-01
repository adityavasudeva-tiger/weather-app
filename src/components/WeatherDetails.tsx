import { CurrentWeather, DailyForecast } from "../types";
import { getUvLevel } from "../utils/weather";
import { Thermometer, Droplets, Wind, Sun } from "lucide-react";

interface WeatherDetailsProps {
  current: CurrentWeather;
  daily: DailyForecast;
}

export default function WeatherDetails({ current, daily }: WeatherDetailsProps) {
  const uvIndex = daily.uvIndex[0] !== undefined ? daily.uvIndex[0] : 0;
  const uvInfo = getUvLevel(uvIndex);

  const metrics = [
    {
      id: "detail-feels-like",
      title: "Feels Like",
      value: `${Math.round(current.apparentTemp)}°C`,
      description: `Apparent temperature`,
      icon: <Thermometer className="w-5 h-5 text-orange-500" />,
      bg: "bg-orange-500/10 dark:bg-orange-500/15",
    },
    {
      id: "detail-humidity",
      title: "Humidity",
      value: `${current.humidity}%`,
      description: current.humidity > 60 ? "Humid air" : current.humidity < 35 ? "Dry air" : "Comfortable",
      icon: <Droplets className="w-5 h-5 text-blue-500" />,
      bg: "bg-blue-500/10 dark:bg-blue-500/15",
    },
    {
      id: "detail-wind",
      title: "Wind Speed",
      value: `${current.windSpeed} km/h`,
      description: current.windSpeed > 25 ? "Breezy conditions" : "Gentle breeze",
      icon: <Wind className="w-5 h-5 text-teal-500" />,
      bg: "bg-teal-500/10 dark:bg-teal-500/15",
    },
    {
      id: "detail-uv",
      title: "UV Index",
      value: `${uvIndex.toFixed(1)}`,
      description: uvInfo.text,
      descColor: uvInfo.color,
      icon: <Sun className="w-5 h-5 text-amber-500" />,
      bg: "bg-amber-500/10 dark:bg-amber-500/15",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {metrics.map((metric) => (
        <div
          id={metric.id}
          key={metric.title}
          className="bg-white dark:bg-[#0f172a] p-4 rounded-2xl border border-slate-200 dark:border-[#1e293b] shadow-xl flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-800"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{metric.title}</span>
            <div className={`p-1.5 rounded-lg ${metric.bg}`}>{metric.icon}</div>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-bold font-mono text-slate-800 dark:text-slate-50">{metric.value}</span>
            <p className={`text-[10px] mt-0.5 ${metric.descColor || "text-slate-500 dark:text-slate-400"}`}>
              {metric.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
