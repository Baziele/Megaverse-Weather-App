"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth-context";
import { EVENT_TYPES, AVAILABLE_INTERESTS } from "@/lib/types";
import { ENDPOINTS } from "@/lib/config";

export default function CreateEventPage() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [dateTime, setDateTime] = useState("");
    const [type, setType] = useState<(typeof EVENT_TYPES)[number]>("Outdoor");
    const [activityType, setActivityType] = useState<
        (typeof AVAILABLE_INTERESTS)[number]
    >(AVAILABLE_INTERESTS[0]);
    const [isPublic, setIsPublic] = useState(true);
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
    const [selectedLocation, setSelectedLocation] = useState<{
        name: string;
        lat: number;
        lon: number;
    } | null>(null);
    const [loading, setLoading] = useState(false);

    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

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

    const handleLocationSelect = (suggestion: {
        name: string;
        displayName: string;
        lat: number;
        lon: number;
    }) => {
        setLocation(suggestion.displayName);
        setSelectedLocation({
            name: suggestion.displayName,
            lat: suggestion.lat,
            lon: suggestion.lon,
        });
        setSuggestions([]);
        setShowSuggestions(false);
    };

    const handleTypeChange = (value: string) => {
        setType(value as (typeof EVENT_TYPES)[number]);
    };

    const handleActivityTypeChange = (value: string) => {
        setActivityType(value as (typeof AVAILABLE_INTERESTS)[number]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isAuthenticated || !user) {
            toast({
                title: "Authentication required",
                description: "Please log in to create an event.",
                variant: "destructive",
            });
            router.push("/login");
            return;
        }

        if (!selectedLocation) {
            toast({
                title: "Location required",
                description: "Please select a location from the suggestions.",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(ENDPOINTS.EVENTS.CREATE, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    title,
                    description,
                    location: selectedLocation,
                    dateTime,
                    type,
                    activityType,
                    isPublic,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to create event");
            }

            const event = await response.json();

            toast({
                title: "Event created!",
                description: "Your event has been created successfully.",
            });

            router.push(`/events/${event.id}`);
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to create event. Please try again.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background px-4 py-12">
            <div className="mx-auto w-full max-w-2xl">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-foreground">
                        Create an Event
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Plan your weather-dependent activities and let others
                        join in!
                    </p>
                </div>

                <div className="rounded-2xl bg-card p-8 shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="title">Event Title</Label>
                            <Input
                                id="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                placeholder="Give your event a name"
                                className="h-12 rounded-xl"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">
                                Description (Optional)
                            </Label>
                            <Textarea
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe your event..."
                                className="min-h-[100px] rounded-xl"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="location">Location</Label>
                            <div className="relative">
                                <Input
                                    id="location"
                                    value={location}
                                    onChange={(e) => {
                                        setLocation(e.target.value);
                                        setShowSuggestions(true);
                                        fetchSuggestions(e.target.value);
                                    }}
                                    onFocus={() => setShowSuggestions(true)}
                                    required
                                    placeholder="Enter location..."
                                    className="h-12 rounded-xl pl-5 pr-12"
                                />
                                <Search className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />

                                {showSuggestions && suggestions.length > 0 && (
                                    <div className="absolute z-10 mt-1 w-full rounded-lg border bg-card p-2 shadow-lg">
                                        {suggestions.map(
                                            (suggestion, index) => (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    className="w-full rounded-md px-4 py-2 text-left hover:bg-muted"
                                                    onClick={() =>
                                                        handleLocationSelect(
                                                            suggestion
                                                        )
                                                    }
                                                >
                                                    <div className="text-sm font-medium">
                                                        {suggestion.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {suggestion.displayName}
                                                    </div>
                                                </button>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="dateTime">Date & Time</Label>
                            <Input
                                id="dateTime"
                                type="datetime-local"
                                value={dateTime}
                                onChange={(e) => setDateTime(e.target.value)}
                                required
                                className="h-12 rounded-xl"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Event Type</Label>
                            <RadioGroup
                                value={type}
                                onValueChange={handleTypeChange}
                                className="grid grid-cols-3 gap-4"
                            >
                                {EVENT_TYPES.map((eventType) => (
                                    <label
                                        key={eventType}
                                        className={`flex cursor-pointer items-center justify-center rounded-lg border p-4 text-center text-sm font-medium ${
                                            type === eventType
                                                ? "border-primary bg-primary/10 text-primary"
                                                : "border-muted bg-card hover:bg-accent/50"
                                        }`}
                                    >
                                        <RadioGroupItem
                                            value={eventType}
                                            className="sr-only"
                                        />
                                        {eventType}
                                    </label>
                                ))}
                            </RadioGroup>
                        </div>

                        <div className="space-y-2">
                            <Label>Activity Type</Label>
                            <RadioGroup
                                value={activityType}
                                onValueChange={handleActivityTypeChange}
                                className="grid grid-cols-3 gap-4"
                            >
                                {AVAILABLE_INTERESTS.map((activity) => (
                                    <label
                                        key={activity}
                                        className={`flex cursor-pointer items-center justify-center rounded-lg border p-4 text-center text-sm font-medium ${
                                            activityType === activity
                                                ? "border-primary bg-primary/10 text-primary"
                                                : "border-muted bg-card hover:bg-accent/50"
                                        }`}
                                    >
                                        <RadioGroupItem
                                            value={activity}
                                            className="sr-only"
                                        />
                                        {activity}
                                    </label>
                                ))}
                            </RadioGroup>
                        </div>

                        <div className="space-y-2">
                            <Label>Visibility</Label>
                            <RadioGroup
                                value={isPublic ? "public" : "private"}
                                onValueChange={(value) =>
                                    setIsPublic(value === "public")
                                }
                                className="grid grid-cols-2 gap-4"
                            >
                                <label
                                    className={`flex cursor-pointer items-center justify-center rounded-lg border p-4 text-center text-sm font-medium ${
                                        isPublic
                                            ? "border-primary bg-primary/10 text-primary"
                                            : "border-muted bg-card hover:bg-accent/50"
                                    }`}
                                >
                                    <RadioGroupItem
                                        value="public"
                                        className="sr-only"
                                    />
                                    Public
                                </label>
                                <label
                                    className={`flex cursor-pointer items-center justify-center rounded-lg border p-4 text-center text-sm font-medium ${
                                        !isPublic
                                            ? "border-primary bg-primary/10 text-primary"
                                            : "border-muted bg-card hover:bg-accent/50"
                                    }`}
                                >
                                    <RadioGroupItem
                                        value="private"
                                        className="sr-only"
                                    />
                                    Private
                                </label>
                            </RadioGroup>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="h-12 w-full rounded-xl text-base font-semibold"
                        >
                            {loading ? "Creating Event..." : "Create Event"}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}
