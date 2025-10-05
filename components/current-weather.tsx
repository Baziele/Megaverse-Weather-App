"use client";

import { Card } from "@/components/ui/card";
import { WeatherIcon } from "@/components/weather-icon";

interface CurrentWeatherProps {
    data: {
        temp: number;
        feels_like: number;
        humidity: number;
        wind_speed: number;
        description: string;
        condition: string;
        aiSummary: string;
        scienceFact: string;
    };
    location: {
        name: string;
        country: string;
    };
}

export function CurrentWeather({ data, location }: CurrentWeatherProps) {
    return (
        <div className="space-y-6">
            {/* Main Weather Card */}
            <Card className="overflow-hidden rounded-3xl border-2 bg-card shadow-lg">
                <div className="p-8 md:p-12">
                    <div className="mb-6">
                        <h2 className="text-3xl font-bold text-card-foreground md:text-4xl">
                            {location.name}, {location.country}
                        </h2>
                        <p className="mt-1 text-lg text-muted-foreground capitalize">
                            {data.description}
                        </p>
                    </div>

                    <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
                        {/* Left side: Temperature & Icon */}
                        <div className="flex items-start gap-6">
                            <WeatherIcon
                                condition={data.condition}
                                size="large"
                            />
                            <div>
                                <div className="text-7xl font-bold text-card-foreground md:text-8xl">
                                    {Math.round(data.temp)}°
                                </div>
                                <div className="mt-2 text-xl text-muted-foreground">
                                    Feels like {Math.round(data.feels_like)}°
                                </div>
                            </div>
                        </div>

                        {/* Middle: Weather Details */}
                        <div className="grid grid-cols-2 gap-6 md:gap-8">
                            <div className="rounded-2xl bg-accent/30 p-4 text-center">
                                <div className="mb-1 text-3xl">💧</div>
                                <div className="text-2xl font-semibold text-accent-foreground">
                                    {data.humidity}%
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    Humidity
                                </div>
                            </div>
                            <div className="rounded-2xl bg-secondary/30 p-4 text-center">
                                <div className="mb-1 text-3xl">💨</div>
                                <div className="text-2xl font-semibold text-secondary-foreground">
                                    {Math.round(data.wind_speed)}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    mph
                                </div>
                            </div>
                        </div>

                        {/* Right side: AI Summary */}
                        <div className="relative w-[380px] shrink-0 rounded-xl bg-muted/50 p-8">
                            <div className="absolute left-4 top-4 text-4xl text-foreground/30">
                                "
                            </div>
                            <p className="relative text-2xl font-medium leading-relaxed text-card-foreground">
                                {data.aiSummary}
                            </p>
                            <div className="absolute bottom-4 right-4 text-4xl text-foreground/30">
                                "
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Science Fact Card */}
            <Card className="rounded-3xl border-2 bg-primary/5 shadow-lg">
                <div className="p-8 md:p-10">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="text-3xl">🚀</div>
                        <h3 className="text-2xl font-bold text-card-foreground">
                            Space Weather Fun Fact
                        </h3>
                    </div>
                    <p className="text-lg leading-relaxed text-card-foreground text-pretty">
                        {data.scienceFact}
                    </p>
                </div>
            </Card>
        </div>
    );
}
