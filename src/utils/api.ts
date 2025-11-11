export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const fetchData = async (endpoint: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/${endpoint}`);
    if (!res.ok) throw new Error("API Error");
    return await res.json();
  } catch (error) {
    console.error("Error fetching data:", error);
    return [];
  }
};
