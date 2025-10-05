interface WeatherIconProps {
    condition: string;
    size?: "small" | "medium" | "large";
}

export function WeatherIcon({ condition, size = "medium" }: WeatherIconProps) {
    const getEmoji = (condition: string) => {
        const weatherType = condition.toLowerCase();
        switch (true) {
            case weatherType.includes("thunderstorm"):
                return "⛈️";
            case weatherType.includes("drizzle"):
                return "🌧️";
            case weatherType.includes("rain"):
                return "🌧️";
            case weatherType.includes("snow"):
                return "🌨️";
            case weatherType.includes("clear"):
                return "☀️";
            case weatherType.includes("clouds"):
                return "☁️";
            case weatherType.includes("mist") ||
                weatherType.includes("fog") ||
                weatherType.includes("haze"):
                return "🌫️";
            default:
                return "🌤️";
        }
    };

    const sizeClass = {
        small: "text-3xl",
        medium: "text-5xl",
        large: "text-7xl",
    }[size];

    return <div className={sizeClass}>{getEmoji(condition || "")}</div>;
}
