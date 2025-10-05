"use client"

import { Card } from "@/components/ui/card"
import { WeatherIcon } from "@/components/weather-icon"

interface ForecastDay {
  date: string
  day: string
  temp_max: number
  temp_min: number
  condition: string
  description: string
  precipitation: number
}

interface WeatherForecastProps {
  forecast: ForecastDay[]
}

export function WeatherForecast({ forecast }: WeatherForecastProps) {
  return (
    <div>
      <h3 className="mb-6 text-3xl font-bold text-foreground">7-Day Forecast</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {forecast.map((day, index) => (
          <Card
            key={day.date}
            className="group overflow-hidden rounded-2xl border-2 bg-card shadow-sm transition-all hover:scale-105 hover:shadow-lg"
          >
            <div className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-lg font-semibold text-card-foreground">{index === 0 ? "Today" : day.day}</div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(day.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </div>
                <WeatherIcon condition={day.condition} size="medium" />
              </div>

              <div className="mb-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-card-foreground">{Math.round(day.temp_max)}°</span>
                <span className="text-xl text-muted-foreground">{Math.round(day.temp_min)}°</span>
              </div>

              <p className="mb-3 text-sm capitalize text-muted-foreground">{day.description}</p>

              {day.precipitation > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-accent/20 px-3 py-2">
                  <span className="text-lg">🌧️</span>
                  <span className="text-sm font-medium text-accent-foreground">
                    {day.precipitation}% chance of rain
                  </span>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
