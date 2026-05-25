import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PRICING_PLANS } from "@/lib/types";
import { SITE_URL } from "@/lib/config";

export async function POST(request: NextRequest) {
  try {
    const { variantId } = await request.json();

    if (!variantId) {
      return NextResponse.json(
        { error: "Missing variantId" },
        { status: 400 },
      );
    }

    const plan = PRICING_PLANS.find((p) => p.variantId === variantId);
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const apiKey = process.env.LEMONSQUEEZY_API_KEY;
    const storeId = process.env.LEMONSQUEEZY_STORE_ID;

    if (!apiKey || !storeId) {
      // Demo mode — just return success
      return NextResponse.json({
        url: `/#pricing`,
        demo: true,
        message:
          "Set LEMONSQUEEZY_API_KEY and LEMONSQUEEZY_STORE_ID in env for real checkout",
      });
    }

    // Create a Lemon Squeezy checkout
    const response = await fetch(
      "https://api.lemonsqueezy.com/v1/checkouts",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          data: {
            type: "checkouts",
            attributes: {
              checkout_data: {
                email: user.email,
                custom: {
                  user_id: user.id,
                },
              },
              product_options: {
                redirect_url: `${SITE_URL}/dashboard`,
              },
            },
            relationships: {
              store: {
                data: {
                  type: "stores",
                  id: storeId,
                },
              },
              variant: {
                data: {
                  type: "variants",
                  id: variantId,
                },
              },
            },
          },
        }),
      },
    );

    if (!response.ok) {
      const error = await response.text();
      console.error("Lemon Squeezy checkout error:", error);
      return NextResponse.json(
        { error: "Checkout creation failed" },
        { status: 500 },
      );
    }

    const result = await response.json();
    const checkoutUrl = result.data?.attributes?.url;

    return NextResponse.json({ url: checkoutUrl });
  } catch (error) {
    console.error("Checkout API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
