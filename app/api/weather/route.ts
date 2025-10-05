import { NextResponse } from "next/server";
import { ENDPOINTS } from "@/lib/config";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get("lat");
    const lon = searchParams.get("lon");

    if (!lat || !lon) {
        return NextResponse.json(
            { error: "Latitude and longitude parameters are required" },
            { status: 400 }
        );
    }

    try {
        // Get current weather
        const weatherResponse = await fetch(
            `${ENDPOINTS.WEATHER}?lat=${lat}&lon=${lon}`
        );
        const currentWeather = await weatherResponse.json();

        // Get forecast
        const forecastResponse = await fetch(
            `${ENDPOINTS.WEATHER_FORECAST}?lat=${lat}&lon=${lon}`
        );
        const forecast = await forecastResponse.json();

        return NextResponse.json({
            current: currentWeather,
            forecast: forecast,
        });
    } catch (error) {
        console.error("Weather API Error:", error);
        return NextResponse.json(
            { error: "Failed to fetch weather data" },
            { status: 500 }
        );
    }
}
