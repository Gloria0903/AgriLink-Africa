import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useGetFarmRecords, useCreateFarmRecord, useDeleteFarmRecord } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, TrendingUp, TrendingDown, BookOpen, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatKES } from "@/lib/utils";

const recordSchema = z.object({
  type: z.enum(["expense", "harvest", "note"] as const),
  title: z.string().min(2, "Title is required"),
  amount: z.coerce.number().optional().nullable(),
  quantity: z.coerce.number().optional().nullable(),
  unit: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  date: z.string().min(1, "Date is required"),
});

type RecordFormData = z.infer<typeof recordSchema>;

export default function Records() {
  const { getAuthHeaders } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: records, isLoading, refetch } = useGetFarmRecords({
    request: { headers: getAuthHeaders() },
  });
  const createMutation = useCreateFarmRecord({ request: { headers: getAuthHeaders() } });
  const deleteMutation = useDeleteFarmRecord({ request: { headers: getAuthHeaders() } });

  const form = useForm<RecordFormData>({
    resolver: zodResolver(recordSchema),
    defaultValues: {
      type: "expense", title: "", amount: undefined, quantity: undefined,
      unit: "", notes: "", date: new Date().toISOString().split("T")[0],
    },
  });

  const onSubmit = async (data: RecordFormData) => {
    try {
      await createMutation.mutateAsync({
        data: {
          ...data,
          amount: data.amount || undefined,
          quantity: data.quantity || undefined,
          unit: data.unit || undefined,
          notes: data.notes || undefined,
          date: new Date(data.date).toISOString(),
        },
      });
      toast({ title: "Record added successfully" });
      setIsDialogOpen(false);
      form.reset();
      refetch();
    } catch {
      toast({ variant: "destructive", title: "Failed to add record" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this record?")) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast({ title: "Record deleted" });
      refetch();
    } catch {
      toast({ variant: "destructive", title: "Failed to delete record" });
    }
  };

  const totalExpenses = records?.filter((r) => r.type === "expense").reduce((sum, r) => sum + (r.amount || 0), 0) || 0;
  const totalHarvest = records?.filter((r) => r.type === "harvest").reduce((sum, r) => sum + (r.amount || 0), 0) || 0;
  const netProfit = totalHarvest - totalExpenses;

  const recordType = form.watch("type");

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Farm Records</h1>
          <p className="text-muted-foreground mt-1">Track your expenses, harvests, and important notes.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl h-11 px-6 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> Add Record
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">New Record</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 pt-4">
              <div className="space-y-2">
                <Label>Record Type</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(["expense", "harvest", "note"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={`border-2 rounded-lg py-2.5 px-3 text-center capitalize text-sm font-semibold transition-all ${
                        recordType === type
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:border-border/80"
                      }`}
                      onClick={() => form.setValue("type", type)}
                    >
                      {type === "expense" ? "💸 Expense" : type === "harvest" ? "🌾 Harvest" : "📝 Note"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Title / Description</Label>
                <Input placeholder="e.g. Fertilizer purchase, DAP 50kg" {...form.register("title")} className="h-11 rounded-lg" />
                {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
              </div>

              {recordType !== "note" && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Amount (KES)</Label>
                    <Input type="number" placeholder="0" {...form.register("amount")} className="h-11 rounded-lg" />
                  </div>
                  <div className="space-y-2">
                    <Label>Quantity</Label>
                    <Input type="number" placeholder="100" {...form.register("quantity")} className="h-11 rounded-lg" />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Unit (optional)</Label>
                  <Input placeholder="e.g. kg, bags, litres" {...form.register("unit")} className="h-11 rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" {...form.register("date")} className="h-11 rounded-lg" />
                </div>
              </div>

              <Button type="submit" className="w-full h-12 text-base rounded-xl" disabled={createMutation.isPending}>
                {createMutation.isPending ? <><Loader2 className="animate-spin w-5 h-5 mr-2" /> Saving...</> : "Save Record"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="bg-destructive/10 border-destructive/20 shadow-none rounded-2xl">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl text-destructive shadow-sm shrink-0"><TrendingDown className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-destructive/80 mb-1">Total Expenses</p>
              <h3 className="text-2xl font-bold text-destructive">{formatKES(totalExpenses)}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200 shadow-none rounded-2xl">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl text-green-600 shadow-sm shrink-0"><TrendingUp className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-green-700/80 mb-1">Harvest Value</p>
              <h3 className="text-2xl font-bold text-green-700">{formatKES(totalHarvest)}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border/50 shadow-md rounded-2xl">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-xl text-primary shadow-sm shrink-0"><BookOpen className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Net Position</p>
              <h3 className={`text-2xl font-bold ${netProfit >= 0 ? "text-primary" : "text-destructive"}`}>
                {formatKES(netProfit)}
              </h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Records Table */}
      <Card className="rounded-2xl border-border/50 shadow-md overflow-hidden">
        <Tabs defaultValue="all">
          <div className="border-b border-border/50 px-4 sm:px-6 py-4 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-xl">Record History</CardTitle>
            <TabsList className="bg-background border border-border/50 rounded-lg w-full sm:w-auto">
              <TabsTrigger value="all" className="rounded-md flex-1 sm:flex-none">All</TabsTrigger>
              <TabsTrigger value="expense" className="rounded-md flex-1 sm:flex-none">Expenses</TabsTrigger>
              <TabsTrigger value="harvest" className="rounded-md flex-1 sm:flex-none">Harvests</TabsTrigger>
              <TabsTrigger value="note" className="rounded-md flex-1 sm:flex-none">Notes</TabsTrigger>
            </TabsList>
          </div>

          {isLoading ? (
            <div className="p-8 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
            </div>
          ) : !records?.length ? (
            <div className="p-12 text-center text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto opacity-20 mb-3" />
              <p className="font-medium">No records yet.</p>
              <p className="text-sm mt-1">Click 'Add Record' to start tracking your farm finances.</p>
            </div>
          ) : (
            <>
              {(["all", "expense", "harvest", "note"] as const).map((tabValue) => {
                const filtered = records
                  .filter((r) => tabValue === "all" || r.type === tabValue)
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

                return (
                  <TabsContent key={tabValue} value={tabValue} className="m-0 border-none p-0">
                    {filtered.length === 0 ? (
                      <div className="p-10 text-center text-muted-foreground text-sm">No {tabValue} records found.</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-muted/30 text-muted-foreground border-b border-border/50">
                            <tr>
                              <th className="px-4 sm:px-6 py-4 font-medium whitespace-nowrap">Date</th>
                              <th className="px-4 sm:px-6 py-4 font-medium">Description</th>
                              <th className="px-4 sm:px-6 py-4 font-medium hidden sm:table-cell">Type</th>
                              <th className="px-4 sm:px-6 py-4 font-medium text-right">Amount (KES)</th>
                              <th className="px-4 sm:px-6 py-4 font-medium w-12"></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/40">
                            {filtered.map((record) => (
                              <tr key={record.id} className="hover:bg-muted/10 transition-colors group">
                                <td className="px-4 sm:px-6 py-4 font-medium whitespace-nowrap text-sm">
                                  {format(new Date(record.date), "MMM d, yyyy")}
                                </td>
                                <td className="px-4 sm:px-6 py-4">
                                  <div className="font-semibold text-foreground">{record.title}</div>
                                  {record.quantity && (
                                    <div className="text-xs text-muted-foreground mt-0.5">{record.quantity} {record.unit}</div>
                                  )}
                                </td>
                                <td className="px-4 sm:px-6 py-4 hidden sm:table-cell">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize
                                    ${record.type === "expense" ? "bg-destructive/10 text-destructive" :
                                      record.type === "harvest" ? "bg-green-100 text-green-800" :
                                      "bg-blue-100 text-blue-800"}`}>
                                    {record.type}
                                  </span>
                                </td>
                                <td className={`px-4 sm:px-6 py-4 text-right font-bold ${
                                  record.type === "expense" ? "text-destructive" :
                                  record.type === "harvest" ? "text-green-600" :
                                  "text-muted-foreground"}`}>
                                  {record.amount != null
                                    ? `${record.type === "expense" ? "-" : record.type === "harvest" ? "+" : ""}${formatKES(record.amount)}`
                                    : "—"}
                                </td>
                                <td className="px-4 sm:px-6 py-4 text-right">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => handleDelete(record.id)}
                                    disabled={deleteMutation.isPending}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </TabsContent>
                );
              })}
            </>
          )}
        </Tabs>
      </Card>
    </div>
  );
}
