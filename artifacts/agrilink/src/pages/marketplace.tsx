import React, { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useListProduce } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Scale, ArrowRight, Store } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Marketplace() {
  const [searchTerm, setSearchTerm] = useState("");
  
  // Using React Query to fetch produce
  const { data: produce, isLoading } = useListProduce();

  const filteredProduce = produce?.filter(p => 
    p.available && (
      p.cropName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location.toLowerCase().includes(searchTerm.toLowerCase())
    )
  ) || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-primary text-primary-foreground p-8 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-3xl md:text-5xl font-display font-bold mb-3">Fresh Produce Marketplace</h1>
          <p className="text-primary-foreground/80 text-lg">Buy directly from local farmers at fair prices.</p>
        </div>
        <div className="relative z-10 w-full md:w-96">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input 
              placeholder="Search crops or locations..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 h-14 rounded-2xl bg-white text-foreground border-none shadow-lg text-lg placeholder:text-muted-foreground/70"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="rounded-2xl overflow-hidden">
              <Skeleton className="h-48 w-full rounded-none" />
              <CardContent className="p-5 space-y-3">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <div className="pt-4 flex justify-between"><Skeleton className="h-8 w-20" /><Skeleton className="h-8 w-24" /></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredProduce.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProduce.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <Card className="rounded-2xl overflow-hidden border-border/50 hover:shadow-xl hover:border-primary/30 transition-all group flex flex-col h-full">
                <div className="h-48 bg-secondary relative overflow-hidden">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.cropName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl bg-gradient-to-br from-green-100 to-amber-100">🌾</div>
                  )}
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-primary shadow-sm">
                    ${item.pricePerUnit} / {item.unit}
                  </div>
                </div>
                <CardContent className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-foreground line-clamp-1">{item.cropName}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                    {item.description || "Fresh local produce direct from the farm."}
                  </p>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span className="line-clamp-1">{item.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Scale className="w-4 h-4 text-accent" />
                      <span>{item.quantity} {item.unit} available</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center text-[10px] text-primary">👨‍🌾</div>
                      <span className="line-clamp-1">Farmer: {item.farmerName}</span>
                    </div>
                  </div>

                  <Link href={`/marketplace/${item.id}`} className="mt-auto">
                    <Button className="w-full rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors group-hover:shadow-md">
                      View Details <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-3xl border border-border/50">
          <Store className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-bold text-foreground">No produce found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search terms.</p>
          {searchTerm && (
            <Button variant="outline" className="mt-4" onClick={() => setSearchTerm("")}>Clear Search</Button>
          )}
        </div>
      )}
    </div>
  );
}
