
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const categories = [
  {
    id: "code",
    title: "Code Assistant",
    description: "Write code, fix errors and explore programming.",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900",
    color: "from-blue-600/80 to-indigo-900/90",
  },
  {
    id: "cooking",
    title: "Cooking Assistant",
    description: "Discover recipes, cooking tips and delicious ideas.",
    image:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=900",
    color: "from-orange-600/80 to-red-900/90",
  },
  {
    id: "business",
    title: "Business & Startup",
    description: "Explore startup ideas and grow your business.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900",
    color: "from-purple-600/80 to-pink-900/90",
  },
  {
    id: "finance",
    title: "Personal Finance",
    description: "Learn budgeting, saving and financial planning.",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=900",
    color: "from-emerald-600/80 to-teal-900/90",
  },
];

export default function CategoriesPage() {
  const router = useRouter();

  const [loadingCategory, setLoadingCategory] = useState("");
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/auth");
      return;
    }

    setAuthChecked(true);
  }, [router]);

  const handleCategorySelect = (category) => {
    if (!authChecked || loadingCategory) return;

    setLoadingCategory(category.id);
    router.push(`/chat?category=${category.id}`);
  };

  if (!authChecked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white text-gray-700">
        <p>Checking login...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-white px-5 py-8 text-gray-900 md:py-12">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-8">
          <button
            type="button"
            onClick={() => router.push("/auth")}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-100"
          >
            ← Back to Login
          </button>
        </div>

        <div className="mb-12 text-center">
          <p className="mb-4 inline-block rounded-full border border-purple-200 bg-purple-50 px-5 py-2 text-sm font-semibold text-purple-700">
            PERSONALIZED AI EXPERIENCE
          </p>

          <h1 className="text-3xl font-bold md:text-5xl">
            Choose Your{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Assistant
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-gray-600">
            Select a category to begin your conversation with an AI assistant
            designed for your interests.
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => handleCategorySelect(category)}
              disabled={loadingCategory !== ""}
              className="group relative h-[340px] min-w-0 w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 text-left shadow-lg transition duration-300 hover:-translate-y-2 hover:shadow-xl disabled:cursor-wait disabled:opacity-70"
            >
              <img
                src={category.image}
                alt={category.title}
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />

              <div
                className={`absolute inset-0 bg-gradient-to-t ${category.color} opacity-95`}
              />

              <div className="absolute inset-0 flex flex-col justify-end p-5">
                <div className="mb-4 h-1 w-10 rounded-full bg-white transition-all duration-300 group-hover:w-16" />

                <h2 className="text-xl font-bold leading-snug text-white">
                  {category.title}
                </h2>

                <p className="mt-3 text-sm leading-6 text-white">
                  {category.description}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-white/30 pt-4">
                  <span className="text-sm font-semibold text-white">
                    {loadingCategory === category.id
                      ? "Opening..."
                      : "Start Conversation"}
                  </span>

                  <span className="text-xl text-white transition-transform duration-300 group-hover:translate-x-2">
                    →
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-gray-500">
          Choose any assistant to start a new conversation.
        </p>
      </div>
    </main>
  );
}
