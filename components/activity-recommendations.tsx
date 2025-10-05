"use client";

import { Card } from "@/components/ui/card";
import { CheckCircle2, XCircle } from "lucide-react";

interface ActivityRecommendation {
    activity: string;
    suitable: boolean;
    reason: string;
    icon: string;
}

interface ActivityRecommendationsProps {
    weatherData: {
        current: {
            temp: number;
            condition: string;
            wind_speed: number;
        };
    };
    userInterests: string[];
}

export function ActivityRecommendations({
    weatherData,
    userInterests,
}: ActivityRecommendationsProps) {
    const getActivityRecommendations = () => {
        const condition = weatherData.current.condition?.toLowerCase() || "";
        const temp = weatherData.current.temp;
        const windSpeed = weatherData.current.wind_speed;
        const recommendations = [];

        for (const activity of userInterests) {
            let suitable = false;
            let reason = "";
            let icon = "";

            switch (activity) {
                case "Running":
                    icon = "🏃";
                    if (
                        condition.includes("rain") ||
                        condition.includes("thunderstorm")
                    ) {
                        suitable = false;
                        reason = "Weather not ideal for running";
                    } else if (temp > 30) {
                        suitable = false;
                        reason = "Too hot for running";
                    } else {
                        suitable = true;
                        reason = "Good conditions for running";
                    }
                    break;

                case "Cycling":
                    icon = "🚴";
                    if (condition.includes("thunderstorm")) {
                        suitable = false;
                        reason = "Too dangerous for cycling";
                    } else if (condition.includes("rain")) {
                        suitable = false;
                        reason = "Wet and slippery conditions";
                    } else {
                        suitable = true;
                        reason = "Great cycling weather!";
                    }
                    break;

                case "Camping":
                    icon = "⛺";
                    if (condition.includes("thunderstorm")) {
                        suitable = false;
                        reason = "Dangerous camping conditions";
                    } else if (condition.includes("rain")) {
                        suitable = false;
                        reason = "Setting up camp in rain is miserable";
                    } else {
                        suitable = true;
                        reason = "Good conditions for camping!";
                    }
                    break;

                case "Fishing":
                    icon = "🎣";
                    if (condition.includes("thunderstorm")) {
                        suitable = false;
                        reason = "Unsafe conditions on the water";
                    } else if (
                        condition.includes("clouds") ||
                        condition.includes("rain")
                    ) {
                        suitable = true;
                        reason = "Fish are more active in overcast weather!";
                    } else {
                        suitable = true;
                        reason = "Good fishing conditions";
                    }
                    break;

                case "Bird Watching":
                    icon = "🦅";
                    if (condition.includes("thunderstorm") || windSpeed > 30) {
                        suitable = false;
                        reason = "Birds seek shelter in harsh weather";
                    } else if (condition.includes("clouds")) {
                        suitable = true;
                        reason = "Birds are more active in mild weather";
                    } else {
                        suitable = true;
                        reason = "Great visibility for bird watching";
                    }
                    break;

                case "Walking":
                    icon = "🚶";
                    if (condition.includes("thunderstorm")) {
                        suitable = false;
                        reason = "Unsafe walking conditions";
                    } else if (condition.includes("rain")) {
                        suitable = false;
                        reason = "Better to stay indoors";
                    } else {
                        suitable = true;
                        reason = "Perfect conditions for a walk";
                    }
                    break;

                case "Picnics":
                    icon = "🧺";
                    if (
                        condition.includes("rain") ||
                        condition.includes("thunderstorm")
                    ) {
                        suitable = false;
                        reason = "Weather not suitable for outdoor dining";
                    } else if (windSpeed > 25) {
                        suitable = false;
                        reason = "Too windy for a comfortable picnic";
                    } else if (temp < 15 || temp > 32) {
                        suitable = false;
                        reason = "Temperature not ideal for picnicking";
                    } else {
                        suitable = true;
                        reason = "Perfect picnic weather!";
                    }
                    break;

                case "Gardening":
                    icon = "🌱";
                    if (condition.includes("thunderstorm")) {
                        suitable = false;
                        reason = "Unsafe weather conditions";
                    } else if (condition.includes("rain")) {
                        suitable = true;
                        reason = "Great weather for planting!";
                    } else {
                        suitable = true;
                        reason = "Good gardening conditions";
                    }
                    break;

                default:
                    suitable = true;
                    reason = "Check conditions for your activity";
                    icon = "🎯";
            }

            recommendations.push({
                activity,
                suitable,
                reason,
                icon,
            });
        }

        return recommendations;
    };

    const recommendations = getActivityRecommendations();

    return (
        <div>
            <h3 className="mb-6 text-3xl font-bold text-foreground">
                Activity Recommendations
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {recommendations.map((rec) => (
                    <Card
                        key={rec.activity}
                        className={`group overflow-hidden rounded-2xl border-2 bg-card shadow-sm transition-all hover:scale-105 hover:shadow-lg ${
                            rec.suitable
                                ? "border-green-200/50"
                                : "border-red-200/50"
                        }`}
                    >
                        <div className="p-6">
                            <div className="mb-4 text-4xl">{rec.icon}</div>
                            <h4 className="mb-2 text-lg font-semibold text-card-foreground">
                                {rec.activity}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {rec.reason}
                            </p>
                            <div
                                className={`mt-4 inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold ${
                                    rec.suitable
                                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
                                        : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
                                }`}
                            >
                                {rec.suitable
                                    ? "Recommended"
                                    : "Not Recommended"}
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
