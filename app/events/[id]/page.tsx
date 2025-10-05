"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth-context";
import { ENDPOINTS } from "@/lib/config";
import type { Event } from "@/lib/types";

export default function EventDetailPage({
    params,
}: {
    params: { id: string };
}) {
    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const { toast } = useToast();

    useEffect(() => {
        async function fetchEvent() {
            try {
                const response = await fetch(ENDPOINTS.EVENTS.GET(params.id));
                if (!response.ok) throw new Error("Failed to fetch event");
                const data = await response.json();
                setEvent(data);
            } catch (error) {
                toast({
                    title: "Error",
                    description: "Failed to load event details.",
                    variant: "destructive",
                });
            } finally {
                setLoading(false);
            }
        }

        fetchEvent();
    }, [params.id, toast]);

    if (loading) {
        return (
            <div className="min-h-screen bg-background px-4 py-12">
                <div className="mx-auto w-full max-w-3xl">
                    <div className="space-y-4">
                        <div className="h-8 w-1/3 animate-pulse rounded-lg bg-muted"></div>
                        <div className="h-64 animate-pulse rounded-2xl bg-muted"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="min-h-screen bg-background px-4 py-12">
                <div className="mx-auto w-full max-w-3xl text-center">
                    <h1 className="mb-4 text-2xl font-bold">Event Not Found</h1>
                    <p className="mb-8 text-muted-foreground">
                        The event you're looking for doesn't exist or has been
                        removed.
                    </p>
                    <Link href="/">
                        <Button>Return Home</Button>
                    </Link>
                </div>
            </div>
        );
    }

    const eventDate = new Date(event.dateTime);
    const formattedDate = eventDate.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
    const formattedTime = eventDate.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
    });

    return (
        <div className="min-h-screen bg-background px-4 py-12">
            <div className="mx-auto w-full max-w-3xl">
                <div className="mb-8">
                    <Link
                        href="/events"
                        className="mb-4 inline-block text-sm text-muted-foreground hover:text-foreground"
                    >
                        ← Back to Events
                    </Link>
                    <h1 className="text-4xl font-bold text-foreground">
                        {event.title}
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        {event.type} {event.activityType} Event
                    </p>
                </div>

                <div className="grid gap-6">
                    {/* Main Info Card */}
                    <Card className="overflow-hidden rounded-2xl border-2">
                        <div className="p-6">
                            <div className="grid gap-6 sm:grid-cols-2">
                                {/* Date & Time */}
                                <div className="flex items-start gap-4">
                                    <CalendarDays className="mt-1 h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <div className="font-medium">
                                            {formattedDate}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm text-muted-foreground">
                                                {formattedTime}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Location */}
                                <div className="flex items-start gap-4">
                                    <MapPin className="mt-1 h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <div className="font-medium">
                                            {event.location.name}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            {event.description && (
                                <div className="mt-6">
                                    <h3 className="mb-2 font-semibold">
                                        About this event
                                    </h3>
                                    <p className="text-muted-foreground">
                                        {event.description}
                                    </p>
                                </div>
                            )}

                            {/* Weather Suitability */}
                            {event.weatherSuitability && (
                                <div
                                    className={`mt-6 rounded-xl border p-4 ${
                                        event.weatherSuitability.suitable
                                            ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950"
                                            : "border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950"
                                    }`}
                                >
                                    <h3 className="mb-2 font-semibold">
                                        Weather Suitability Analysis
                                    </h3>
                                    <p
                                        className={`text-sm ${
                                            event.weatherSuitability.suitable
                                                ? "text-green-700 dark:text-green-300"
                                                : "text-yellow-700 dark:text-yellow-300"
                                        }`}
                                    >
                                        {event.weatherSuitability.reason}
                                    </p>
                                </div>
                            )}

                            {/* Visibility & Attendees */}
                            <div className="mt-6 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Users className="h-5 w-5 text-muted-foreground" />
                                    <span className="text-sm text-muted-foreground">
                                        {event.isPublic
                                            ? "Public event"
                                            : "Private event"}
                                    </span>
                                </div>
                                {event.attendees &&
                                    event.attendees.length > 0 && (
                                        <div className="text-sm text-muted-foreground">
                                            {event.attendees.length} attending
                                        </div>
                                    )}
                            </div>
                        </div>
                    </Card>

                    {/* Action Buttons */}
                    {user && (
                        <div className="flex gap-4">
                            {event.createdBy === user.id && (
                                <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => {
                                        // Implement delete functionality
                                    }}
                                >
                                    Delete Event
                                </Button>
                            )}
                            {event.createdBy !== user.id && (
                                <Button
                                    className="w-full"
                                    onClick={() => {
                                        // Implement join/leave functionality
                                    }}
                                >
                                    {event.attendees?.includes(user.id)
                                        ? "Leave Event"
                                        : "Join Event"}
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
