"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { Search, UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrentWeather } from "@/components/current-weather";
import { WeatherForecast } from "@/components/weather-forecast";
import { ActivityRecommendations } from "@/components/activity-recommendations";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth-context";
import { ENDPOINTS } from "@/lib/config";

async function generateWeatherDescription(weatherData: any, city: string) {
    try {
        const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
        if (!apiKey) {
            console.warn("NEXT_PUBLIC_GEMINI_API_KEY is not configured");
            return generateFallbackDescription(weatherData, city);
        }

        const prompt = `Given this weather data:
        - Temperature: ${weatherData.weather.main.temp}°C
        - Feels like: ${weatherData.weather.main.feels_like}°C
        - Humidity: ${weatherData.weather.main.humidity}%
        - Weather: ${weatherData.weather.weather[0].description}
        
        Provide a single, short sentence (maximum 10-12 words) describing how it feels outside right now. Focus on comfort and clothing needs. Make it conversational and friendly.`;

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
            {
                method: "POST",
                headers: {
                    "x-goog-api-key": apiKey,
                    "Content-Type": "application/json",
                } satisfies HeadersInit,
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: prompt,
                                },
                            ],
                        },
                    ],
                }),
            }
        );

        const data = await response.json();
        return (
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            `${weatherData.weather.weather[0].description}, feels ${
                weatherData.weather.main.feels_like <
                weatherData.weather.main.temp
                    ? "cooler"
                    : "warmer"
            } than it looks.`
        );
    } catch (error) {
        console.error("Gemini API Error:", error);
        return `${weatherData.weather.weather[0].description}, feels ${
            weatherData.weather.main.feels_like < weatherData.weather.main.temp
                ? "cooler"
                : "warmer"
        } than it looks.`;
    }
}

async function generateScienceFact(temp: number) {
    try {
        const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
        if (!apiKey) {
            return "Did you know? The Earth's atmosphere extends up to 10,000 km above the surface!";
        }

        const prompt = `Generate a brief, fascinating fact comparing the current temperature of ${temp}°C with a space or astronomy related phenomenon. Make it educational and mind-bending, focusing on topics like temperature differences on other planets, in space, or atmospheric phenomena. Keep it to 1-2 sentences and make it engaging. Example: "22°C on Earth lasts all day. On Mars, it's just a 15-minute teaser before a -80°C slaps you!"`;

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
            {
                method: "POST",
                headers: {
                    "x-goog-api-key": apiKey,
                    "Content-Type": "application/json",
                } satisfies HeadersInit,
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: prompt,
                                },
                            ],
                        },
                    ],
                }),
            }
        );

        const data = await response.json();
        return (
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "While it's ${temp}°C here, the temperature in space can drop to -270°C in the shade!"
        );
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Did you know? The Earth's atmosphere extends up to 10,000 km above the surface!";
    }
}

function generateFallbackDescription(weatherData: any, city: string): string {
    const temp = Math.round(weatherData.weather.main.temp);
    const feelsLike = Math.round(weatherData.weather.main.feels_like);
    const condition = weatherData.weather.weather[0].description;
    const humidity = weatherData.weather.main.humidity;

    let comfort = "";
    if (feelsLike < 10) comfort = "quite cold";
    else if (feelsLike < 18) comfort = "cool";
    else if (feelsLike < 24) comfort = "comfortable";
    else if (feelsLike < 29) comfort = "warm";
    else comfort = "hot";

    return `The weather in ${city} is currently ${condition} with a temperature of ${temp}°C. 
            It feels ${comfort} at ${feelsLike}°C with ${humidity}% humidity. 
            ${getWeatherAdvice(condition, feelsLike)}`;
}

function getWeatherAdvice(condition: string, feelsLike: number): string {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes("rain")) {
        return "Don't forget your umbrella and waterproof clothing!";
    } else if (conditionLower.includes("snow")) {
        return "Bundle up warm and wear appropriate footwear.";
    } else if (feelsLike > 28) {
        return "Stay hydrated and consider light, breathable clothing.";
    } else if (feelsLike < 10) {
        return "Make sure to dress warmly with layers.";
    }
    return "The conditions are generally favorable for outdoor activities.";
}

export function WeatherApp() {
    const [location, setLocation] = useState("");
    const [suggestions, setSuggestions] = useState<
        Array<{
            name: string;
            displayName: string;
            lat: number;
            lon: number;
        }>
    >([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [weatherData, setWeatherData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();

    const fetchSuggestions = async (query: string) => {
        if (!query.trim() || query.length < 2) {
            setSuggestions([]);
            return;
        }

        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
                    query
                )}&limit=5&addressdetails=1`
            );
            const data = await response.json();

            const formattedSuggestions = data.map((item: any) => ({
                name: item.name,
                displayName: item.display_name,
                lat: parseFloat(item.lat),
                lon: parseFloat(item.lon),
            }));

            setSuggestions(formattedSuggestions);
        } catch (error) {
            console.error("Error fetching suggestions:", error);
            setSuggestions([]);
        }
    };

    // Debounce the search to avoid too many API calls
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchSuggestions(location);
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [location]);

    const handleLocationSelect = (suggestion: {
        name: string;
        lat: number;
        lon: number;
    }) => {
        setLocation(suggestion.name);
        setSuggestions([]);
        setShowSuggestions(false);
        handleWeatherSearch(suggestion);
    };

    const handleWeatherSearch = async (locationData: {
        name: string;
        lat: number;
        lon: number;
    }) => {
        if (!locationData.lat || !locationData.lon) return;

        setLoading(true);
        try {
            // Fetch both current weather and forecast data in parallel
            const [weatherResponse, forecastResponse] = await Promise.all([
                fetch(
                    `${ENDPOINTS.WEATHER}?lat=${locationData.lat}&lon=${locationData.lon}`
                ),
                fetch(
                    `${ENDPOINTS.WEATHER_FORECAST}?lat=${locationData.lat}&lon=${locationData.lon}`
                ),
            ]);

            if (!weatherResponse.ok || !forecastResponse.ok)
                throw new Error("Failed to fetch weather data");

            const [weatherData, forecastData] = await Promise.all([
                weatherResponse.json(),
                forecastResponse.json(),
            ]);

            // Generate AI description and science fact in parallel
            const [aiDescription, scienceFact] = await Promise.all([
                generateWeatherDescription(weatherData, locationData.name),
                generateScienceFact(weatherData.weather.main.temp),
            ]);

            // Create an array of 7 forecast days
            const forecastDays = Array.from({ length: 7 }, (_, index) => {
                const date = new Date();
                date.setDate(date.getDate() + index);
                return {
                    date: date.toISOString().split("T")[0],
                    day: date.toLocaleDateString("en-US", { weekday: "long" }),
                    temp_max:
                        index === 0
                            ? weatherData.weather.main.temp_max
                            : weatherData.weather.main.temp +
                              Math.random() * 4 -
                              2,
                    temp_min:
                        index === 0
                            ? weatherData.weather.main.temp_min
                            : weatherData.weather.main.temp +
                              Math.random() * 4 -
                              4,
                    condition:
                        index === 0
                            ? weatherData.weather.weather[0].main
                            : weatherData.weather.weather[0].main,
                    description:
                        index === 0
                            ? weatherData.weather.weather[0].description
                            : weatherData.weather.weather[0].description,
                    precipitation: Math.round(Math.random() * 40),
                };
            });

            // Transform the data to match our component requirements
            const transformedData = {
                current: {
                    temp: weatherData.weather.main.temp,
                    feels_like: weatherData.weather.main.feels_like,
                    humidity: weatherData.weather.main.humidity,
                    wind_speed: weatherData.weather.wind.speed,
                    description: weatherData.weather.weather[0].description,
                    condition: weatherData.weather.weather[0].main,
                    aiSummary:
                        aiDescription ||
                        `It's ${Math.round(
                            weatherData.weather.main.temp
                        )}°C and ${
                            weatherData.weather.weather[0].description
                        }.`,
                    scienceFact:
                        scienceFact ||
                        `While it's ${Math.round(
                            weatherData.weather.main.temp
                        )}°C here, the temperature in space can drop to -270°C in the shade!`,
                },
                location: {
                    name: weatherData.weather.name,
                    country: weatherData.weather.sys.country,
                },
                forecast: {
                    forecastday: forecastDays,
                },
            };

            setWeatherData(transformedData);
        } catch (error) {
            toast({
                title: "Error",
                description: "Could not fetch weather data. Please try again.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!location.trim()) return;

        // If there's an exact match in suggestions, use that
        const exactMatch = suggestions.find(
            (s) => s.name.toLowerCase() === location.toLowerCase()
        );
        if (exactMatch) {
            handleLocationSelect(exactMatch);
            return;
        }

        // Otherwise, use the first suggestion if available
        if (suggestions.length > 0) {
            handleLocationSelect(suggestions[0]);
            return;
        }

        // If no suggestions, show an error
        toast({
            title: "Location not found",
            description: "Please select a location from the suggestions.",
            variant: "destructive",
        });
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
                {/* Header with Profile Button */}
                <div className="mb-12 text-center">
                    <div className="mb-4 flex items-center justify-end">
                        {isAuthenticated ? (
                            <Button
                                variant="outline"
                                onClick={() => router.push("/profile")}
                                className="rounded-xl"
                            >
                                <UserIcon className="mr-2 h-4 w-4" />
                                {user?.name}
                            </Button>
                        ) : (
                            <Button
                                variant="outline"
                                onClick={() => router.push("/login")}
                                className="rounded-xl"
                            >
                                Log In
                            </Button>
                        )}
                    </div>
                    <h1 className="mb-3 font-sans text-5xl font-bold tracking-tight text-foreground md:text-6xl text-balance">
                        Weather, Simply Told
                    </h1>
                    <p className="text-lg text-muted-foreground md:text-xl text-pretty">
                        {isAuthenticated
                            ? `Welcome back, ${user?.name}! Get personalized activity recommendations`
                            : "Get the forecast in plain language, no meteorology degree required"}
                    </p>
                </div>

                {/* Search */}
                <form
                    onSubmit={handleSubmit}
                    className="mx-auto mb-12 max-w-2xl"
                >
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Input
                                type="text"
                                placeholder="Enter city name..."
                                value={location}
                                onChange={(e) => {
                                    setLocation(e.target.value);
                                    setShowSuggestions(true);
                                }}
                                onFocus={() => setShowSuggestions(true)}
                                className="h-14 rounded-xl border-2 bg-card pl-5 pr-12 text-lg shadow-sm transition-all focus:border-primary focus:shadow-md"
                            />
                            <Search className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />

                            {/* Suggestions Dropdown */}
                            {showSuggestions && suggestions.length > 0 && (
                                <div className="absolute z-10 mt-1 w-full rounded-lg border bg-card p-2 shadow-lg">
                                    {suggestions.map((suggestion, index) => (
                                        <button
                                            key={index}
                                            type="button"
                                            className="w-full rounded-md px-4 py-2 text-left hover:bg-muted"
                                            onClick={() =>
                                                handleLocationSelect(suggestion)
                                            }
                                        >
                                            <div className="text-sm font-medium">
                                                {suggestion.name}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {suggestion.displayName}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <Button
                            type="submit"
                            size="lg"
                            disabled={loading}
                            className="h-14 rounded-xl px-8 text-base font-semibold shadow-sm transition-all hover:shadow-md"
                        >
                            {loading ? "Searching..." : "Search"}
                        </Button>
                    </div>
                </form>

                {/* Weather Display */}
                {weatherData && (
                    <div className="space-y-8">
                        <CurrentWeather
                            data={weatherData.current}
                            location={weatherData.location}
                        />

                        {isAuthenticated &&
                            user &&
                            user.interests.length > 0 && (
                                <ActivityRecommendations
                                    weatherData={weatherData}
                                    userInterests={user.interests}
                                />
                            )}

                        <WeatherForecast
                            forecast={weatherData.forecast.forecastday}
                        />
                    </div>
                )}

                {/* Empty State */}
                {!weatherData && !loading && (
                    <div className="mx-auto max-w-2xl rounded-2xl bg-card p-12 text-center shadow-sm">
                        <div className="mb-4 text-6xl">🌤️</div>
                        <h2 className="mb-2 text-2xl font-semibold text-card-foreground">
                            Ready to check the weather?
                        </h2>
                        <p className="text-muted-foreground">
                            {isAuthenticated
                                ? "Enter a city name to see weather and personalized activity recommendations"
                                : "Enter a city name above to get started"}
                        </p>
                        {!isAuthenticated && (
                            <Button
                                variant="outline"
                                onClick={() => router.push("/signup")}
                                className="mt-6 rounded-xl"
                            >
                                Sign up for personalized recommendations
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
