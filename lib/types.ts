export interface User {
    id: string;
    email: string;
    name: string;
    interests: string[];
    createdAt: string;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export const AVAILABLE_INTERESTS = [
    "Running",
    "Cycling",
    "Hiking",
    "Swimming",
    "Beach Activities",
    "Skiing",
    "Snowboarding",
    "Photography",
    "Picnics",
    "Gardening",
    "Outdoor Sports",
    "Camping",
    "Fishing",
    "Bird Watching",
    "Walking",
] as const;

export interface Event {
    id: string;
    title: string;
    description?: string;
    location: {
        name: string;
        lat: number;
        lon: number;
    };
    dateTime: string;
    type: string;
    activityType: string;
    isPublic: boolean;
    createdBy: string;
    attendees?: string[];
    weatherSuitability?: {
        suitable: boolean;
        reason: string;
    };
}

export interface CreateEventInput {
    title: string;
    description?: string;
    location: {
        name: string;
        lat: number;
        lon: number;
    };
    dateTime: string;
    type: string;
    activityType: string;
    isPublic: boolean;
}

export const EVENT_TYPES = ["Indoor", "Outdoor", "Both"] as const;
export type EventType = (typeof EVENT_TYPES)[number];
