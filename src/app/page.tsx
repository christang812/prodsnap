"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, ArrowRight, Sparkles, ImageIcon, Zap, Shield, Upload, Wand2, Download } from "lucide-react";
import { PRICING_PLANS } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function HomePage() {
  const [user, setUser] = useState<any>(null);
  const [signingIn, setSigningIn] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("signin") === "true") {
      handleSignIn();
    }
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  const handleSignIn = async () => {
    setSigningIn(true);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  const handleCheckout = async (variantId: string) => {
    if (!user) {
      await handleSignIn();
      return;
    }
    // Redirect to Lemon Squeezy checkout
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId }),
    });
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    }
  };

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pt-24 pb-20 sm:pt-32 sm:pb-28">
        <div className="absolute inset-0 bg-gradient-to-b from-violet-50/50 via-transparent to-transparent dark:from-violet-950/20" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-6 px-4 py-1.5 text-sm">
              ✨ AI-Powered Product Photography
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Turn Your Product Photos Into{" "}
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Professional Scenes
              </span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground max-w-xl mx-auto">
              Upload your product image, choose a scene template, and let AI
              generate stunning lifestyle photos in seconds. No photography skills
              needed.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4 flex-col sm:flex-row">
              <Button
                size="lg"
                className="gap-2 text-base px-8"
                onClick={() =>
                  user ? router.push("/dashboard") : handleSignIn()
                }
              >
                {user ? "Go to Dashboard" : "Get Started Free"}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-base px-8"
                onClick={() => {
                  const el = document.getElementById("pricing");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                View Pricing
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              No credit card required • {signingIn ? "Redirecting..." : "Generate your first image free"}
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              Three simple steps to professional product photos
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Upload,
                title: "Upload",
                desc: "Upload your product photo (any background works, white is best)",
              },
              {
                icon: Wand2,
                title: "Choose & Generate",
                desc: "Pick a scene template and let AI transform your product",
              },
              {
                icon: Download,
                title: "Download",
                desc: "Download your professional lifestyle photo, ready for your store",
              },
            ].map((step, i) => (
              <Card key={i} className="border-0 bg-background shadow-sm">
                <CardContent className="pt-8 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-900/30">
                    <step.icon className="h-6 w-6 text-violet-600" />
                  </div>
                  <div className="mb-2 text-sm font-semibold text-violet-600">
                    Step {i + 1}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything You Need
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              Powerful features to make your products stand out
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Sparkles,
                title: "AI Scene Generation",
                desc: "FLUX.1-pro powered scene generation creates photorealistic backgrounds that match your product.",
              },
              {
                icon: ImageIcon,
                title: "6 Scene Templates",
                desc: "From minimalist white to cozy bedroom, choose the perfect setting for your product.",
              },
              {
                icon: Zap,
                title: "Instant Results",
                desc: "Get your generated images in seconds, not hours. Batch process multiple products.",
              },
              {
                icon: Shield,
                title: "Commercial Use",
                desc: "All generated images are royalty-free for commercial use on any marketplace.",
              },
              {
                icon: Download,
                title: "HD Downloads",
                desc: "Download high-resolution images optimized for Shopify, Etsy, and Amazon.",
              },
              {
                icon: Wand2,
                title: "No Design Skills",
                desc: "No Photoshop or photography skills needed. Just upload and generate.",
              },
            ].map((feature, i) => (
              <Card key={i} className="border bg-background shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/30">
                    <feature.icon className="h-5 w-5 text-violet-600" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription className="text-sm">
                    {feature.desc}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SCENE TEMPLATES PREVIEW */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Scene Templates
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              Choose from professionally designed scene templates
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: "Minimal White",
                desc: "Clean studio lighting",
                color: "from-gray-100 to-gray-200",
              },
              {
                name: "Coffee Shop",
                desc: "Warm café setting",
                color: "from-amber-100 to-amber-200",
              },
              {
                name: "Nature Outdoor",
                desc: "Sunlit greenery",
                color: "from-green-100 to-emerald-200",
              },
              {
                name: "Modern Office",
                desc: "Sleek desk setup",
                color: "from-blue-100 to-indigo-200",
              },
              {
                name: "Marble Luxury",
                desc: "Premium marble",
                color: "from-slate-100 to-slate-200",
              },
              {
                name: "Cozy Bedroom",
                desc: "Soft textiles",
                color: "from-rose-100 to-pink-200",
              },
            ].map((tpl, i) => (
              <Card
                key={i}
                className="border-0 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className={`h-40 bg-gradient-to-br ${tpl.color} flex items-center justify-center`}
                >
                  <ImageIcon className="h-10 w-10 text-muted-foreground/40" />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-sm">{tpl.name}</h3>
                  <p className="text-xs text-muted-foreground">{tpl.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Simple, Transparent Pricing
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              Choose the plan that fits your business. Upgrade or cancel anytime.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {PRICING_PLANS.map((plan) => (
              <Card
                key={plan.name}
                className={`relative flex flex-col ${
                  plan.highlighted
                    ? "border-violet-500 shadow-lg shadow-violet-200/50 dark:shadow-violet-900/20 scale-[1.02]"
                    : "shadow-sm"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-1">
                      Most Popular
                    </Badge>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="mt-2">
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-muted-foreground ml-1">
                      /{plan.period}
                    </span>
                  </div>
                  <CardDescription className="text-sm font-medium text-violet-600 dark:text-violet-400">
                    {plan.credits}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <ul className="space-y-3">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    className={`w-full ${
                      plan.highlighted ? "" : "variant-outline"
                    }`}
                    variant={plan.highlighted ? "default" : "outline"}
                    onClick={() => handleCheckout(plan.variantId)}
                  >
                    {plan.cta}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to Transform Your Product Photos?
          </h2>
          <p className="mt-4 text-lg text-violet-100 max-w-lg mx-auto">
            Join thousands of sellers creating professional product images with
            AI. Start generating in seconds.
          </p>
          <div className="mt-8">
            <Button
              size="lg"
              variant="secondary"
              className="gap-2 text-base px-8"
              onClick={() =>
                user ? router.push("/dashboard") : handleSignIn()
              }
            >
              {user ? "Go to Dashboard" : "Get Started Free"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
