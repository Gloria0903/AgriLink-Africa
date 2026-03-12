import React from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useGetFarmRecords, useGetMyProduceListings } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Leaf, Sprout, TrendingUp, CloudSun, AlertCircle, Plus, Wallet, Store, BookOpen, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatKES } from "@/lib/utils";

export default function Dashboard() {
  const { user, getAuthHeaders } = useAuth();

  const { data: records, isLoading: recordsLoading } = useGetFarmRecords({
    request: { headers: getAuthHeaders() },
  });
  const { data: produce, isLoading: produceLoading } = useGetMyProduceListings({
    request: { headers: getAuthHeaders() },
  });

  const recentRecords = records?.slice(0, 5) || [];
  const activeProduce = produce?.filter((p) => p.available) || [];

  const totalEarnings = records?.filter((r) => r.type === "harvest" && r.amount).reduce((sum, r) => sum + (r.amount || 0), 0) || 0;
  const totalExpenses = records?.filter((r) => r.type === "expense" && r.amount).reduce((sum, r) => sum + (r.amount || 0), 0) || 0;

  if (user?.role === "buyer") {
    return (
      <div className="max-w-4xl mx-auto space-y-8 pb-10">
        <div className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground rounded-3xl p-8 sm:p-12 shadow-xl">
          <h1 className="text-3xl sm:text-4xl font-display font-bold mb-3">Welcome back, {user.name.split(" ")[0]}!</h1>
          <p className="text-primary-foreground/80 text-lg mb-8">Discover fresh produce from Kenyan farmers near you.</p>
          <Link href="/marketplace">
            <Button size="lg" className="bg-white text-primary hover:bg-gray-100 rounded-xl font-bold shadow-lg flex items-center gap-2">
              Browse Marketplace <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { label: "Fresh Listings Today", value: "17", icon: "🌾", color: "bg-green-50 text-green-700" },
            { label: "Kenyan Farmers", value: "12+", icon: "🇰🇪", color: "bg-blue-50 text-blue-700" },
            { label: "Counties Covered", value: "8", icon: "📍", color: "bg-amber-50 text-amber-700" },
          ].map((s, i) => (
            <Card key={i} className="rounded-2xl border-border/50 shadow-sm">
              <CardContent className={`p-6 ${s.color} rounded-xl`}>
                <div className="text-3xl mb-2">{s.icon}</div>
                <p className="text-3xl font-display font-bold">{s.value}</p>
                <p className="text-sm font-medium opacity-80 mt-1">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-muted-foreground mt-1 text-base sm:text-lg">Here's what's happening on your farm today.</p>
        </div>
        <Link href="/produce/my">
          <Button className="rounded-xl shadow-lg shadow-primary/20 h-11 px-6">
            <Plus className="w-4 h-4 mr-2" /> Add Produce
          </Button>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { title: "My Listings", icon: Store, link: "/produce/my", color: "bg-blue-100 text-blue-700", desc: "Manage produce" },
          { title: "Disease Check", icon: Leaf, link: "/disease", color: "bg-green-100 text-green-700", desc: "AI analysis" },
          { title: "Weather", icon: CloudSun, link: "/weather", color: "bg-amber-100 text-amber-700", desc: "Nairobi forecast" },
          { title: "Farm Records", icon: BookOpen, link: "/records", color: "bg-purple-100 text-purple-700", desc: "Track finances" },
        ].map((action, i) => (
          <Link key={i} href={action.link}>
            <motion.div
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              className="bg-card border border-border/50 rounded-2xl p-4 sm:p-5 flex flex-col items-center justify-center text-center cursor-pointer shadow-sm hover:shadow-md transition-all group"
            >
              <div className={`w-12 h-12 rounded-full ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <action.icon className="w-6 h-6" />
              </div>
              <span className="font-semibold text-foreground text-sm">{action.title}</span>
              <span className="text-xs text-muted-foreground mt-0.5">{action.desc}</span>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          title="Total Harvest Value"
          value={formatKES(totalEarnings)}
          icon={<Wallet className="w-5 h-5 text-green-600" />}
          loading={recordsLoading}
          trend="+12% this season"
          trendUp={true}
        />
        <StatCard
          title="Active Listings"
          value={activeProduce.length.toString()}
          icon={<Sprout className="w-5 h-5 text-primary" />}
          loading={produceLoading}
          subtext="Items on marketplace"
        />
        <StatCard
          title="Total Expenses"
          value={formatKES(totalExpenses)}
          icon={<AlertCircle className="w-5 h-5 text-destructive" />}
          loading={recordsLoading}
          subtext="Tracked this cycle"
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Produce */}
        <Card className="rounded-2xl border-border/50 shadow-md">
          <CardHeader className="border-b border-border/30 bg-muted/20 pb-4">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl">Active Produce</CardTitle>
              <Link href="/produce/my" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {produceLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
              </div>
            ) : activeProduce.length > 0 ? (
              <div className="divide-y divide-border/40">
                {activeProduce.slice(0, 5).map((item) => (
                  <div key={item.id} className="p-4 sm:p-5 flex justify-between items-center hover:bg-muted/10 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-amber-100 rounded-lg flex items-center justify-center text-xl">🌾</div>
                      <div>
                        <h4 className="font-semibold text-foreground text-sm">{item.cropName}</h4>
                        <p className="text-xs text-muted-foreground">{item.quantity} {item.unit}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-foreground text-sm">{formatKES(item.pricePerUnit)}<span className="text-muted-foreground font-normal">/{item.unit}</span></p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-muted-foreground">
                <Sprout className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-medium">No active listings.</p>
                <Link href="/produce/my">
                  <Button variant="link" className="mt-1 text-primary text-sm">Create your first listing</Button>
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
              <Link href="/records" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
                Manage <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {recordsLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
              </div>
            ) : recentRecords.length > 0 ? (
              <div className="divide-y divide-border/40">
                {recentRecords.map((record) => (
                  <div key={record.id} className="p-4 sm:p-5 flex justify-between items-center hover:bg-muted/10 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className={`w-2 h-2 rounded-full ${record.type === "expense" ? "bg-destructive" : record.type === "harvest" ? "bg-green-500" : "bg-blue-500"}`} />
                        <h4 className="font-semibold text-foreground text-sm">{record.title}</h4>
                      </div>
                      <p className="text-xs text-muted-foreground pl-4">
                        {new Date(record.date).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    {record.amount != null && (
                      <p className={`font-bold text-sm ${record.type === "expense" ? "text-destructive" : "text-green-600"}`}>
                        {record.type === "expense" ? "-" : "+"}{formatKES(record.amount)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-muted-foreground">
                <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-medium">No records yet.</p>
                <Link href="/records">
                  <Button variant="link" className="mt-1 text-primary text-sm">Start tracking</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, subtext, loading, trend, trendUp }: {
  title: string; value: string; icon: React.ReactNode; subtext?: string;
  loading?: boolean; trend?: string; trendUp?: boolean;
}) {
  return (
    <Card className="rounded-2xl border-border/50 shadow-md hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="p-2 rounded-lg bg-muted/50">{icon}</div>
        </div>
        {loading ? (
          <Skeleton className="h-9 w-32 mb-2" />
        ) : (
          <h3 className="text-2xl font-display font-bold text-foreground mb-1 break-all">{value}</h3>
        )}
        {trend && (
          <p className={`text-sm font-medium ${trendUp ? "text-green-600" : "text-destructive"}`}>{trend}</p>
        )}
        {subtext && !trend && <p className="text-sm text-muted-foreground">{subtext}</p>}
      </CardContent>
    </Card>
  );
}
