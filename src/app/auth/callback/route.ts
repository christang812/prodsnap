import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Create profile if it doesn't exist (use service_role to bypass RLS)
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const serviceClient = await createServiceClient();
        const { data: existingProfile } = await serviceClient
          .from("profiles")
          .select("id")
          .eq("id", user.id)
          .single();

        if (!existingProfile) {
          await serviceClient.from("profiles").insert({
            id: user.id,
            email: user.email,
            plan_tier: "free",
            images_generated: 0,
            monthly_limit: 3,
          });
        }
      }

      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocalEnv = process.env.NODE_ENV === "development";
      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // Return to home page with error
  return NextResponse.redirect(`${origin}?error=auth_failed`);
}
