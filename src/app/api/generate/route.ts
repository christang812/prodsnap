import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { imageUrl, sceneTemplate } = await request.json();

    if (!imageUrl || !sceneTemplate) {
      return NextResponse.json(
        { error: "Missing required fields: imageUrl, sceneTemplate" },
        { status: 400 },
      );
    }

    // Get scene prompt suffix from our templates
    const { SCENE_TEMPLATES, PRICING_PLANS } = await import("@/lib/types");
    const template = SCENE_TEMPLATES.find((t) => t.id === sceneTemplate);

    if (!template) {
      return NextResponse.json(
        { error: `Invalid scene template: ${sceneTemplate}` },
        { status: 400 },
      );
    }

    // 2. Check user's plan and credit limit
    const { data: profile } = await supabase
      .from("profiles")
      .select("plan_tier, images_generated, monthly_limit")
      .eq("id", user.id)
      .single();

    const planTier = profile?.plan_tier || "free";
    const monthlyLimit = profile?.monthly_limit ?? 3;
    const imagesUsed = profile?.images_generated ?? 0;

    if (imagesUsed >= monthlyLimit) {
      // Find the plan to get the proper name for error message
      const currentPlan = PRICING_PLANS.find(
        (p) => p.name.toLowerCase().replace(/\s+/g, "_") === planTier,
      );
      const planName = currentPlan?.name || planTier;

      return NextResponse.json(
        {
          error: `Monthly limit reached (${imagesUsed}/${monthlyLimit}). Upgrade your ${planName} plan for more generations.`,
          code: "LIMIT_EXCEEDED",
          imagesUsed,
          monthlyLimit,
        },
        { status: 403 },
      );
    }

    const prompt = `A professional product photograph of the item shown in the uploaded image, placed ${template.prompt_suffix}. The product should be realistically integrated into the scene, with proper lighting, shadows, and perspective. High resolution, 8K, photorealistic, commercial product photography.`;

    // Call Replicate FLUX.1-pro
    const replicateToken = process.env.REPLICATE_API_TOKEN;
    if (!replicateToken) {
      return NextResponse.json(
        { error: "AI generation not configured" },
        { status: 500 },
      );
    }

    const replicateResponse = await fetch(
      "https://api.replicate.com/v1/models/black-forest-labs/flux-1.1-pro-ultra/predictions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${replicateToken}`,
          "Content-Type": "application/json",
          Prefer: "wait",
        },
        body: JSON.stringify({
          input: {
            image: imageUrl,
            prompt,
            aspect_ratio: "4:3",
            output_format: "webp",
            safety_tolerance: 1,
          },
        }),
      },
    );

    if (!replicateResponse.ok) {
      const error = await replicateResponse.text();
      console.error("Replicate API error:", error);
      return NextResponse.json(
        { error: "AI generation service error" },
        { status: 500 },
      );
    }

    const result = await replicateResponse.json();
    const generatedUrl = result.output?.[0] || result.output;

    // 3. Save generation record (trigger increments images_generated)
    const { error: insertError } = await supabase.from("generations").insert({
      user_id: user.id,
      original_image_url: imageUrl,
      scene_template: sceneTemplate,
      result_image_url: generatedUrl,
      status: "completed",
      prompt,
    });
    if (insertError) {
      console.error("Insert generation error:", insertError);
    }

    return NextResponse.json({
      imageUrl: generatedUrl,
      prompt,
      imagesUsed: imagesUsed + 1,
      monthlyLimit,
      generationId: insertError ? null : true,
    });
  } catch (error) {
    console.error("Generate API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
