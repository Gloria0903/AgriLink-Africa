import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { 
  useGetFarmRecords, 
  useCreateFarmRecord, 
  useDeleteFarmRecord,
  FarmRecordRequestType 
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, TrendingUp, TrendingDown, BookOpen, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const recordSchema = z.object({
  type: z.enum(["expense", "harvest", "note"] as const),
  title: z.string().min(2, "Title is required"),
  amount: z.coerce.number().optional().nullable(),
  quantity: z.coerce.number().optional().nullable(),
  unit: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  date: z.string().min(1, "Date is required"),
});

export default function Records() {
  const { getAuthHeaders } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: records, isLoading, refetch } = useGetFarmRecords({
    request: { headers: getAuthHeaders() }
  });
  
  const createMutation = useCreateFarmRecord({ request: { headers: getAuthHeaders() } });
  const deleteMutation = useDeleteFarmRecord({ request: { headers: getAuthHeaders() } });

  const form = useForm<z.infer<typeof recordSchema>>({
    resolver: zodResolver(recordSchema),
    defaultValues: {
      type: "expense",
      title: "",
      amount: undefined,
      quantity: undefined,
      unit: "",
      notes: "",
      date: new Date().toISOString().split('T')[0]
    }
  });

  const onSubmit = async (data: z.infer<typeof recordSchema>) => {
    try {
      await createMutation.mutateAsync({ 
        data: {
          ...data,
          amount: data.amount || undefined,
          quantity: data.quantity || undefined,
          unit: data.unit || undefined,
          notes: data.notes || undefined,
          date: new Date(data.date).toISOString() // ensure proper format
        } 
      });
      toast({ title: "Record added successfully" });
      setIsDialogOpen(false);
      form.reset();
      refetch();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add record" });
    }
  };

  const handleDelete = async (id: number) => {
    if(confirm("Are you sure you want to delete this record?")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast({ title: "Record deleted" });
        refetch();
      } catch (error) {
        toast({ variant: "destructive", title: "Failed to delete record" });
      }
    }
  };

  const totalExpenses = records?.filter(r => r.type === 'expense').reduce((sum, r) => sum + (r.amount || 0), 0) || 0;
  const totalHarvest = records?.filter(r => r.type === 'harvest').reduce((sum, r) => sum + (r.amount || 0), 0) || 0;
  const netProfit = totalHarvest - totalExpenses;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Farm Records</h1>
          <p className="text-muted-foreground mt-1">Track your expenses, yields, and important notes.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl h-11 px-6 shadow-lg shadow-primary/20"><Plus className="w-4 h-4 mr-2"/> Add Record</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">New Record</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Record Type</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(["expense", "harvest", "note"] as const).map(type => (
                    <div 
                      key={type}
                      className={`cursor-pointer border-2 rounded-lg py-2 px-3 text-center capitalize text-sm font-semibold transition-all ${form.watch("type") === type ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-border/80'}`}
                      onClick={() => form.setValue("type", type)}
                    >
                      {type}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Title / Description</Label>
                <Input placeholder="e.g. Fertilizer purchase" {...form.register("title")} className="h-11 rounded-lg" />
              </div>

              {form.watch("type") !== "note" && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Amount ($)</Label>
                    <Input type="number" placeholder="0.00" {...form.register("amount")} className="h-11 rounded-lg" />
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
                  <Input placeholder="e.g. kg, bags" {...form.register("unit")} className="h-11 rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" {...form.register("date")} className="h-11 rounded-lg" />
                </div>
              </div>

              <Button type="submit" className="w-full h-12 text-lg rounded-xl mt-4" disabled={createMutation.isPending}>
                {createMutation.isPending ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : "Save Record"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-destructive/10 border-destructive/20 shadow-none">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl text-destructive shadow-sm"><TrendingDown className="w-6 h-6"/></div>
            <div>
              <p className="text-sm font-medium text-destructive/80 mb-1">Total Expenses</p>
              <h3 className="text-2xl font-bold text-destructive">${totalExpenses.toLocaleString()}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-100 border-green-200 shadow-none">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl text-green-600 shadow-sm"><TrendingUp className="w-6 h-6"/></div>
            <div>
              <p className="text-sm font-medium text-green-700/80 mb-1">Harvest Value</p>
              <h3 className="text-2xl font-bold text-green-700">${totalHarvest.toLocaleString()}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border/50 shadow-md">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-xl text-primary shadow-sm"><BookOpen className="w-6 h-6"/></div>
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Net Position</p>
              <h3 className={`text-2xl font-bold ${netProfit >= 0 ? 'text-primary' : 'text-destructive'}`}>
                ${netProfit.toLocaleString()}
              </h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Records Table */}
      <Card className="rounded-2xl border-border/50 shadow-md overflow-hidden">
        <Tabs defaultValue="all" className="w-full">
          <div className="border-b border-border/50 px-6 py-4 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-xl">Record History</CardTitle>
            <TabsList className="bg-background border border-border/50 rounded-lg">
              <TabsTrigger value="all" className="rounded-md">All</TabsTrigger>
              <TabsTrigger value="expense" className="rounded-md">Expenses</TabsTrigger>
              <TabsTrigger value="harvest" className="rounded-md">Harvests</TabsTrigger>
              <TabsTrigger value="note" className="rounded-md">Notes</TabsTrigger>
            </TabsList>
          </div>
          
          <div className="p-0">
            {isLoading ? (
               <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" /></div>
            ) : records?.length === 0 ? (
               <div className="p-12 text-center text-muted-foreground">No records found. Click 'Add Record' to start tracking.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/30 text-muted-foreground border-b border-border/50">
                    <tr>
                      <th className="px-6 py-4 font-medium">Date</th>
                      <th className="px-6 py-4 font-medium">Description</th>
                      <th className="px-6 py-4 font-medium">Type</th>
                      <th className="px-6 py-4 font-medium text-right">Amount</th>
                      <th className="px-6 py-4 font-medium"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {["all", "expense", "harvest", "note"].map(tabValue => (
                      <TabsContent key={tabValue} value={tabValue} className="m-0 border-none p-0 w-full table-row-group">
                        {records?.filter(r => tabValue === "all" || r.type === tabValue)
                          .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .map(record => (
                            <tr key={record.id} className="hover:bg-muted/10 transition-colors group">
                              <td className="px-6 py-4 font-medium whitespace-nowrap">{format(new Date(record.date), 'MMM d, yyyy')}</td>
                              <td className="px-6 py-4">
                                <div className="font-semibold text-foreground">{record.title}</div>
                                {record.quantity && <div className="text-xs text-muted-foreground mt-0.5">{record.quantity} {record.unit}</div>}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider
                                  ${record.type === 'expense' ? 'bg-destructive/10 text-destructive' : 
                                    record.type === 'harvest' ? 'bg-green-100 text-green-800' : 
                                    'bg-blue-100 text-blue-800'}`}>
                                  {record.type}
                                </span>
                              </td>
                              <td className={`px-6 py-4 text-right font-bold ${record.type === 'expense' ? 'text-destructive' : record.type === 'harvest' ? 'text-green-600' : 'text-muted-foreground'}`}>
                                {record.amount ? `${record.type === 'expense' ? '-' : '+'}$${record.amount.toLocaleString()}` : '-'}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => handleDelete(record.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </td>
                            </tr>
                        ))}
                      </TabsContent>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Tabs>
      </Card>
    </div>
  );
}
