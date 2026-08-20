export const CATEGORIES = [
  { id: "gaming", label: "Gaming & Fun", emoji: "🎮" },
  { id: "food", label: "Food & Snacks", emoji: "🍕" },
  { id: "creativity", label: "Creativity", emoji: "🎨" },
  { id: "sports", label: "Sports & Activities", emoji: "⚽" },
  { id: "family", label: "Family Time", emoji: "👨‍👩‍👧" },
  { id: "learning", label: "Learning & Books", emoji: "📚" },
  { id: "privileges", label: "Home Privileges", emoji: "🏠" },
  { id: "physical", label: "Small Items", emoji: "🧸" },
  { id: "experiences", label: "Experiences", emoji: "🌟" },
  { id: "achievements", label: "Achievements", emoji: "🏆" },
  { id: "mystery", label: "Mystery", emoji: "🎁" },
  { id: "custom", label: "Custom", emoji: "✨" },
];

export const CAT_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));