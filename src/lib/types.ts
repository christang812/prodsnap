export type PlanTier = "free" | "starter" | "pro" | "payg";

export interface UserProfile {
  id: string;
  email: string;
  plan_tier: PlanTier;
  images_generated: number;
  monthly_limit: number;
  lemon_squeezy_customer_id?: string;
  lemon_squeezy_order_id?: string;
  created_at: string;
}

export interface GenerationRecord {
  id: string;
  user_id: string;
  original_image_url: string;
  scene_template: string;
  result_image_url: string | null;
  status: "pending" | "processing" | "completed" | "failed";
  prompt: string;
  created_at: string;
}

export interface SceneTemplate {
  id: string;
  name: string;
  description: string;
  preview_url: string;
  prompt_suffix: string;
}

export interface PricingPlan {
  name: string;
  price: number;
  credits: string;
  period: string;
  variantId: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    name: "Pay As You Go",
    price: 9,
    credits: "10 images",
    period: "one-time",
    variantId: "pay-as-you-go",
    features: [
      "10 AI-generated images",
      "All scene templates",
      "Commercial use",
      "No watermark",
      "No subscription needed",
    ],
    cta: "Buy Credits",
  },
  {
    name: "Starter",
    price: 19,
    credits: "50 images/month",
    period: "per month",
    variantId: "starter",
    features: [
      "50 AI-generated images/month",
      "All scene templates",
      "Commercial use",
      "No watermark",
      "Priority support",
      "Cancel anytime",
    ],
    highlighted: true,
    cta: "Start Free Trial",
  },
  {
    name: "Pro",
    price: 49,
    credits: "200 images/month",
    period: "per month",
    variantId: "pro",
    features: [
      "200 AI-generated images/month",
      "All scene templates",
      "Commercial use",
      "No watermark",
      "Priority support",
      "Bulk generation",
      "API access (coming soon)",
    ],
    cta: "Go Pro",
  },
];

export const SCENE_TEMPLATES: SceneTemplate[] = [
  {
    id: "minimal-white",
    name: "Minimal White",
    description: "Clean, bright studio lighting on white background",
    preview_url: "/templates/minimal-white.jpg",
    prompt_suffix:
      "on a clean white studio background with soft natural lighting, minimal style, professional product photography, high detail",
  },
  {
    id: "coffee-shop",
    name: "Coffee Shop",
    description: "Warm café setting with wooden tables and ambient lighting",
    preview_url: "/templates/coffee-shop.jpg",
    prompt_suffix:
      "on a rustic wooden table in a cozy coffee shop, warm ambient lighting, latte art visible in background, lifestyle product photography, depth of field",
  },
  {
    id: "nature-outdoor",
    name: "Nature Outdoor",
    description: "Sunlit outdoor scene with greenery and natural shadows",
    preview_url: "/templates/nature-outdoor.jpg",
    prompt_suffix:
      "in a sunlit outdoor garden setting surrounded by green foliage, natural golden hour lighting, soft shadows, lifestyle photography, vibrant colors",
  },
  {
    id: "modern-office",
    name: "Modern Office",
    description: "Sleek desk setup with modern tech aesthetic",
    preview_url: "/templates/modern-office.jpg",
    prompt_suffix:
      "on a modern minimalist desk in a bright office, laptop and stationery nearby, clean lines, professional product photography, natural window lighting",
  },
  {
    id: "marble-luxury",
    name: "Marble Luxury",
    description: "Premium marble surface with elegant styling",
    preview_url: "/templates/marble-luxury.jpg",
    prompt_suffix:
      "on a polished marble countertop, elegant luxury setting, soft diffused lighting, premium product photography, shallow depth of field, sophisticated",
  },
  {
    id: "bedroom-cozy",
    name: "Cozy Bedroom",
    description: "Warm bedroom setting with soft textiles",
    preview_url: "/templates/cozy-bedroom.jpg",
    prompt_suffix:
      "on a soft linen bedspread in a cozy bedroom, warm fairy lights in background, morning sunlight streaming through window, hygge aesthetic, lifestyle product photography",
  },
];
