export const mockWeatherData = {
    current: {
        temp_c: 22,
        temp: 22, // Added for component compatibility
        condition: {
            text: "Partly cloudy",
            icon: "//cdn.weatherapi.com/weather/64x64/day/116.png",
        },
        wind_kph: 15,
        wind_speed: 9.3, // Added wind speed in mph
        humidity: 65,
        feelslike_c: 21,
        feels_like: 21, // Added for component compatibility
        description: "Partly cloudy", // Added for component compatibility
    },
    forecast: {
        forecastday: [
            {
                date: new Date().toISOString().split("T")[0],
                day: "Sunday", // Added day name
                temp_max: 24,
                temp_min: 18,
                condition: "Partly cloudy",
                description: "Partly cloudy",
                precipitation: 10,
                maxtemp_c: 24,
                mintemp_c: 18,
                condition_details: {
                    text: "Partly cloudy",
                    icon: "//cdn.weatherapi.com/weather/64x64/day/116.png",
                },
            },
            {
                date: new Date(Date.now() + 86400000)
                    .toISOString()
                    .split("T")[0],
                day: "Monday",
                temp_max: 23,
                temp_min: 17,
                condition: "Sunny",
                description: "Sunny",
                precipitation: 0,
                maxtemp_c: 23,
                mintemp_c: 17,
                condition_details: {
                    text: "Sunny",
                    icon: "//cdn.weatherapi.com/weather/64x64/day/113.png",
                },
            },
            {
                date: new Date(Date.now() + 172800000)
                    .toISOString()
                    .split("T")[0],
                day: "Tuesday",
                temp_max: 25,
                temp_min: 19,
                condition: "Light rain",
                description: "Light rain",
                precipitation: 40,
                maxtemp_c: 25,
                mintemp_c: 19,
                condition_details: {
                    text: "Light rain",
                    icon: "//cdn.weatherapi.com/weather/64x64/day/296.png",
                },
            },
        ],
    },
};
