// lib/utils.ts
export const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch data");
  return res.json();
};

export const generateRandomId = () => Math.random().toString(36).substring(2, 9);

export const truncateText = (text: string, length: number) =>
  text.length > length ? text.substring(0, length) + "..." : text;
