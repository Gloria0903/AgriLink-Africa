import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetFarmerProfile, useUpsertFarmerProfile } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { User, MapPin, Crop, Loader2, CheckCircle2, Sprout } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const profileSchema = z.object({
  farmName: z.string().min(2, "Farm name is required"),
  location: z.string().min(2, "Location is required"),
  farmSize: z.string().optional(),
  bio: z.string().optional(),
  cropsGrown: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const KENYAN_COUNTIES = [
  "Nairobi, Kenya", "Kiambu, Kenya", "Nakuru, Kenya", "Meru, Kenya",
  "Eldoret (Uasin Gishu), Kenya", "Mombasa, Kenya", "Kisumu, Kenya",
  "Thika (Kiambu), Kenya", "Nyeri, Kenya", "Machakos, Kenya",
  "Kitale (Trans-Nzoia), Kenya", "Muranga, Kenya", "Kakamega, Kenya",
  "Bungoma, Kenya", "Kisii, Kenya", "Embu, Kenya", "Kirinyaga, Kenya",
  "Laikipia, Kenya", "Nandi, Kenya", "Kericho, Kenya",
];

export default function Profile() {
  const { user, getAuthHeaders } = useAuth();
  const { toast } = useToast();

  const { data: profile, isLoading, refetch } = useGetFarmerProfile(
    { userId: user?.id || 0 },
    { request: { headers: getAuthHeaders() }, enabled: !!user?.id }
  );

  const upsertMutation = useUpsertFarmerProfile({ request: { headers: getAuthHeaders() } });

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      farmName: "", location: "Nairobi, Kenya", farmSize: "", bio: "", cropsGrown: "",
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        farmName: profile.farmName || "",
        location: profile.location || "Nairobi, Kenya",
        farmSize: profile.farmSize || "",
        bio: profile.bio || "",
        cropsGrown: Array.isArray(profile.cropsGrown)
          ? (profile.cropsGrown as string[]).join(", ")
          : (profile.cropsGrown as string) || "",
      });
    }
  }, [profile]);

  const onSubmit = async (data: ProfileFormData) => {
    try {
      const cropsArray = data.cropsGrown
        ? data.cropsGrown.split(",").map((c) => c.trim()).filter(Boolean)
        : [];
      await upsertMutation.mutateAsync({
        data: {
          farmName: data.farmName,
          location: data.location,
          farmSize: data.farmSize || undefined,
          bio: data.bio || undefined,
          cropsGrown: cropsArray,
        },
      });
      toast({ title: "Profile saved successfully!" });
      refetch();
    } catch {
      toast({ variant: "destructive", title: "Failed to save profile" });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Farm Profile</h1>
        <p className="text-muted-foreground mt-1">Your profile is visible to buyers on the marketplace.</p>
      </div>

      {/* Account Info Card */}
      <Card className="rounded-2xl border-border/50 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-8 flex flex-col sm:flex-row items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-3xl font-display font-bold shadow-lg shadow-primary/30">
            {user?.name?.charAt(0) || "?"}
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-2xl font-bold text-foreground">{user?.name}</h2>
            <p className="text-muted-foreground">{user?.email}</p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-2">
              <span className="px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-bold uppercase tracking-wider">
                {user?.role}
              </span>
              {user?.phone && (
                <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-xs">
                  {user.phone}
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Farm Profile Form */}
      <Card className="rounded-2xl border-border/50 shadow-md">
        <CardHeader className="border-b border-border/30 bg-muted/20">
          <CardTitle className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-primary" /> Farm Details
          </CardTitle>
          <CardDescription>This information helps buyers understand your farm and builds trust.</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Farm / Business Name *</Label>
                  <Input placeholder="e.g. Wanjiku Organic Farm" {...form.register("farmName")} className="h-11 rounded-lg" />
                  {form.formState.errors.farmName && (
                    <p className="text-xs text-destructive">{form.formState.errors.farmName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Location *</Label>
                  <Select value={form.watch("location")} onValueChange={(v) => form.setValue("location", v)}>
                    <SelectTrigger className="h-11 rounded-lg"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {KENYAN_COUNTIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      <SelectItem value="Other, Kenya">Other, Kenya</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Farm Size (optional)</Label>
                  <Input placeholder="e.g. 2 hectares, 5 acres" {...form.register("farmSize")} className="h-11 rounded-lg" />
                </div>

                <div className="space-y-2">
                  <Label>Crops Grown (optional)</Label>
                  <Input
                    placeholder="e.g. maize, potatoes, tomatoes"
                    {...form.register("cropsGrown")}
                    className="h-11 rounded-lg"
                  />
                  <p className="text-xs text-muted-foreground">Separate with commas</p>
                </div>

                <div className="col-span-full space-y-2">
                  <Label>About Your Farm (optional)</Label>
                  <Textarea
                    placeholder="Tell buyers about your farming practices, certifications, and what makes your produce special..."
                    {...form.register("bio")}
                    className="rounded-lg resize-none"
                    rows={4}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full sm:w-auto h-12 px-10 rounded-xl shadow-lg shadow-primary/20 text-base"
                disabled={upsertMutation.isPending}
              >
                {upsertMutation.isPending ? (
                  <><Loader2 className="animate-spin w-5 h-5 mr-2" /> Saving...</>
                ) : (
                  <><CheckCircle2 className="w-5 h-5 mr-2" /> Save Profile</>
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
