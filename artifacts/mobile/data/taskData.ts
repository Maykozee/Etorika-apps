export type TaskType = "follow" | "like" | "repost";
export type Platform = "tiktok" | "instagram";

export interface Task {
  id: string;
  type: TaskType;
  platform: Platform;
  username: string;
  displayName: string;
  reward: number;
  url: string;
  followers?: string;
  thumbnailColor?: string;
}

export const TASKS: Task[] = [
  {
    id: "f1",
    type: "follow",
    platform: "tiktok",
    username: "@amira.style",
    displayName: "Amira Style",
    reward: 8,
    url: "https://www.tiktok.com/@amira.style",
    followers: "142K",
    thumbnailColor: "#8B5CF6",
  },
  {
    id: "f2",
    type: "follow",
    platform: "tiktok",
    username: "@kaleab_beats",
    displayName: "Kaleab Beats",
    reward: 8,
    url: "https://www.tiktok.com/@kaleab_beats",
    followers: "89K",
    thumbnailColor: "#3B82F6",
  },
  {
    id: "f3",
    type: "follow",
    platform: "instagram",
    username: "@selam.fashion",
    displayName: "Selam Fashion",
    reward: 8,
    url: "https://www.instagram.com/selam.fashion",
    followers: "215K",
    thumbnailColor: "#EC4899",
  },
  {
    id: "l1",
    type: "like",
    platform: "tiktok",
    username: "@dance.eth",
    displayName: "Dance Ethiopia",
    reward: 2,
    url: "https://www.tiktok.com/@dance.eth/video/7392018347623874821",
    thumbnailColor: "#F59E0B",
  },
  {
    id: "l2",
    type: "like",
    platform: "tiktok",
    username: "@habesha_comedy",
    displayName: "Habesha Comedy",
    reward: 2,
    url: "https://www.tiktok.com/@habesha_comedy/video/7400129283749820102",
    thumbnailColor: "#10B981",
  },
  {
    id: "l3",
    type: "like",
    platform: "instagram",
    username: "@addis_lifestyle",
    displayName: "Addis Lifestyle",
    reward: 2,
    url: "https://www.instagram.com/p/C7xkJKqP9NB",
    thumbnailColor: "#6366F1",
  },
  {
    id: "r1",
    type: "repost",
    platform: "tiktok",
    username: "@ethiopian.food",
    displayName: "Ethiopian Food",
    reward: 3,
    url: "https://www.tiktok.com/@ethiopian.food/video/7411029374920912133",
    thumbnailColor: "#EF4444",
  },
  {
    id: "r2",
    type: "repost",
    platform: "tiktok",
    username: "@naol.music",
    displayName: "Naol Music",
    reward: 3,
    url: "https://www.tiktok.com/@naol.music/video/7399283749201938133",
    thumbnailColor: "#C9A84C",
  },
  {
    id: "r3",
    type: "repost",
    platform: "instagram",
    username: "@africa_trends",
    displayName: "Africa Trends",
    reward: 3,
    url: "https://www.instagram.com/reel/C8mXkJKP8NZ",
    thumbnailColor: "#14B8A6",
  },
];

export const DAILY_REWARDS: number[] = [10, 15, 20, 25, 30];

export const COIN_PACKAGES = [
  { id: "cp1", coins: 100, price: "50 ETB", bonus: "" },
  { id: "cp2", coins: 250, price: "110 ETB", bonus: "+10% Bonus" },
  { id: "cp3", coins: 500, price: "200 ETB", bonus: "+20% Bonus" },
  { id: "cp4", coins: 1000, price: "380 ETB", bonus: "+30% Bonus" },
];

export const ORDER_PACKAGES = [
  { count: 10, cost: 50 },
  { count: 25, cost: 120 },
  { count: 50, cost: 220 },
  { count: 100, cost: 400 },
];

export interface VipTier {
  id: string;
  name: string;
  price: number;
  priceUSD: string;
  priceBIRR: string;
  color: string;
  gradientColors: [string, string];
  glow: string;
}

export const VIP_TIERS: VipTier[] = [
  {
    id: "free",
    name: "FREE",
    price: 0,
    priceUSD: "Free",
    priceBIRR: "Free",
    color: "#888888",
    gradientColors: ["#444444", "#888888"],
    glow: "rgba(136,136,136,0.2)",
  },
  {
    id: "plus",
    name: "PLUS",
    price: 1.99,
    priceUSD: "$1.99",
    priceBIRR: "299 BIRR",
    color: "#4A90E2",
    gradientColors: ["#4A90E2", "#C9A84C"],
    glow: "rgba(74,144,226,0.35)",
  },
  {
    id: "pro",
    name: "PRO",
    price: 2.99,
    priceUSD: "$2.99",
    priceBIRR: "499 BIRR",
    color: "#C9A84C",
    gradientColors: ["#C9A84C", "#F5C518"],
    glow: "rgba(201,168,76,0.45)",
  },
  {
    id: "premium",
    name: "PREMIUM",
    price: 3.99,
    priceUSD: "$3.99",
    priceBIRR: "699 BIRR",
    color: "#FFD700",
    gradientColors: ["#F5C518", "#FFD700"],
    glow: "rgba(255,215,0,0.55)",
  },
];

export const PAYMENT_METHODS = [
  {
    id: "telebirr",
    name: "Telebirr",
    accountNumber: "+251 91 234 5678",
    accountHolder: "ETORIKA PAYMENTS",
    icon: "smartphone",
    color: "#FF6B35",
    type: "birr" as const,
  },
  {
    id: "cbe",
    name: "CBE",
    accountNumber: "1000 123 456 789",
    accountHolder: "ETORIKA PAYMENTS",
    icon: "credit-card",
    color: "#1B4F8A",
    type: "birr" as const,
  },
  {
    id: "abyssinia",
    name: "Abyssinia",
    accountNumber: "0015 123 456 789",
    accountHolder: "ETORIKA PAYMENTS",
    icon: "credit-card",
    color: "#005A9C",
    type: "birr" as const,
  },
  {
    id: "usdt",
    name: "USDT TRC20",
    accountNumber: "TQHBzqe2GNSp8eD3zzUbYJVPT7GAmkZzRv",
    accountHolder: "ETORIKA",
    icon: "zap",
    color: "#26A17B",
    type: "usdt" as const,
  },
];

export const TRENDING_HASHTAGS: Record<string, Record<string, string[]>> = {
  all: {
    all: [
      "#viral2025", "#trending", "#fyp", "#foryou", "#explore",
      "#growth", "#social", "#content", "#creator", "#follow",
    ],
    music: ["#music", "#newmusic", "#hiphop", "#afrobeats", "#ethiomusic"],
    fashion: ["#fashion", "#style", "#ootd", "#habesha", "#habeshaclothes"],
    comedy: ["#comedy", "#funny", "#habeshacomedy", "#sketch", "#viral"],
    fitness: ["#fitness", "#workout", "#gym", "#health", "#bodybuilding"],
    gaming: ["#gaming", "#gamer", "#pubg", "#freefire", "#mobilegaming"],
  },
  ethiopia: {
    all: ["#Ethiopia", "#AddisAbaba", "#Habesha", "#EthiopianContent", "#Amhara", "#Tigray", "#Oromo"],
    music: ["#EthiopianMusic", "#Tizita", "#Eskista", "#HabeshaMusic"],
    fashion: ["#HabeshaClothes", "#EthiopianFashion", "#Kemis", "#Kaba"],
    comedy: ["#HabeshaComedy", "#EthiopianComedy", "#AbeComedy"],
    fitness: ["#EthiopianRunner", "#AddisGym", "#MarathonEthiopia"],
    gaming: ["#EthiopianGamer", "#AddisGaming", "#HabeshaGamer"],
  },
  usa: {
    all: ["#USA", "#American", "#NewYork", "#LosAngeles", "#fyp"],
    music: ["#USMusic", "#Billboard", "#Rap", "#RnB", "#Pop"],
    fashion: ["#AmericanStyle", "#NYC", "#LA", "#Streetwear"],
    comedy: ["#American", "#StandUp", "#Skit"],
    fitness: ["#USFitness", "#CrossFit", "#AmericanGym"],
    gaming: ["#Twitch", "#Streamer", "#USGamer"],
  },
  uae: {
    all: ["#UAE", "#Dubai", "#AbuDhabi", "#DubaiLife"],
    music: ["#DubaiMusic", "#Arabic"],
    fashion: ["#DubaiFashion", "#LuxuryFashion"],
    comedy: ["#DubaiComedy"],
    fitness: ["#DubaiFitness"],
    gaming: ["#DubaiGaming"],
  },
  uk: {
    all: ["#UK", "#London", "#British", "#England"],
    music: ["#UKMusic", "#Grime", "#Drill"],
    fashion: ["#LondonFashion", "#UKStyle"],
    comedy: ["#BritishComedy"],
    fitness: ["#UKFitness"],
    gaming: ["#UKGaming"],
  },
  global: {
    all: ["#Global", "#Worldwide", "#International"],
    music: ["#WorldMusic", "#GlobalBeats"],
    fashion: ["#GlobalFashion"],
    comedy: ["#InternationalComedy"],
    fitness: ["#WorldFitness"],
    gaming: ["#GlobalGaming"],
  },
};
