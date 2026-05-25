import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

const LEMONSQUEEZY_WEBHOOK_SECRET = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-signature") || "";

    // Verify webhook signature (required in production)
    if (LEMONSQUEEZY_WEBHOOK_SECRET && LEMONSQUEEZY_WEBHOOK_SECRET !== "your-webhook-secret") {
      const crypto = await import("crypto");
      const expectedSig = crypto
        .createHmac("sha256", LEMONSQUEEZY_WEBHOOK_SECRET)
        .update(body)
        .digest("hex");
      if (signature !== expectedSig) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    const payload = JSON.parse(body);
    const eventName = payload.meta?.event_name;
    const supabase = await createServiceClient();

    // Helper: get user_id from custom_data or fallback to email lookup
    const resolveUserId = async (
      customData: Record<string, string> | undefined,
      customerEmail: string | undefined,
    ): Promise<string | null> => {
      if (customData?.user_id) return customData.user_id;
      if (customerEmail) {
        const { data } = await supabase.auth.admin.listUsers();
        const user = data?.users?.find((u) => u.email === customerEmail);
        return user?.id || null;
      }
      return null;
    };

    switch (eventName) {
      case "order_created": {
        const orderData = payload.data;
        const attrs = orderData?.attributes || {};
        const customerEmail = attrs.user_email || attrs.customer_email;
        const customData = attrs.custom_data || {};
        const variantId = attrs.first_order_item?.variant_id || attrs.variant_id;
        const orderId = attrs.identifier || attrs.order_id;
        const customerId = attrs.customer_id;

        // Determine plan from variant
        const { PRICING_PLANS } = await import("@/lib/types");
        const planMap: Record<string, string> = {};
        PRICING_PLANS.forEach((p) => {
          planMap[p.variantId] = p.name.toLowerCase().replace(/\s+/g, "_");
        });
        const planTier =
          planMap[variantId] ||
          (variantId === "starter" ? "starter" : variantId === "pro" ? "pro" : "payg");

        const limitMap: Record<string, number> = {
          starter: 50,
          pro: 200,
          payg: 10,
        };
        const monthlyLimit = limitMap[planTier] || 10;

        const userId = await resolveUserId(customData, customerEmail);
        if (userId) {
          const { error } = await supabase.from("profiles").upsert(
            {
              id: userId,
              plan_tier: planTier,
              monthly_limit: monthlyLimit,
              lemon_squeezy_customer_id: String(customerId || ""),
              lemon_squeezy_order_id: String(orderId || ""),
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" },
          );
          if (error) {
            console.error("Webhook profile upsert error:", error);
          }
        }

        console.log(`Order created: ${orderId} for ${customerEmail || userId} (${planTier})`);
        break;
      }

      case "subscription_updated":
      case "subscription_cancelled": {
        const subData = payload.data;
        const subAttrs = subData?.attributes || {};
        const status = subAttrs.status;
        const customerEmail = subAttrs.user_email || subAttrs.customer_email;
        const customData = subAttrs.custom_data || {};
        const variantId = subAttrs.variant_id;
        const productId = subAttrs.product_id;

        // Renewed → reset monthly quota
        if (status === "active") {
          const userId = await resolveUserId(customData, customerEmail);
          if (userId) {
            const { PRICING_PLANS } = await import("@/lib/types");
            const planMap: Record<string, string> = {};
            PRICING_PLANS.forEach((p) => {
              planMap[p.variantId] = p.name.toLowerCase().replace(/\s+/g, "_");
            });
            const planTier =
              planMap[variantId] ||
              (variantId === "starter" ? "starter" : "pro");
            const limitMap: Record<string, number> = {
              starter: 50,
              pro: 200,
            };
            const monthlyLimit = limitMap[planTier] || 50;

            const { error } = await supabase.from("profiles").upsert(
              {
                id: userId,
                plan_tier: planTier,
                monthly_limit: monthlyLimit,
                images_generated: 0, // Reset on renewal
                updated_at: new Date().toISOString(),
              },
              { onConflict: "id" },
            );
            if (error) {
              console.error("Webhook subscription renew error:", error);
            }
          }
          break;
        }

        if (status === "cancelled" || status === "expired") {
          const userId = await resolveUserId(customData, customerEmail);
          if (userId) {
            const { error } = await supabase.from("profiles").upsert(
              {
                id: userId,
                plan_tier: "free",
                monthly_limit: 3,
                updated_at: new Date().toISOString(),
              },
              { onConflict: "id" },
            );
            if (error) {
              console.error("Webhook subscription cancel error:", error);
            }
          }
        }
        break;
      }

      default:
        console.log(`Unhandled event: ${eventName}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
