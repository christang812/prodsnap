"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Upload,
  ImageIcon,
  Wand2,
  Download,
  Sparkles,
  Loader2,
  Clock,
  CheckCircle2,
  XCircle,
  CreditCard,
  LogOut,
  Camera,
} from "lucide-react";
import type { UserProfile, GenerationRecord, SceneTemplate } from "@/lib/types";
import { SCENE_TEMPLATES } from "@/lib/types";
import { toast } from "sonner";

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [generations, setGenerations] = useState<GenerationRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedScene, setSelectedScene] = useState<string>("minimal-white");
  const [activeTab, setActiveTab] = useState("generate");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/");
        return;
      }
      setUser(user);
      await loadProfile(user.id);
      await loadGenerations(user.id);
      await loadTotalCount(user.id);
      setLoading(false);
    };
    init();
  }, []);

  const loadProfile = async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (data) setProfile(data);
  };

  const loadGenerations = async (userId: string) => {
    const { data } = await supabase
      .from("generations")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (data) setGenerations(data);
  };

  const loadTotalCount = async (userId: string) => {
    const { count } = await supabase
      .from("generations")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);
    if (count !== null) setTotalCount(count);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleGenerate = async () => {
    if (!selectedFile || !user || generating) return;

    setGenerating(true);
    try {
      // Upload original image to Supabase Storage
      const fileExt = selectedFile.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("product-images")
        .getPublicUrl(fileName);

      // Call generation API
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: publicUrl,
          sceneTemplate: selectedScene,
        }),
      });

      if (!res.ok) throw new Error("Generation failed");

      const result = await res.json();

      // Reload generations & profile (trigger already incremented counter)
      await loadGenerations(user.id);
      await loadProfile(user.id);

      // Reset form
      setSelectedFile(null);
      setPreviewUrl(null);
      setActiveTab("history");
      toast.success("Image generated successfully!");
    } catch (err) {
      console.error("Generation error:", err);
      toast.error("Generation failed. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const handleUpgrade = () => {
    router.push("/#pricing");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  const usagePercent = profile
    ? Math.min(
        Math.round((profile.images_generated / (profile.monthly_limit || 1)) * 100),
        100,
      )
    : 0;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/20">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Dashboard
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Generate and manage your product photos
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs bg-violet-100 text-violet-700">
                {user?.email?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Images Used</p>
                  <p className="text-2xl font-bold mt-1">
                    {profile?.images_generated || 0}
                    <span className="text-sm font-normal text-muted-foreground">
                      /{profile?.monthly_limit || 10}
                    </span>
                  </p>
                </div>
                <Camera className="h-8 w-8 text-violet-600/40" />
              </div>
              <div className="mt-3 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-violet-600 transition-all"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Plan</p>
                  <p className="text-xl font-bold mt-1 capitalize">
                    {profile?.plan_tier || "Free"}
                  </p>
                </div>
                <CreditCard className="h-8 w-8 text-violet-600/40" />
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 w-full"
                onClick={handleUpgrade}
              >
                Upgrade Plan
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Generations</p>
                  <p className="text-2xl font-bold mt-1">{totalCount}</p>
                </div>
                <Sparkles className="h-8 w-8 text-violet-600/40" />
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                Lifetime count
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="generate" className="gap-2">
              <Wand2 className="h-4 w-4" />
              Generate
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <Clock className="h-4 w-4" />
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="generate" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Upload Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Upload Product Photo</CardTitle>
                  <CardDescription>
                    Upload a clear product photo (PNG, JPG — white background preferred)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors ${
                      previewUrl
                        ? "border-violet-300 bg-violet-50/30 dark:bg-violet-950/20"
                        : "border-muted-foreground/25 hover:border-violet-300"
                    }`}
                  >
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="max-h-64 object-contain rounded-md"
                      />
                    ) : (
                      <div className="text-center">
                        <Upload className="mx-auto h-10 w-10 text-muted-foreground/50" />
                        <p className="mt-3 text-sm font-medium">
                          Drop your image here
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          or click to browse
                        </p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileSelect}
                      className="absolute inset-0 cursor-pointer opacity-0"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Scene Selection + Generate */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Choose Scene</CardTitle>
                    <CardDescription>
                      Select a scene template for your product
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {SCENE_TEMPLATES.map((scene) => (
                        <button
                          key={scene.id}
                          onClick={() => setSelectedScene(scene.id)}
                          className={`rounded-lg border-2 p-3 text-left transition-all ${
                            selectedScene === scene.id
                              ? "border-violet-500 bg-violet-50 dark:bg-violet-950/30"
                              : "border-transparent bg-muted/50 hover:border-muted-foreground/30"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <ImageIcon className="h-4 w-4 text-violet-600" />
                            <span className="text-sm font-semibold">
                              {scene.name}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {scene.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Button
                  className="w-full gap-2 h-12 text-base"
                  disabled={!selectedFile || generating}
                  onClick={handleGenerate}
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-5 w-5" />
                      Generate Image
                    </>
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history">
            {generations.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <ImageIcon className="h-12 w-12 text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground font-medium">
                    No generations yet
                  </p>
                  <p className="text-sm text-muted-foreground/70 mt-1">
                    Generate your first product photo to see it here
                  </p>
                  <Button
                    variant="outline"
                    className="mt-4 gap-2"
                    onClick={() => setActiveTab("generate")}
                  >
                    <Wand2 className="h-4 w-4" />
                    Start Generating
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {generations.map((gen) => (
                  <Card key={gen.id} className="overflow-hidden">
                    <div className="aspect-[4/3] bg-muted relative">
                      {gen.result_image_url ? (
                        <img
                          src={gen.result_image_url}
                          alt="Generated"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
                        </div>
                      )}
                      <Badge
                        className={`absolute top-2 right-2 ${
                          gen.status === "completed"
                            ? "bg-green-500"
                            : gen.status === "failed"
                              ? "bg-red-500"
                              : "bg-amber-500"
                        }`}
                      >
                        {gen.status === "completed" && (
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                        )}
                        {gen.status === "failed" && (
                          <XCircle className="h-3 w-3 mr-1" />
                        )}
                        {gen.status}
                      </Badge>
                    </div>
                    <CardContent className="p-3">
                      <p className="text-xs text-muted-foreground capitalize">
                        {gen.scene_template?.replace(/-/g, " ")}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(gen.created_at).toLocaleDateString()}
                      </p>
                      {gen.result_image_url && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2 w-full gap-1.5 text-xs"
                          onClick={() => window.open(gen.result_image_url!, "_blank")}
                        >
                          <Download className="h-3 w-3" />
                          Download
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
