import React, { useState, useEffect } from "react";
import { GeocodingResult, WeatherData, PlanningRecommendations } from "./types";
import { getWeatherStyle, getFallbackRecommendations } from "./utils/weather";
import WeatherDetails from "./components/WeatherDetails";
import WeatherCharts from "./components/WeatherCharts";
import DailyForecastList from "./components/DailyForecastList";
import PlanningRecommendationsView from "./components/PlanningRecommendationsView";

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
  Search,
  Sparkles,
  MapPin,
  Loader2,
  History,
  X,
  AlertTriangle,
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

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecommending, setIsRecommending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfigError, setIsConfigError] = useState(false);

  const [selectedCity, setSelectedCity] = useState<GeocodingResult | null>(null);
  const [alternateCities, setAlternateCities] = useState<GeocodingResult[]>([]);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [recommendations, setRecommendations] = useState<PlanningRecommendations | null>(null);

  // Theme Management
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("theme");
    return saved ? saved === "dark" : true; // default to a gorgeous dark mode
  });

  // Recent Searches
  const [recentSearches, setRecentSearches] = useState<GeocodingResult[]>(() => {
    const saved = localStorage.getItem("recent_searches");
    return saved ? JSON.parse(saved) : [];
  });

  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const utcString = now.toUTCString().slice(17, 22); // e.g., "14:22"
      setCurrentTime(`UTC ${utcString}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Load default city on first load
  useEffect(() => {
    handleSearch("San Francisco", true);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    handleSearch(searchQuery.trim());
  };

  const handleSearch = async (query: string, isInitial = false) => {
    setIsLoading(true);
    setError(null);
    setAlternateCities([]);

    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
      const geoRes = await fetch(geoUrl);
      if (!geoRes.ok) {
        throw new Error("Geocoding service unavailable. Please try again later.");
      }

      const geoData = await geoRes.json();
      if (!geoData.results || geoData.results.length === 0) {
        throw new Error(
          `We couldn't find any results for "${query}". Please check the spelling, or try including a region/country name (e.g., "Paris, France").`
        );
      }

      const city = geoData.results[0];
      setSelectedCity(city);

      if (geoData.results.length > 1) {
        // Keep other results as alternatives for the user to choose
        setAlternateCities(geoData.results.slice(1, 4));
      }

      await fetchWeather(city);
      saveRecentSearch(city);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while searching for the city.");
      if (isInitial) {
        // Fallback default search if standard fails
        const fallbackCity: GeocodingResult = {
          id: 5391959,
          name: "San Francisco",
          latitude: 37.77493,
          longitude: -122.41942,
          country: "United States",
          admin1: "California",
          country_code: "US",
        };
        setSelectedCity(fallbackCity);
        await fetchWeather(fallbackCity);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const selectAlternateCity = async (city: GeocodingResult) => {
    setIsLoading(true);
    setError(null);
    setSelectedCity(city);
    // Move the selected one out of alternatives
    setAlternateCities((prev) => prev.filter((c) => c.id !== city.id));

    try {
      await fetchWeather(city);
      saveRecentSearch(city);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while loading weather data.");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWeather = async (city: GeocodingResult) => {
    const { latitude, longitude } = city;
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=auto`;

    const weatherRes = await fetch(weatherUrl);
    if (!weatherRes.ok) {
      throw new Error("Weather forecast service is currently offline. Please try again.");
    }

    const rawWeather = await weatherRes.json();

    const current = {
      temp: rawWeather.current.temperature_2m,
      apparentTemp: rawWeather.current.apparent_temperature,
      humidity: rawWeather.current.relative_humidity_2m,
      windSpeed: rawWeather.current.wind_speed_10m,
      isDay: rawWeather.current.is_day === 1,
      weatherCode: rawWeather.current.weather_code,
      precipitation: rawWeather.current.precipitation,
    };

    const daily = {
      dates: rawWeather.daily.time,
      weatherCode: rawWeather.daily.weather_code,
      tempMax: rawWeather.daily.temperature_2m_max,
      tempMin: rawWeather.daily.temperature_2m_min,
      apparentTempMax: rawWeather.daily.apparent_temperature_max,
      apparentTempMin: rawWeather.daily.apparent_temperature_min,
      uvIndex: rawWeather.daily.uv_index_max,
      precipitationSum: rawWeather.daily.precipitation_sum,
      precipitationProbability: rawWeather.daily.precipitation_probability_max,
      windSpeedMax: rawWeather.daily.wind_speed_10m_max,
    };

    const newWeatherData: WeatherData = {
      city: city.name,
      country: city.country,
      admin1: city.admin1,
      current,
      daily,
    };

    setWeatherData(newWeatherData);
    await fetchRecommendations(newWeatherData);
  };

  const fetchRecommendations = async (weather: WeatherData) => {
    setIsRecommending(true);
    setIsConfigError(false);

    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: weather.city,
          current: weather.current,
          daily: weather.daily,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to fetch suggestions.");
      }

      const data = await res.json();
      setRecommendations(data);
    } catch (err: any) {
      console.warn("AI Recommendations unavailable (reverting to rule-based fallback):", err);
      const fallback = getFallbackRecommendations(
        weather.current.temp,
        weather.current.weatherCode,
        Math.max(...weather.daily.precipitationProbability)
      );
      setRecommendations(fallback);

      // Determine if it is a credential configuration error
      if (
        err.message?.includes("GEMINI_API_KEY") ||
        err.message?.includes("missing") ||
        err.message?.includes("Secrets")
      ) {
        setIsConfigError(true);
      } else {
        setIsConfigError(true); // Treat general failures as API key missing indicator for clean guidance
      }
    } finally {
      setIsRecommending(false);
    }
  };

  const saveRecentSearch = (city: GeocodingResult) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter((item) => item.id !== city.id);
      const updated = [city, ...filtered].slice(0, 5); // Keep up to 5 recent searches
      localStorage.setItem("recent_searches", JSON.stringify(updated));
      return updated;
    });
  };

  const removeRecentSearch = (e: React.MouseEvent, cityId: number) => {
    e.stopPropagation();
    setRecentSearches((prev) => {
      const updated = prev.filter((item) => item.id !== cityId);
      localStorage.setItem("recent_searches", JSON.stringify(updated));
      return updated;
    });
  };

  // Weather style variables for current condition card
  const currentWeatherStyle = weatherData
    ? getWeatherStyle(weatherData.current.weatherCode, weatherData.current.isDay)
    : null;

  const CurrentWeatherIcon = currentWeatherStyle ? IconMap[currentWeatherStyle.iconName] || Cloud : Cloud;

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300`}>
      {/* Upper Navigation/Header */}
      <header className="border-b border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-[#0f172a]/60 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-sky-500 p-2 rounded-lg text-white shadow-md">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19c.7 0 1.2-.6 1.2-1.2V9.5c0-.4-.2-.8-.6-1L12.7 5.7c-.4-.2-1-.2-1.4 0L5.9 8.5c-.4.2-.6.6-.6 1V17.8c0 .7.5 1.2 1.2 1.2h11z"/></svg>
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black tracking-tight text-slate-800 dark:text-white leading-none">
                ATMOS<span className="text-sky-500 dark:text-sky-400 font-extrabold">VUE</span>
              </h1>
              <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-[0.15em] font-semibold leading-none mt-1">
                Open-Meteo Precision Core
              </p>
            </div>
          </div>

          {/* Search form */}
          <form id="search-form" onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative hidden md:block">
            <div className="relative">
              <input
                id="search-input"
                type="text"
                placeholder="Search city (e.g., Reykjavik, IS)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full text-xs font-medium placeholder-slate-400 dark:placeholder-slate-500 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-all duration-200"
              />
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-2.5" />
            </div>
          </form>

          {/* Indicators & Actions */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 text-[11px] font-bold tracking-wider">
              <span className="flex items-center text-emerald-500 dark:text-emerald-400">
                <span className="relative flex h-2 w-2 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                API SYNCED
              </span>
              <span className="text-slate-400 dark:text-slate-500">{currentTime || "UTC 14:22"}</span>
            </div>

            {/* Theme toggler */}
            <button
              id="theme-toggler"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-all"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Mobile Search Input */}
        <div className="sm:hidden block">
          <form id="mobile-search-form" onSubmit={handleSearchSubmit}>
            <div className="relative">
              <input
                id="mobile-search-input"
                type="text"
                placeholder="Search cities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition-all"
              />
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3" />
            </div>
          </form>
        </div>

        {/* Error Notification Alert */}
        {error && (
          <div id="error-alert" className="bg-rose-500/10 dark:bg-rose-500/5 border border-rose-500/30 rounded-2xl p-4 flex items-start gap-3 shadow-sm">
            <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-rose-800 dark:text-rose-400">Search Error</h3>
              <p className="text-xs text-rose-600 dark:text-rose-400/90 mt-1 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* Alternate matches bar */}
        {alternateCities.length > 0 && !isLoading && (
          <div id="alternates-bar" className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 dark:text-slate-500 font-medium">Alternative matches:</span>
            {alternateCities.map((city) => (
              <button
                key={city.id}
                onClick={() => selectAlternateCity(city)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-transparent hover:border-indigo-500/20 transition-all font-medium text-[11px]"
              >
                {city.name}
                {city.admin1 ? `, ${city.admin1}` : ""} ({city.country_code})
              </button>
            ))}
          </div>
        )}

        {/* Primary Dashboard layout */}
        {isLoading ? (
          <div id="loader-view" className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase">Fetching Weather Records...</p>
          </div>
        ) : (
          weatherData && (
            <div id="dashboard-layout" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Side: Recent Searches & Current weather details (columns 1 to 4) */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Recent Searches panel */}
                {recentSearches.length > 0 && (
                  <div id="recents-card" className="bg-white dark:bg-slate-900/60 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
                    <div className="flex items-center gap-1.5 mb-3 text-slate-400 dark:text-slate-500">
                      <History className="w-3.5 h-3.5" />
                      <span className="text-[10px] tracking-wider font-bold uppercase">Recent Searches</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map((city) => (
                        <div
                          key={city.id}
                          onClick={() => selectAlternateCity(city)}
                          className="group flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950/40 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-100 dark:border-slate-800/60 cursor-pointer text-slate-600 dark:text-slate-300 transition-all text-[11px] font-medium"
                        >
                          <MapPin className="w-2.5 h-2.5 text-slate-400 group-hover:text-indigo-500" />
                          <span>{city.name}</span>
                          <button
                            onClick={(e) => removeRecentSearch(e, city.id)}
                            className="p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-300 transition-colors ml-1"
                            aria-label="Remove search"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Main Temperature & Weather card */}
                {currentWeatherStyle && (
                  <div
                    id="current-weather-card"
                    className="relative overflow-hidden p-6 rounded-2xl border border-slate-200 dark:border-[#1e293b] shadow-xl bg-white dark:bg-[#0f172a] flex flex-col justify-between min-h-[235px] transition-all duration-300"
                  >
                    {/* Glowing blur-3xl circle in the top right corner */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-sky-500/10 dark:bg-sky-500/10 rounded-full -translate-y-12 translate-x-12 blur-3xl pointer-events-none"></div>

                    <div className="relative z-10 flex justify-between items-start gap-3">
                      <div>
                        <div className="bg-slate-100 dark:bg-slate-800/50 px-3 py-1 rounded-full text-[11px] font-semibold text-sky-500 dark:text-sky-400 border border-sky-400/20 inline-block mb-3">
                          CURRENT WEATHER
                        </div>
                        <h2 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white">
                          {weatherData.city}
                        </h2>
                        <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block mt-0.5">
                          {weatherData.admin1 ? `${weatherData.admin1}, ` : ""}
                          {weatherData.country || ""}
                        </span>
                      </div>
                      <div className={`p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 shadow-sm border border-slate-200/50 dark:border-slate-800/50 ${currentWeatherStyle.textColor}`}>
                        <CurrentWeatherIcon className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="relative z-10 mt-6 flex items-end gap-1">
                      <span className="text-7xl sm:text-8xl font-light tracking-tighter text-slate-800 dark:text-white leading-none">
                        {Math.round(weatherData.current.temp)}°
                      </span>
                      <span className="text-3xl text-slate-400 dark:text-slate-500 font-light mb-1.5">C</span>
                    </div>

                    <div className="relative z-10 mt-4 pt-4 border-t border-dashed border-slate-200 dark:border-[#1e293b] flex justify-between items-center text-xs">
                      <span className="text-base font-semibold text-slate-700 dark:text-slate-200">
                        {currentWeatherStyle.label}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500 font-mono font-medium">
                        High: {Math.round(weatherData.daily.tempMax[0])}° / Low: {Math.round(weatherData.daily.tempMin[0])}°
                      </span>
                    </div>
                  </div>
                )}

                {/* Subgrid with specific details: Humidity, Wind speed, apparent temperature, UV index */}
                <WeatherDetails current={weatherData.current} daily={weatherData.daily} />
              </div>

              {/* Right Side: Forecast Trends Chart & 7-Day Forecast Rows (columns 5 to 12) */}
              <div className="lg:col-span-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Trends Chart (takes 7 cols on larger view, full on smaller) */}
                  <div className="md:col-span-7 h-full">
                    <WeatherCharts daily={weatherData.daily} isDarkMode={isDarkMode} />
                  </div>

                  {/* 7-Day list (takes 5 cols on larger view, full on smaller) */}
                  <div className="md:col-span-5 h-full">
                    <DailyForecastList daily={weatherData.daily} />
                  </div>
                </div>

                {/* AI-powered Weather Planning Suggestions section (full width of right-span) */}
                <div className="pt-2">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-4.5 h-4.5 text-indigo-500" />
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Smart Planning Recommendations</h3>
                    <span className="text-[10px] font-mono bg-indigo-500/10 dark:bg-indigo-500/25 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded-md font-semibold ml-auto">
                      AI Powered
                    </span>
                  </div>

                  <PlanningRecommendationsView
                    recommendations={recommendations}
                    isLoading={isRecommending}
                    isConfigError={isConfigError}
                  />
                </div>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}
