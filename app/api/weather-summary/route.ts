import { NextResponse } from "next/server";
import { ENDPOINTS } from "@/lib/config";

async function generateWeatherDescription(weatherData: any, city: string) {
    try {
        const prompt = `Given this weather data for ${city}:
        - Temperature: ${weatherData.weather.main.temp}°C
        - Feels like: ${weatherData.weather.main.feels_like}°C
        - Humidity: ${weatherData.weather.main.humidity}%
        - Wind speed: ${weatherData.weather.wind.speed} m/s
        - Weather condition: ${weatherData.weather.weather[0].description}
        
        Provide a natural, conversational description of what it would actually feel like to be outside right now. Include how it feels on the skin, what clothes might be appropriate, and whether it's pleasant for outdoor activities. Keep it brief and friendly.`;

        if (!process.env.GEMINI_API_KEY) {
            throw new Error("GEMINI_API_KEY is not defined");
        }

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
            {
                method: "POST",
                headers: {
                    "x-goog-api-key": process.env.GEMINI_API_KEY as string,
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
        return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch (error) {
        console.error("Gemini API Error:", error);
        return null;
    }
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get("lat");
    const lon = searchParams.get("lon");
    const city = searchParams.get("city");

    if (!lat || !lon || !city) {
        return NextResponse.json(
            { error: "Latitude, longitude, and city parameters are required" },
            { status: 400 }
        );
    }

    try {
        // Get current weather
        const weatherResponse = await fetch(
            `${ENDPOINTS.WEATHER}?lat=${lat}&lon=${lon}`
        );
        const weatherData = await weatherResponse.json();

        // Generate AI description
        const aiDescription = await generateWeatherDescription(
            weatherData,
            city
        );

        // Fallback description if AI fails
        const fallbackDescription = `The weather in ${city} is currently ${weatherData.weather.weather[0].description} 
            with a temperature of ${weatherData.weather.main.temp}°C. It feels like ${weatherData.weather.main.feels_like}°C.`;

        return NextResponse.json({
            summary: aiDescription || fallbackDescription,
        });
    } catch (error) {
        console.error("Weather Summary API Error:", error);
        return NextResponse.json(
            { error: "Failed to generate weather summary" },
            { status: 500 }
        );
    }
}
