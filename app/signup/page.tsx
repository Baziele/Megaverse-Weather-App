"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { AVAILABLE_INTERESTS } from "@/lib/types";

export default function SignupPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [interests, setInterests] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const { signup } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const toggleInterest = (interest: string) => {
        setInterests((prev) =>
            prev.includes(interest)
                ? prev.filter((i) => i !== interest)
                : [...prev, interest]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (interests.length === 0) {
            toast({
                title: "Select at least one interest",
                description:
                    "Please choose at least one activity you're interested in.",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);

        try {
            const success = await signup(email, password, name, interests);
            if (success) {
                toast({
                    title: "Account created!",
                    description:
                        "Welcome to your personalized weather experience.",
                });
                router.push("/");
            } else {
                toast({
                    title: "Registration failed",
                    description:
                        "There was a problem creating your account. The email might already be in use.",
                    variant: "destructive",
                });
            }
        } catch (error) {
            toast({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background px-4 py-12">
            <div className="mx-auto w-full max-w-2xl">
                <div className="mb-8 text-center">
                    <h1 className="mb-2 text-4xl font-bold text-foreground">
                        Create Your Account
                    </h1>
                    <p className="text-muted-foreground">
                        Tell us about yourself to get personalized activity
                        recommendations
                    </p>
                </div>

                <div className="rounded-2xl bg-card p-8 shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                type="text"
                                placeholder="Your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="h-12 rounded-xl"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="h-12 rounded-xl"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="h-12 rounded-xl"
                            />
                        </div>

                        <div className="space-y-3">
                            <Label>
                                What activities do you enjoy? (Select at least
                                one)
                            </Label>
                            <div className="grid grid-cols-2 gap-3 rounded-xl bg-background p-4">
                                {AVAILABLE_INTERESTS.map((interest) => (
                                    <div
                                        key={interest}
                                        className="flex items-center space-x-2"
                                    >
                                        <Checkbox
                                            id={interest}
                                            checked={interests.includes(
                                                interest
                                            )}
                                            onCheckedChange={() =>
                                                toggleInterest(interest)
                                            }
                                        />
                                        <label
                                            htmlFor={interest}
                                            className="cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                        >
                                            {interest}
                                        </label>
                                    </div>
                                ))}
                            </div>
                            {interests.length > 0 && (
                                <p className="text-sm text-muted-foreground">
                                    {interests.length} interest(s) selected
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="h-12 w-full rounded-xl text-base font-semibold"
                        >
                            {loading ? "Creating account..." : "Create Account"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-muted-foreground">
                            Already have an account?{" "}
                            <Link
                                href="/login"
                                className="font-semibold text-primary hover:underline"
                            >
                                Log in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
