"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth-context";
import { ENDPOINTS } from "@/lib/config";
import type { Event } from "@/lib/types";

export default function EventsPage() {
    const [publicEvents, setPublicEvents] = useState<Event[]>([]);
    const [myEvents, setMyEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, isAuthenticated } = useAuth();
    const { toast } = useToast();

    useEffect(() => {
        async function fetchEvents() {
            try {
                // Fetch public events
                const publicResponse = await fetch(ENDPOINTS.EVENTS.LIST);
                const publicData = await publicResponse.json();
                setPublicEvents(publicData.events);

                // Fetch user's events if authenticated
                if (isAuthenticated) {
                    const myResponse = await fetch(ENDPOINTS.EVENTS.MY_EVENTS);
                    const myData = await myResponse.json();
                    setMyEvents(myData.events);
                }
            } catch (error) {
                toast({
                    title: "Error",
                    description: "Failed to load events.",
                    variant: "destructive",
                });
            } finally {
                setLoading(false);
            }
        }

        fetchEvents();
    }, [isAuthenticated, toast]);

    function renderEventCard(event: Event) {
        const eventDate = new Date(event.dateTime);
        const formattedDate = eventDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
        });
        const formattedTime = eventDate.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
        });

        return (
            <Link href={`/events/${event.id}`} key={event.id}>
                <Card className="group overflow-hidden rounded-xl border-2 transition-all hover:border-primary hover:shadow-md">
                    <div className="p-6">
                        <div className="mb-3">
                            <h3 className="text-xl font-semibold group-hover:text-primary">
                                {event.title}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {event.type} {event.activityType} Event
                            </p>
                        </div>

                        <div className="mb-4">
                            <div className="text-sm text-muted-foreground">
                                {formattedDate} at {formattedTime}
                            </div>
                            <div className="text-sm text-muted-foreground">
                                {event.location.name}
                            </div>
                        </div>

                        {event.weatherSuitability && (
                            <div
                                className={`rounded-lg border px-3 py-2 text-sm ${
                                    event.weatherSuitability.suitable
                                        ? "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300"
                                        : "border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-300"
                                }`}
                            >
                                {event.weatherSuitability.reason}
                            </div>
                        )}
                    </div>
                </Card>
            </Link>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background px-4 py-12">
                <div className="mx-auto w-full max-w-5xl">
                    <div className="mb-8 space-y-4">
                        <div className="h-8 w-1/4 animate-pulse rounded-lg bg-muted"></div>
                        <div className="h-8 w-1/3 animate-pulse rounded-lg bg-muted"></div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="h-48 animate-pulse rounded-xl bg-muted"
                            ></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background px-4 py-12">
            <div className="mx-auto w-full max-w-5xl">
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-4xl font-bold text-foreground">
                            Events
                        </h1>
                        <p className="mt-2 text-muted-foreground">
                            Discover weather-dependent activities in your area
                        </p>
                    </div>
                    {isAuthenticated && (
                        <Link href="/events/create">
                            <Button className="w-full sm:w-auto">
                                <Plus className="mr-2 h-4 w-4" />
                                Create Event
                            </Button>
                        </Link>
                    )}
                </div>

                <Tabs defaultValue="public">
                    <TabsList className="mb-6 w-full">
                        <TabsTrigger value="public" className="w-full">
                            Public Events
                        </TabsTrigger>
                        {isAuthenticated && (
                            <TabsTrigger value="my-events" className="w-full">
                                My Events
                            </TabsTrigger>
                        )}
                    </TabsList>

                    <TabsContent value="public">
                        {publicEvents.length > 0 ? (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {publicEvents.map(renderEventCard)}
                            </div>
                        ) : (
                            <div className="rounded-xl border-2 border-dashed p-8 text-center">
                                <h3 className="text-lg font-semibold">
                                    No public events yet
                                </h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Be the first to create a public event!
                                </p>
                                {isAuthenticated && (
                                    <Link href="/events/create">
                                        <Button className="mt-4">
                                            Create Event
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        )}
                    </TabsContent>

                    {isAuthenticated && (
                        <TabsContent value="my-events">
                            {myEvents.length > 0 ? (
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {myEvents.map(renderEventCard)}
                                </div>
                            ) : (
                                <div className="rounded-xl border-2 border-dashed p-8 text-center">
                                    <h3 className="text-lg font-semibold">
                                        You haven't created any events
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Start by creating your first event
                                    </p>
                                    <Link href="/events/create">
                                        <Button className="mt-4">
                                            Create Event
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </TabsContent>
                    )}
                </Tabs>
            </div>
        </div>
    );
}
