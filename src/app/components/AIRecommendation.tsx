"use client";

import React, { useState } from "react";
// ❌ DO NOT import 'getGeminiDescription'
import { generateRecommendationPrompt } from "@/utils/recommend"; // This is correct
import AIRecommendationSection from "./AIRecommendationSection";

export interface AIResult {
  destination: string;
  hotelType: string;
  activity: string;
  estimatedCost: string;
  description: string;
}

export default function AIRecommendation() {
  const [formData, setFormData] = useState({
    location: "",
    budget: "",
    interest: "",
    days: "",
  });

  const [results, setResults] = useState<AIResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); // Add error state

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(""); // Clear previous errors
    setResults([]);

    try {
      const prompt = generateRecommendationPrompt(formData);

      // ✅ FIX: Call the API route, not the lib function
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to get recommendations.");
      }

      // The API returns { text }, which is a JSON string
      const text = data.text;

      // Try parsing the JSON string from the AI
      try {
        setResults(JSON.parse(text));
      } catch {
        // Fallback for messy AI JSON output
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          setResults(JSON.parse(jsonMatch[0]));
        } else {
          throw new Error("AI returned invalid data format.");
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto p-6 mt-16 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700">
      <h2 className="text-3xl font-bold text-center mb-6 text-gray-800 dark:text-gray-100 flex justify-center items-center gap-2">
        🧠 AI Travel Recommendation
      </h2>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* ... (all your input fields are correct) ... */}
        <input
          type="text"
          name="location"
          placeholder="Your Location"
          value={formData.location}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 dark:border-gray-700 bg-transparent rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          required
        />
        <input
          type="text"
          name="budget"
          placeholder="Budget (₹)"
          value={formData.budget}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 dark:border-gray-700 bg-transparent rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          required
        />
        <select
          name="interest"
          value={formData.interest}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 dark:border-gray-700 bg-transparent rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          required
        >
          <option value="">Interest Type</option>
          <option value="Adventure">Adventure</option>
          <option value="Beach">Beach</option>
          <option value="Cultural">Cultural</option>
          <option value="Nature">Nature</option>
        </select>
        <input
          type="number"
          name="days"
          placeholder="Trip Days"
          value={formData.days}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 dark:border-gray-700 bg-transparent rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Generating..." : "Get Recommendations"}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <p className="text-red-500 dark:text-red-400 text-sm mt-4 text-center">
          {error}
        </p>
      )}

      {/* This is the section for the REAL AI results.
        It will appear here once the API call is successful.
      */}
      {results.length > 0 && (
        <AIRecommendationSection
          title="Your Top Travel Matches"
          items={results}
        />
      )}
    </section>
  );
}