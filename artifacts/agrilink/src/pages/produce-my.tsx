import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useGetMyProduceListings,
  useCreateProduceListing,
  useUpdateProduceListing,
  useDeleteProduceListing,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2, Sprout, MapPin, Scale, Loader2, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatKES } from "@/lib/utils";

const produceSchema = z.object({
  cropName: z.string().min(2, "Crop name is required"),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  unit: z.string().min(1, "Unit is required"),
  pricePerUnit: z.coerce.number().min(1, "Price must be at least 1"),
  location: z.string().min(2, "Location is required"),
  description: z.string().optional(),
  available: z.boolean().default(true),
});

type ProduceFormData = z.infer<typeof produceSchema>;

const UNITS = ["kg", "bags (90kg)", "crates", "bundles", "trays", "litres", "pieces", "tonnes"];
const KENYAN_LOCATIONS = [
  "Nairobi, Kenya", "Kiambu, Kenya", "Nakuru, Kenya", "Meru, Kenya",
  "Eldoret, Kenya", "Mombasa, Kenya", "Kisumu, Kenya", "Thika, Kenya",
  "Nyeri, Kenya", "Machakos, Kenya", "Kitale, Kenya", "Muranga, Kenya",
];

export default function MyProduce() {
  const { getAuthHeaders, user } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const { data: produce, isLoading, refetch } = useGetMyProduceListings({
    request: { headers: getAuthHeaders() },
  });
  const createMutation = useCreateProduceListing({ request: { headers: getAuthHeaders() } });
  const updateMutation = useUpdateProduceListing({ request: { headers: getAuthHeaders() } });
  const deleteMutation = useDeleteProduceListing({ request: { headers: getAuthHeaders() } });

  const form = useForm<ProduceFormData>({
    resolver: zodResolver(produceSchema),
    defaultValues: {
      cropName: "", quantity: 0, unit: "kg",
      pricePerUnit: 0, location: "Nairobi, Kenya", description: "", available: true,
    },
  });

  const openCreate = () => {
    setEditingItem(null);
    form.reset({ cropName: "", quantity: 0, unit: "kg", pricePerUnit: 0, location: "Nairobi, Kenya", description: "", available: true });
    setIsDialogOpen(true);
  };

  const openEdit = (item: any) => {
    setEditingItem(item);
    form.reset({
      cropName: item.cropName, quantity: item.quantity, unit: item.unit,
      pricePerUnit: item.pricePerUnit, location: item.location,
      description: item.description || "", available: item.available,
    });
    setIsDialogOpen(true);
  };

  const onSubmit = async (data: ProduceFormData) => {
    try {
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem.id, data });
        toast({ title: "Listing updated successfully" });
      } else {
        await createMutation.mutateAsync({ data });
        toast({ title: "Produce listed successfully" });
      }
      setIsDialogOpen(false);
      refetch();
    } catch {
      toast({ variant: "destructive", title: "Failed to save listing" });
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove "${name}" from your listings?`)) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast({ title: "Listing removed" });
      refetch();
    } catch {
      toast({ variant: "destructive", title: "Failed to remove listing" });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">My Produce Listings</h1>
          <p className="text-muted-foreground mt-1">Manage what you're selling on the marketplace.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate} className="rounded-xl h-11 px-6 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> Add Listing
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[550px] rounded-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">{editingItem ? "Edit Listing" : "New Produce Listing"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label>Crop Name *</Label>
                  <Input placeholder="e.g. Irish Potatoes" {...form.register("cropName")} className="h-11 rounded-lg" />
                  {form.formState.errors.cropName && <p className="text-xs text-destructive">{form.formState.errors.cropName.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Quantity *</Label>
                  <Input type="number" min="1" {...form.register("quantity")} className="h-11 rounded-lg" />
                  {form.formState.errors.quantity && <p className="text-xs text-destructive">{form.formState.errors.quantity.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Unit *</Label>
                  <Select value={form.watch("unit")} onValueChange={(v) => form.setValue("unit", v)}>
                    <SelectTrigger className="h-11 rounded-lg"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {UNITS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Price per {form.watch("unit") || "unit"} (KES) *</Label>
                  <Input type="number" min="1" placeholder="0" {...form.register("pricePerUnit")} className="h-11 rounded-lg" />
                  {form.formState.errors.pricePerUnit && <p className="text-xs text-destructive">{form.formState.errors.pricePerUnit.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Location *</Label>
                  <Select value={form.watch("location")} onValueChange={(v) => form.setValue("location", v)}>
                    <SelectTrigger className="h-11 rounded-lg"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {KENYAN_LOCATIONS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-2 space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Describe the quality, variety, certifications..."
                    {...form.register("description")}
                    className="rounded-lg resize-none"
                    rows={3}
                  />
                </div>

                <div className="col-span-2">
                  <div
                    className={`flex items-center gap-3 cursor-pointer p-3 rounded-lg border-2 transition-colors ${form.watch("available") ? "border-primary bg-primary/5" : "border-border"}`}
                    onClick={() => form.setValue("available", !form.watch("available"))}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${form.watch("available") ? "border-primary bg-primary" : "border-muted-foreground"}`}>
                      {form.watch("available") && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground">Available for sale</p>
                      <p className="text-xs text-muted-foreground">Toggle off to hide from marketplace</p>
                    </div>
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full h-12 text-base rounded-xl mt-2" disabled={isPending}>
                {isPending ? <><Loader2 className="animate-spin w-5 h-5 mr-2" /> Saving...</> : (editingItem ? "Update Listing" : "Publish Listing")}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Listings", value: produce?.length || 0, color: "bg-blue-50 text-blue-700" },
          { label: "Active / Visible", value: produce?.filter(p => p.available).length || 0, color: "bg-green-50 text-green-700" },
          { label: "Paused / Hidden", value: produce?.filter(p => !p.available).length || 0, color: "bg-amber-50 text-amber-700" },
        ].map((stat, i) => (
          <Card key={i} className="border-border/50 shadow-sm">
            <CardContent className={`p-5 ${stat.color} rounded-xl`}>
              <p className="text-sm font-medium opacity-80">{stat.label}</p>
              <p className="text-3xl font-display font-bold mt-1">{isLoading ? "…" : stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Produce List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}
        </div>
      ) : !produce?.length ? (
        <Card className="border-dashed border-2 border-border rounded-2xl">
          <CardContent className="p-16 text-center">
            <Package className="w-14 h-14 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-bold text-foreground">No listings yet</h3>
            <p className="text-muted-foreground mt-2 mb-6">Create your first produce listing to start selling on the marketplace.</p>
            <Button onClick={openCreate} className="rounded-xl">
              <Plus className="w-4 h-4 mr-2" /> Create First Listing
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {produce.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Card className="border-border/50 shadow-sm hover:shadow-md transition-all rounded-2xl overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5">
                      <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-amber-100 rounded-xl flex items-center justify-center text-3xl shrink-0">
                        🌾
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="text-lg font-bold text-foreground">{item.cropName}</h3>
                          <Badge variant={item.available ? "default" : "secondary"} className="text-xs">
                            {item.available ? "Active" : "Paused"}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Scale className="w-3.5 h-3.5" /> {item.quantity} {item.unit}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {item.location}</span>
                          <span className="font-semibold text-primary">{formatKES(item.pricePerUnit)} / {item.unit}</span>
                        </div>
                        {item.description && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{item.description}</p>
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button size="sm" variant="outline" className="rounded-lg" onClick={() => openEdit(item)}>
                          <Pencil className="w-4 h-4 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(item.id, item.cropName)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
