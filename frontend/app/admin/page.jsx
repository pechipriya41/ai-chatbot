
"use client";
import API_BASE_URL from "../../services/apiConfig";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = `${API_BASE_URL}/api/admin`;
export default function AdminDashboard() {
    const router = useRouter();

    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            const token = localStorage.getItem("token");
            const savedUser = localStorage.getItem("user");

            if (!token || !savedUser) {
                router.replace("/auth");
                return;
            }

            try {
                const user = JSON.parse(savedUser);

                if (user.role !== "admin") {
                    router.replace("/categories");
                    return;
                }

                const response = await fetch(`${API_URL}/dashboard`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (response.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    router.replace("/auth");
                    return;
                }

                if (response.status === 403) {
                    router.replace("/categories");
                    return;
                }

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load dashboard");
                }

                setAnalytics(data.analytics);
            } catch (err) {
                setError(err.message || "Something went wrong.");
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/auth");
    };

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-gray-600">Loading Admin Dashboard...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50 p-6">
                <p className="text-red-600">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="rounded-lg bg-blue-600 px-5 py-2 text-white"
                >
                    Try Again
                </button>
            </main>
        );
    }

    if (!analytics) return null;

    const stats = [
        { title: "Total Users", value: analytics.totalUsers, icon: "👥" },
        { title: "Total Conversations", value: analytics.totalSessions, icon: "💬" },
        { title: "Total Messages", value: analytics.totalMessages, icon: "✉️" },
        { title: "Positive Ratings", value: analytics.totalLikes, icon: "👍" },
        { title: "Negative Ratings", value: analytics.totalDislikes, icon: "👎" }
    ];

    return (
        <main className="min-h-screen bg-gray-50 text-gray-900">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 bg-white px-6 py-5 md:px-10">
                <div>
                    <h1 className="text-2xl font-bold">
                        AI Chatspace
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Administrator Dashboard
                    </p>
                </div>

                <button
                    onClick={handleLogout}
                    className="rounded-lg bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100"
                >
                    Logout
                </button>
            </header>

            <section className="mx-auto max-w-7xl px-6 py-8 md:px-10">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold">
                        Dashboard Overview
                    </h2>
                    <p className="mt-2 text-gray-500">
                        Monitor users and chatbot engagement.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {stats.map((stat) => (
                        <div
                            key={stat.title}
                            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-gray-500">
                                    {stat.title}
                                </p>
                                <span className="text-2xl">
                                    {stat.icon}
                                </span>
                            </div>

                            <p className="mt-4 text-3xl font-bold">
                                {stat.value ?? 0}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h3 className="text-lg font-bold">
                            Category Engagement
                        </h3>

                        <div className="mt-5 space-y-4">
                            {analytics.categoryStats?.length > 0 ? (
                                analytics.categoryStats.map((item) => (
                                    <div
                                        key={item.category || "unknown"}
                                        className="flex items-center justify-between border-b border-gray-100 pb-3"
                                    >
                                        <span className="font-medium capitalize">
                                            {item.category || "Uncategorized"}
                                        </span>
                                        <span className="font-bold text-blue-600">
                                            {item.total}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500">
                                    No category data available yet.
                                </p>
                            )}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h3 className="text-lg font-bold">
                            Recently Registered Users
                        </h3>

                        <div className="mt-5 space-y-4">
                            {analytics.recentUsers?.length > 0 ? (
                                analytics.recentUsers.map((user) => (
                                    <div
                                        key={user._id}
                                        className="border-b border-gray-100 pb-3"
                                    >
                                        <p className="font-semibold">
                                            {user.name}
                                        </p>
                                        <p className="mt-1 text-sm text-gray-500">
                                            {user.email}
                                        </p>
                                        <p className="mt-1 text-xs capitalize text-blue-600">
                                            {user.role}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500">
                                    No users registered yet.
                                </p>
                            )}
                        </div>
                    </section>
                </div>

                <p className="mt-8 text-center text-xs text-gray-400">
                    AI Chatspace Admin Panel
                </p>
            </section>
        </main>
    );
}
