import { PlanningRecommendations } from "../types";

export interface WeatherStyle {
  label: string;
  iconName: string;
  gradientClass: string;
  bgClass: string;
  textColor: string;
}

export function getWeatherStyle(code: number, isDay: boolean = true): WeatherStyle {
  // WMO Weather Interpretation Codes (WW)
  switch (code) {
    case 0:
      return {
        label: "Clear Sky",
        iconName: isDay ? "Sun" : "Moon",
        gradientClass: isDay 
          ? "from-amber-400 to-orange-500 shadow-amber-500/10" 
          : "from-slate-700 to-indigo-950 shadow-indigo-500/10",
        bgClass: isDay ? "bg-amber-50/50 dark:bg-amber-950/20" : "bg-slate-900/40 dark:bg-slate-950/40",
        textColor: isDay ? "text-amber-600 dark:text-amber-400" : "text-indigo-400 dark:text-indigo-300",
      };
    case 1:
    case 2:
    case 3: {
      const label = code === 1 ? "Mainly Clear" : code === 2 ? "Partly Cloudy" : "Overcast";
      return {
        label,
        iconName: isDay ? "CloudSun" : "CloudMoon",
        gradientClass: "from-sky-400 to-blue-500 shadow-blue-500/10",
        bgClass: "bg-sky-50/50 dark:bg-sky-950/20",
        textColor: "text-sky-600 dark:text-sky-400",
      };
    }
    case 45:
    case 48:
      return {
        label: "Foggy",
        iconName: "CloudFog",
        gradientClass: "from-gray-300 to-slate-400 shadow-slate-400/10",
        bgClass: "bg-slate-50/50 dark:bg-slate-900/20",
        textColor: "text-slate-500 dark:text-slate-400",
      };
    case 51:
    case 53:
    case 55:
      return {
        label: "Drizzle",
        iconName: "CloudDrizzle",
        gradientClass: "from-teal-300 to-cyan-500 shadow-cyan-500/10",
        bgClass: "bg-cyan-50/50 dark:bg-cyan-950/20",
        textColor: "text-cyan-600 dark:text-cyan-400",
      };
    case 56:
    case 57:
      return {
        label: "Freezing Drizzle",
        iconName: "CloudSnow",
        gradientClass: "from-indigo-300 to-sky-400 shadow-sky-400/10",
        bgClass: "bg-sky-50/50 dark:bg-sky-950/20",
        textColor: "text-sky-600 dark:text-sky-400",
      };
    case 61:
    case 63:
    case 65: {
      const label = code === 61 ? "Light Rain" : code === 63 ? "Moderate Rain" : "Heavy Rain";
      return {
        label,
        iconName: "CloudRain",
        gradientClass: "from-blue-400 to-indigo-600 shadow-indigo-600/10",
        bgClass: "bg-blue-50/50 dark:bg-blue-950/20",
        textColor: "text-blue-600 dark:text-blue-400",
      };
    }
    case 66:
    case 67:
      return {
        label: "Freezing Rain",
        iconName: "CloudSnow",
        gradientClass: "from-sky-300 to-indigo-500 shadow-indigo-500/10",
        bgClass: "bg-indigo-50/50 dark:bg-indigo-950/20",
        textColor: "text-indigo-600 dark:text-indigo-400",
      };
    case 71:
    case 73:
    case 75: {
      const label = code === 71 ? "Light Snow" : code === 73 ? "Moderate Snow" : "Heavy Snow";
      return {
        label,
        iconName: "Snowflake",
        gradientClass: "from-blue-200 to-sky-300 shadow-sky-300/10",
        bgClass: "bg-blue-50/30 dark:bg-blue-950/10",
        textColor: "text-sky-500 dark:text-sky-300",
      };
    }
    case 77:
      return {
        label: "Snow Grains",
        iconName: "Snowflake",
        gradientClass: "from-sky-100 to-slate-300 shadow-slate-300/10",
        bgClass: "bg-slate-50/40 dark:bg-slate-950/10",
        textColor: "text-slate-500 dark:text-slate-300",
      };
    case 80:
    case 81:
    case 82:
      return {
        label: "Showers",
        iconName: "CloudRain",
        gradientClass: "from-indigo-400 to-violet-600 shadow-violet-600/10",
        bgClass: "bg-indigo-50/50 dark:bg-indigo-950/20",
        textColor: "text-indigo-600 dark:text-indigo-400",
      };
    case 85:
    case 86:
      return {
        label: "Snow Showers",
        iconName: "Snowflake",
        gradientClass: "from-sky-200 to-blue-400 shadow-blue-400/10",
        bgClass: "bg-blue-50/40 dark:bg-blue-950/20",
        textColor: "text-blue-500 dark:text-blue-300",
      };
    case 95:
      return {
        label: "Thunderstorm",
        iconName: "CloudLightning",
        gradientClass: "from-purple-500 to-slate-900 shadow-purple-950/20",
        bgClass: "bg-purple-50/50 dark:bg-purple-950/20",
        textColor: "text-purple-600 dark:text-purple-400",
      };
    case 96:
    case 99:
      return {
        label: "Thunderstorm with Hail",
        iconName: "CloudLightning",
        gradientClass: "from-fuchsia-600 to-slate-900 shadow-fuchsia-950/20",
        bgClass: "bg-fuchsia-50/50 dark:bg-fuchsia-950/20",
        textColor: "text-fuchsia-600 dark:text-fuchsia-400",
      };
    default:
      return {
        label: "Unknown",
        iconName: "Cloud",
        gradientClass: "from-gray-400 to-slate-500 shadow-slate-500/10",
        bgClass: "bg-slate-50 dark:bg-slate-900/20",
        textColor: "text-slate-600 dark:text-slate-400",
      };
  }
}

export function formatDayName(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const today = new Date();
  if (date.toDateString() === today.toDateString()) {
    return "Today";
  }
  
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

export function formatFullDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  return date.toLocaleDateString("en-US", { 
    weekday: "long", 
    month: "short", 
    day: "numeric" 
  });
}

export function getUvLevel(uv: number): { text: string; color: string } {
  if (uv <= 2) return { text: "Low", color: "text-emerald-500 dark:text-emerald-400" };
  if (uv <= 5) return { text: "Moderate", color: "text-amber-500 dark:text-amber-400" };
  if (uv <= 7) return { text: "High", color: "text-orange-500 dark:text-orange-400" };
  if (uv <= 10) return { text: "Very High", color: "text-red-500 dark:text-red-400" };
  return { text: "Extreme", color: "text-purple-500 dark:text-purple-400" };
}

export function getFallbackRecommendations(
  temp: number,
  weatherCode: number,
  maxPrecipProb: number
): PlanningRecommendations {
  const isRainy = (weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82) || weatherCode >= 95;
  const isCold = temp < 10;
  const isHot = temp > 28;

  let clothingSummary = "Wear comfortable light clothing.";
  let clothingItems = ["T-shirt", "Sunglasses", "Light sneakers"];
  if (isRainy) {
    clothingSummary = "Carry rain protection and water-resistant footwear.";
    clothingItems = ["Rain jacket or umbrella", "Waterproof boots", "Comfortable layer"];
  } else if (isCold) {
    clothingSummary = "Dress in warm layers to preserve body heat.";
    clothingItems = ["Insulated coat", "Warm scarf & gloves", "Thick socks", "Thermal layers"];
  } else if (isHot) {
    clothingSummary = "Wear breathable, loose-fitting attire.";
    clothingItems = ["Light cotton clothing", "Wide-brim hat", "Sunglasses", "Sandals or light shoes"];
  }

  let activitySummary = "Great conditions for outdoor exploring.";
  let activityItems = ["Strolling in the park", "Sightseeing", "Outdoor photography"];
  if (isRainy) {
    activitySummary = "Indoor activities are highly recommended due to precipitation.";
    activityItems = ["Visiting a local museum", "Relaxing at a cafe", "Indoor sports or gym session"];
  } else if (isCold) {
    activitySummary = "Bracing weather; keep outdoor activities brief.";
    activityItems = ["Cozy indoor dining", "Brief brisk walk", "Visiting an indoor shopping venue"];
  } else if (isHot) {
    activitySummary = "Seek shade and avoid strenuous midday activities.";
    activityItems = ["Swimming at a pool or beach", "Visiting air-conditioned spaces", "Early morning jogging"];
  }

  let healthSummary = "Standard precautions apply for a comfortable day.";
  let healthItems = ["Stay hydrated throughout the day", "Check standard local forecasts"];
  if (isRainy) {
    healthSummary = "Mind wet surfaces and sudden drops in temperatures.";
    healthItems = ["Watch for slippery sidewalks", "Keep warm as rain can accelerate chill"];
  } else if (isCold) {
    healthSummary = "Protect skin from cold winds and dry air.";
    healthItems = ["Apply lip balm and moisturizer", "Keep core temperature warm"];
  } else if (isHot) {
    healthSummary = "High thermal stress possible; prevent dehydration.";
    healthItems = ["Drink plenty of water", "Apply SPF 30+ sunscreen", "Take breaks in air-conditioned areas"];
  }

  return {
    clothing: {
      title: "What to Wear (Advisor)",
      summary: clothingSummary,
      items: clothingItems,
    },
    activities: {
      title: "Activities & Outdoors",
      summary: activitySummary,
      items: activityItems,
    },
    health: {
      title: "Health & Comfort",
      summary: healthSummary,
      items: healthItems,
    },
    highlights: {
      summary: `Expect maximum temperatures around ${Math.round(temp)}°C. ${
        isRainy ? "Showers are expected; remember to keep an umbrella nearby." : "Clear or partly cloudy skies expected overall."
      }`,
    },
  };
}
