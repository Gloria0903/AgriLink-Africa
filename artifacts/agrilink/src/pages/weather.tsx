import React, { useState } from "react";
import { useGetWeather } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Search, CloudRain, Sun, Wind, Droplets, Thermometer, Info } from "lucide-react";
import { format } from "date-fns";

export default function Weather() {
  const [locationInput, setLocationInput] = useState("");
  const [searchLocation, setSearchLocation] = useState("Nairobi, Kenya");
  const { getAuthHeaders } = useAuth();

  const { data: weather, isLoading, error } = useGetWeather(
    { location: searchLocation },
    { request: { headers: getAuthHeaders() } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (locationInput.trim()) {
      setSearchLocation(locationInput.trim());
    }
  };

  const getWeatherIcon = (condition: string) => {
    const c = condition.toLowerCase();
    if (c.includes("rain")) return <CloudRain className="w-12 h-12 text-blue-500" />;
    if (c.includes("cloud")) return <CloudRain className="w-12 h-12 text-gray-400" />; // using cloud icon placeholder
    return <Sun className="w-12 h-12 text-amber-500" />;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Weather Forecast</h1>
          <p className="text-muted-foreground mt-1">Plan your farming activities with localized weather data.</p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Enter location..." 
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              className="pl-9 h-11 rounded-xl bg-card border-border/60"
            />
          </div>
          <Button type="submit" className="h-11 rounded-xl px-6">Search</Button>
        </form>
      </div>

      {isLoading ? (
        <div className="animate-pulse space-y-6">
          <div className="h-64 bg-muted rounded-3xl w-full" />
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[1,2,3,4,5].map(i => <div key={i} className="h-40 bg-muted rounded-2xl" />)}
          </div>
        </div>
      ) : error ? (
        <Card className="bg-destructive/10 border-destructive/20 text-destructive p-6 rounded-2xl">
          <p className="font-medium text-center">Could not load weather data for this location. Please try another.</p>
        </Card>
      ) : weather ? (
        <>
          {/* Current Weather Hero */}
          <div className="bg-gradient-to-br from-primary/90 to-primary text-primary-foreground rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
            
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex items-center gap-2 mb-2 bg-white/20 w-fit px-3 py-1 rounded-full text-sm font-medium backdrop-blur-sm">
                  <MapPin className="w-4 h-4" /> {weather.location}
                </div>
                <h2 className="text-6xl sm:text-7xl font-display font-bold my-4">
                  {weather.temperature}°<span className="text-4xl text-primary-foreground/70">C</span>
                </h2>
                <div className="flex items-center gap-4 text-xl font-medium">
                  {getWeatherIcon(weather.condition)}
                  <span className="capitalize">{weather.condition}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 bg-black/10 p-6 rounded-2xl backdrop-blur-sm border border-white/10">
                <div className="space-y-1">
                  <span className="text-primary-foreground/70 text-sm flex items-center gap-1"><Droplets className="w-4 h-4"/> Humidity</span>
                  <p className="text-2xl font-bold">{weather.humidity}%</p>
                </div>
                <div className="space-y-1">
                  <span className="text-primary-foreground/70 text-sm flex items-center gap-1"><Wind className="w-4 h-4"/> Wind</span>
                  <p className="text-2xl font-bold">{weather.windSpeed} km/h</p>
                </div>
                <div className="space-y-1 col-span-2 mt-2 pt-4 border-t border-white/10">
                  <span className="text-primary-foreground/70 text-sm flex items-center gap-1"><CloudRain className="w-4 h-4"/> Rainfall</span>
                  <p className="text-xl font-bold">{weather.rainfall || 0} mm <span className="text-sm font-normal text-primary-foreground/80">expected</span></p>
                </div>
              </div>
            </div>
          </div>

          {/* Farming Advice */}
          {weather.farmingAdvice && (
            <Card className="border-accent/30 bg-accent/5 rounded-2xl shadow-sm">
              <CardContent className="p-6 flex gap-4 items-start">
                <div className="bg-accent/20 p-3 rounded-xl shrink-0 text-accent-foreground">
                  <Info className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground mb-1">Farming Advisory</h3>
                  <p className="text-muted-foreground leading-relaxed">{weather.farmingAdvice}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Forecast Grid */}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4">5-Day Forecast</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {weather.forecast.map((day, i) => (
                <Card key={i} className="rounded-2xl border-border/50 text-center hover:border-primary/30 transition-colors">
                  <CardContent className="p-4 sm:p-6">
                    <p className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
                      {format(new Date(day.date), 'EEE, MMM d')}
                    </p>
                    <div className="flex justify-center mb-4">
                      {getWeatherIcon(day.condition)}
                    </div>
                    <div className="flex items-center justify-center gap-2 text-foreground font-bold text-lg mb-2">
                      <span className="text-red-500">{day.maxTemp}°</span>
                      <span className="text-muted-foreground font-normal text-sm">/</span>
                      <span className="text-blue-500">{day.minTemp}°</span>
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center justify-center gap-1 bg-muted/50 py-1 rounded-md">
                      <Droplets className="w-3 h-3 text-blue-400"/> {day.rainChance}% rain
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
