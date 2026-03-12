import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useListProduce } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Scale, Store, Filter, X, ChevronDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatKES } from "@/lib/utils";

const CATEGORIES = ["All", "Vegetables", "Fruits", "Grains & Cereals", "Roots & Tubers", "Legumes", "Cash Crops"];
const CROP_CATEGORIES: Record<string, string> = {
  "potatoes": "Roots & Tubers", "irish potatoes": "Roots & Tubers", "cassava": "Roots & Tubers", "yam": "Roots & Tubers",
  "carrots": "Vegetables", "cabbage": "Vegetables", "cabbages": "Vegetables", "tomatoes": "Vegetables",
  "spinach": "Vegetables", "kale": "Vegetables", "onions": "Vegetables", "garlic": "Vegetables",
  "avocado": "Fruits", "avocados": "Fruits", "mango": "Fruits", "mangoes": "Fruits",
  "papaya": "Fruits", "coconut": "Fruits", "coconuts": "Fruits", "banana": "Fruits",
  "maize": "Grains & Cereals", "wheat": "Grains & Cereals", "barley": "Grains & Cereals", "sorghum": "Grains & Cereals",
  "rice": "Grains & Cereals", "millet": "Grains & Cereals",
  "beans": "Legumes", "lentils": "Legumes", "cowpeas": "Legumes", "groundnuts": "Legumes",
  "coffee": "Cash Crops", "tea": "Cash Crops", "sugarcane": "Cash Crops", "sunflower": "Cash Crops", "sunflower seeds": "Cash Crops",
};

function getCropCategory(name: string): string {
  const lower = name.toLowerCase();
  return CROP_CATEGORIES[lower] || "Vegetables";
}

function getCropEmoji(name: string): string {
  const lower = name.toLowerCase();
  const emojis: Record<string, string> = {
    "maize": "🌽", "corn": "🌽", "wheat": "🌾", "rice": "🍚", "beans": "🫘",
    "tomatoes": "🍅", "tomato": "🍅", "potatoes": "🥔", "potato": "🥔", "irish potatoes": "🥔",
    "avocado": "🥑", "avocados": "🥑", "mango": "🥭", "mangoes": "🥭",
    "bananas": "🍌", "banana": "🍌", "papaya": "🍈", "coconut": "🥥", "coconuts": "🥥",
    "cabbage": "🥬", "cabbages": "🥬", "kale": "🥦", "spinach": "🥬",
    "carrots": "🥕", "carrot": "🥕", "onions": "🧅", "garlic": "🧄",
    "coffee": "☕", "tea": "🍵", "sunflower": "🌻", "sunflower seeds": "🌻",
    "groundnuts": "🥜", "peanuts": "🥜",
  };
  return emojis[lower] || "🌾";
}

const LOCATION_FILTERS = ["All Locations", "Kenya", "Nigeria", "Ghana", "Uganda", "Tanzania"];

export default function Marketplace() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("Kenya");
  const [showFilters, setShowFilters] = useState(false);

  const { data: produce, isLoading } = useListProduce();

  const filteredProduce = useMemo(() => {
    if (!produce) return [];
    return produce.filter((p) => {
      if (!p.available) return false;
      const matchesSearch =
        !searchTerm ||
        p.cropName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.farmerName || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" || getCropCategory(p.cropName) === selectedCategory;
      const matchesLocation =
        selectedLocation === "All Locations" ||
        p.location.toLowerCase().includes(selectedLocation.toLowerCase());
      return matchesSearch && matchesCategory && matchesLocation;
    });
  }, [produce, searchTerm, selectedCategory, selectedLocation]);

  const kenyaCount = produce?.filter(p => p.available && p.location.toLowerCase().includes("kenya")).length || 0;

  return (
    <div className="space-y-6 pb-10">
      {/* Hero Banner */}
      <div className="relative bg-gradient-to-br from-primary via-primary/95 to-primary/80 text-primary-foreground rounded-3xl p-6 sm:p-10 shadow-xl overflow-hidden">
        <div className="absolute right-0 top-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="absolute left-0 bottom-0 w-48 h-48 bg-accent/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                🇰🇪 Kenya First
              </span>
              {kenyaCount > 0 && (
                <span className="bg-accent/30 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold">
                  {kenyaCount} Kenyan listings
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-2 leading-tight">
              Fresh Produce Marketplace
            </h1>
            <p className="text-primary-foreground/80 text-base sm:text-lg">
              Buy directly from local farmers at fair prices — no middlemen.
            </p>
          </div>
          <div className="w-full md:w-96 shrink-0">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search crops, farmers, locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 h-14 rounded-2xl bg-white text-foreground border-none shadow-xl text-base placeholder:text-muted-foreground/70"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        {/* Category Pills */}
        <div className="flex gap-2 flex-wrap flex-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "bg-card border border-border/60 text-foreground hover:border-primary/40"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Location Filter */}
        <div className="flex gap-2 shrink-0">
          {LOCATION_FILTERS.map((loc) => (
            <button
              key={loc}
              onClick={() => setSelectedLocation(loc)}
              className={`px-3 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                selectedLocation === loc
                  ? "bg-accent text-accent-foreground border-accent shadow-md"
                  : "bg-card border-border/60 text-muted-foreground hover:border-accent/40"
              }`}
            >
              {loc === "Kenya" ? "🇰🇪 Kenya" : loc === "Nigeria" ? "🇳🇬 Nigeria" : loc}
            </button>
          ))}
        </div>
      </div>

      {/* Results summary */}
      {!isLoading && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing <span className="font-semibold text-foreground">{filteredProduce.length}</span> listings
            {selectedLocation !== "All Locations" && ` in ${selectedLocation}`}
            {selectedCategory !== "All" && ` · ${selectedCategory}`}
          </span>
          {(searchTerm || selectedCategory !== "All" || selectedLocation !== "Kenya") && (
            <button
              onClick={() => { setSearchTerm(""); setSelectedCategory("All"); setSelectedLocation("Kenya"); }}
              className="text-primary hover:underline flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Reset filters
            </button>
          )}
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 8].map((i) => (
            <Card key={i} className="rounded-2xl overflow-hidden">
              <Skeleton className="h-48 w-full rounded-none" />
              <CardContent className="p-5 space-y-3">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <div className="pt-4 flex justify-between">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredProduce.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProduce.map((item, index) => {
            const isKenya = item.location.toLowerCase().includes("kenya");
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4) }}
              >
                <Card className="rounded-2xl overflow-hidden border-border/50 hover:shadow-xl hover:border-primary/30 transition-all duration-300 group flex flex-col h-full">
                  {/* Image / Emoji area */}
                  <div className="h-44 bg-gradient-to-br from-green-100 via-emerald-50 to-amber-100 relative overflow-hidden flex-shrink-0">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.cropName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl group-hover:scale-110 transition-transform duration-300">
                        {getCropEmoji(item.cropName)}
                      </div>
                    )}
                    {/* Price Badge */}
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-bold text-primary shadow-md">
                      {formatKES(item.pricePerUnit)}<span className="text-muted-foreground font-normal">/{item.unit}</span>
                    </div>
                    {/* Kenya badge */}
                    {isKenya && (
                      <div className="absolute top-3 left-3 bg-primary/90 text-primary-foreground backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                        🇰🇪 Kenya
                      </div>
                    )}
                  </div>

                  <CardContent className="p-5 flex-1 flex flex-col">
                    <div className="mb-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-bold text-foreground leading-tight">{item.cropName}</h3>
                        <Badge variant="secondary" className="text-xs shrink-0 mt-0.5">{getCropCategory(item.cropName)}</Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1 leading-relaxed">
                      {item.description || "Fresh local produce straight from the farm."}
                    </p>

                    <div className="space-y-1.5 mb-5">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4 text-primary shrink-0" />
                        <span className="line-clamp-1">{item.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Scale className="w-4 h-4 text-accent shrink-0" />
                        <span>{item.quantity.toLocaleString()} {item.unit} available</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="w-4 h-4 rounded-full bg-primary/15 flex items-center justify-center text-[10px] shrink-0">👨‍🌾</span>
                        <span className="line-clamp-1 font-medium">{item.farmerName || "Local Farmer"}</span>
                      </div>
                    </div>

                    <Button className="w-full rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 font-semibold group-hover:shadow-md">
                      Contact Farmer
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-3xl border border-border/50">
          <Store className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-bold text-foreground">No produce found</h3>
          <p className="text-muted-foreground mt-2">
            {searchTerm ? `No results for "${searchTerm}"` : "No listings match your filters."}
          </p>
          <Button
            variant="outline"
            className="mt-4 rounded-xl"
            onClick={() => { setSearchTerm(""); setSelectedCategory("All"); setSelectedLocation("All Locations"); }}
          >
            Show All Listings
          </Button>
        </div>
      )}
    </div>
  );
}
