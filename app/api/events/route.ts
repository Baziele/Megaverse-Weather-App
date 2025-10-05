import { NextResponse } from "next/server";
import { ENDPOINTS } from "@/lib/config";

async function checkWeatherSuitability(
    weatherData: any,
    activityType: string,
    eventType: string
): Promise<{ suitable: boolean; reason: string }> {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is not configured");
        }

        const prompt = `Given this weather data:
    - Temperature: ${weatherData.main.temp}°C
    - Feels like: ${weatherData.main.feels_like}°C
    - Humidity: ${weatherData.main.humidity}%
    - Wind speed: ${weatherData.wind.speed} m/s
    - Weather condition: ${weatherData.weather[0].description}

    For a ${eventType.toLowerCase()} event involving ${activityType.toLowerCase()}, determine if the weather conditions are suitable.
    Consider factors like:
    - Safety
    - Comfort
    - Activity requirements
    - Equipment considerations
    
    Respond in JSON format with two fields:
    - suitable: boolean (true/false)
    - reason: string (brief explanation in 10-15 words)`;

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
            {
                method: "POST",
                headers: {
                    "x-goog-api-key": apiKey,
                    "Content-Type": "application/json",
                },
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
        const result = JSON.parse(
            data.candidates?.[0]?.content?.parts?.[0]?.text || "{}"
        );

        return {
            suitable: result.suitable ?? true,
            reason:
                result.reason ??
                "Weather conditions appear generally favorable for this activity.",
        };
    } catch (error) {
        console.error("Weather suitability check error:", error);
        // Provide a reasonable fallback based on basic weather conditions
        const condition = weatherData.weather[0].main.toLowerCase();
        const temp = weatherData.main.temp;

        if (condition.includes("thunderstorm")) {
            return {
                suitable: false,
                reason: "Thunderstorms make outdoor activities unsafe",
            };
        }
        if (condition.includes("rain") && eventType === "Outdoor") {
            return {
                suitable: false,
                reason: "Rain may affect outdoor activities",
            };
        }
        if (temp > 35) {
            return {
                suitable: false,
                reason: "Extreme heat may make activities uncomfortable",
            };
        }
        if (temp < 0) {
            return {
                suitable: false,
                reason: "Below freezing temperatures require special consideration",
            };
        }

        return {
            suitable: true,
            reason: "Weather conditions appear generally suitable",
        };
    }
}

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const { location, dateTime, type, activityType } = data;

        // Get weather forecast for the event date and location
        const weatherResponse = await fetch(
            `${ENDPOINTS.WEATHER}?lat=${location.lat}&lon=${location.lon}`
        );

        if (!weatherResponse.ok) {
            throw new Error("Failed to fetch weather data");
        }

        const weatherData = await weatherResponse.json();

        // Check weather suitability using Gemini
        const suitability = await checkWeatherSuitability(
            weatherData.weather,
            activityType,
            type
        );

        // In a real app, you would:
        // 1. Validate the user's authentication
        // 2. Store the event in a database
        // 3. Handle attendees and notifications
        // For now, we'll just return a mock response
        const event = {
            id: crypto.randomUUID(),
            ...data,
            createdBy: "user123", // This would come from the authenticated user
            weatherSuitability: suitability,
        };

        return NextResponse.json(event);
    } catch (error) {
        console.error("Event creation error:", error);
        return NextResponse.json(
            { error: "Failed to create event" },
            { status: 500 }
        );
    }
}

export async function GET(request: Request) {
    // In a real app, you would:
    // 1. Query events from a database
    // 2. Filter by visibility and user access
    // 3. Paginate results
    // For now, return an empty list
    return NextResponse.json({ events: [] });
}
