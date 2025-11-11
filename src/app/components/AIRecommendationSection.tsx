"use client";

import React from "react";
import type { AIResult } from "./AIRecommendation";

interface Props {
  title: string;
  items: AIResult[];
}

export default function AIRecommendationSection({ title, items }: Props) {
  return (
    <section className="mt-10">
      <h3 className="text-2xl font-semibold text-center mb-6 text-gray-800 dark:text-gray-100">
        {title}
      </h3>

      <div className="grid sm:grid-cols-2 gap-6">
        {items.map((item, index) => (
          <div
            key={index}
            className="p-5 bg-gray-100 dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all"
          >
            <h3 className="text-xl font-semibold text-blue-600 dark:text-blue-400 mb-1">
              {item.destination}
            </h3>

            <p className="text-gray-700 dark:text-gray-300">
              🏨 <span className="font-medium">{item.hotelType}</span>
            </p>

            <p className="text-gray-700 dark:text-gray-300">🎯 {item.activity}</p>

            <p className="text-gray-700 dark:text-gray-300">
              💰 {item.estimatedCost}
            </p>

            <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
