import React from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useGetFarmRecords, useGetMyProduceListings } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Leaf, Sprout, TrendingUp, CloudSun, AlertCircle, Plus, Wallet, Store } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user, getAuthHeaders } = useAuth();
  
  const { data: records, isLoading: recordsLoading } = useGetFarmRecords({
    request: { headers: getAuthHeaders() }
  });
  
  const { data: produce, isLoading: produceLoading } = useGetMyProduceListings({
    request: { headers: getAuthHeaders() }
  });

  const recentRecords = records?.slice(0, 5) || [];
  const activeProduce = produce?.filter(p => p.available) || [];
  
  const totalEarnings = records?.filter(r => r.type === 'harvest' && r.amount).reduce((sum, r) => sum + (r.amount || 0), 0) || 0;
  const totalExpenses = records?.filter(r => r.type === 'expense' && r.amount).reduce((sum, r) => sum + (r.amount || 0), 0) || 0;

  if (user?.role === "buyer") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold">Welcome back, {user.name}</h1>
        <Card>
          <CardHeader>
            <CardTitle>Buyer Dashboard</CardTitle>
            <CardDescription>Browse the marketplace to find fresh produce.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/marketplace">
              <Button>Go to Marketplace</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground">Welcome back, {user?.name.split(' ')[0]} 👋</h1>
          <p className="text-muted-foreground mt-1 text-lg">Here's what's happening on your farm today.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/produce/new">
            <Button className="rounded-xl shadow-lg shadow-primary/20"><Plus className="w-4 h-4 mr-2"/> Add Produce</Button>
          </Link>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { title: "Marketplace", icon: StoreIcon, link: "/produce/my", color: "bg-blue-100 text-blue-700" },
          { title: "Disease Check", icon: Leaf, link: "/disease", color: "bg-green-100 text-green-700" },
          { title: "Weather", icon: CloudSun, link: "/weather", color: "bg-amber-100 text-amber-700" },
          { title: "Records", icon: TrendingUp, link: "/records", color: "bg-purple-100 text-purple-700" },
        ].map((action, i) => (
          <Link key={i} href={action.link}>
            <motion.div 
              whileHover={{ y: -4 }}
              className="bg-card border border-border/50 rounded-2xl p-4 sm:p-6 flex flex-col items-center justify-center text-center cursor-pointer shadow-sm hover:shadow-md transition-all group"
            >
              <div className={`w-12 h-12 rounded-full ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <action.icon className="w-6 h-6" />
              </div>
              <span className="font-semibold text-foreground">{action.title}</span>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="Total Harvest Value" 
          value={`$${totalEarnings.toLocaleString()}`} 
          icon={<Wallet className="w-5 h-5 text-green-600" />}
          loading={recordsLoading}
          trend="+12% from last month"
          trendUp={true}
        />
        <StatCard 
          title="Active Listings" 
          value={activeProduce.length.toString()} 
          icon={<Sprout className="w-5 h-5 text-primary" />}
          loading={produceLoading}
          subtext="Items currently on marketplace"
        />
        <StatCard 
          title="Recent Expenses" 
          value={`$${totalExpenses.toLocaleString()}`} 
          icon={<AlertCircle className="w-5 h-5 text-destructive" />}
          loading={recordsLoading}
          subtext="Total tracked expenses"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Produce */}
        <Card className="rounded-2xl border-border/50 shadow-md">
          <CardHeader className="border-b border-border/30 bg-muted/20 pb-4">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl">Active Produce</CardTitle>
              <Link href="/produce/my" className="text-sm text-primary font-medium hover:underline">View All</Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {produceLoading ? (
              <div className="p-6 space-y-4">
                {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
              </div>
            ) : activeProduce.length > 0 ? (
              <div className="divide-y divide-border/40">
                {activeProduce.slice(0, 4).map(item => (
                  <div key={item.id} className="p-4 sm:p-6 flex justify-between items-center hover:bg-muted/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center text-2xl overflow-hidden">
                        {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-cover" alt="" /> : "🌾"}
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">{item.cropName}</h4>
                        <p className="text-sm text-muted-foreground">{item.quantity} {item.unit}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-foreground">${item.pricePerUnit}/{item.unit}</p>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Listed
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-muted-foreground">
                <Sprout className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No active produce listings.</p>
                <Link href="/produce/new">
                  <Button variant="link" className="mt-2 text-primary">Create your first listing</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Records */}
        <Card className="rounded-2xl border-border/50 shadow-md">
          <CardHeader className="border-b border-border/30 bg-muted/20 pb-4">
             <div className="flex justify-between items-center">
              <CardTitle className="text-xl">Recent Records</CardTitle>
              <Link href="/records" className="text-sm text-primary font-medium hover:underline">Manage</Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {recordsLoading ? (
              <div className="p-6 space-y-4">
                {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
              </div>
            ) : recentRecords.length > 0 ? (
              <div className="divide-y divide-border/40">
                {recentRecords.map(record => (
                  <div key={record.id} className="p-4 sm:p-6 flex justify-between items-center hover:bg-muted/10 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`w-2 h-2 rounded-full ${record.type === 'expense' ? 'bg-destructive' : record.type === 'harvest' ? 'bg-green-500' : 'bg-blue-500'}`} />
                        <h4 className="font-semibold text-foreground capitalize">{record.title}</h4>
                      </div>
                      <p className="text-sm text-muted-foreground">{new Date(record.date).toLocaleDateString()}</p>
                    </div>
                    {record.amount && (
                      <p className={`font-bold ${record.type === 'expense' ? 'text-destructive' : 'text-green-600'}`}>
                        {record.type === 'expense' ? '-' : '+'}${record.amount}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-muted-foreground">
                <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No farm records yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, subtext, loading, trend, trendUp }: any) {
  return (
    <Card className="rounded-2xl border-border/50 shadow-md hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="p-2 rounded-lg bg-muted/50">{icon}</div>
        </div>
        {loading ? (
          <Skeleton className="h-10 w-24 mb-2" />
        ) : (
          <h3 className="text-3xl font-display font-bold text-foreground mb-1">{value}</h3>
        )}
        {trend && (
          <p className={`text-sm font-medium ${trendUp ? 'text-green-600' : 'text-destructive'}`}>
            {trend}
          </p>
        )}
        {subtext && !trend && <p className="text-sm text-muted-foreground">{subtext}</p>}
      </CardContent>
    </Card>
  );
}

function StoreIcon(props: any) {
  return <Store {...props} />;
}
