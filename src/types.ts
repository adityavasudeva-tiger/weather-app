export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone?: string;
  country_code?: string;
}

export interface CurrentWeather {
  temp: number;
  apparentTemp: number;
  humidity: number;
  windSpeed: number;
  isDay: boolean;
  weatherCode: number;
  precipitation: number;
}

export interface DailyForecast {
  dates: string[];
  weatherCode: number[];
  tempMax: number[];
  tempMin: number[];
  apparentTempMax: number[];
  apparentTempMin: number[];
  uvIndex: number[];
  precipitationSum: number[];
  precipitationProbability: number[];
  windSpeedMax: number[];
}

export interface PlanningSection {
  title: string;
  summary: string;
  items: string[];
}

export interface PlanningRecommendations {
  clothing: PlanningSection;
  activities: PlanningSection;
  health: PlanningSection;
  highlights: {
    summary: string;
  };
}

export interface WeatherData {
  city: string;
  country?: string;
  admin1?: string;
  current: CurrentWeather;
  daily: DailyForecast;
}
