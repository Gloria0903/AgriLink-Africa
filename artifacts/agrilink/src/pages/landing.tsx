import React from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sprout, BarChart3, Store, ShieldCheck, ArrowRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)]">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden mb-16 shadow-2xl">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Lush African Farm" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
        </div>
        
        <div className="relative z-10 px-6 py-24 sm:py-32 lg:px-12 max-w-3xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold text-white leading-tight mb-6"
          >
            Empowering <span className="text-accent">African Farmers</span> for a Brighter Future
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-gray-200 mb-10 max-w-2xl"
          >
            Connect directly with buyers, detect crop diseases with AI, and manage your farm's records all in one powerful platform.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap gap-4"
          >
            <Link href="/register">
              <Button size="lg" className="text-lg px-8 h-14 bg-accent hover:bg-accent/90 text-accent-foreground border-none shadow-xl shadow-accent/30 rounded-xl">
                Join as a Farmer
              </Button>
            </Link>
            <Link href="/register?role=buyer">
              <Button size="lg" variant="outline" className="text-lg px-8 h-14 bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 rounded-xl">
                Browse Marketplace
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-12">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-display font-bold text-foreground mb-4 text-gradient">Everything you need to grow</h2>
          <p className="text-muted-foreground text-lg">AgriLink Africa provides small-scale farmers with enterprise-grade tools to increase yield and profits.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: Store,
              title: "Direct Marketplace",
              desc: "Skip the middlemen. List your produce and sell directly to verified buyers at fair market prices.",
              color: "bg-blue-100 text-blue-600"
            },
            {
              icon: Sprout,
              title: "AI Disease Detection",
              desc: "Upload a photo of a sick leaf and our AI will instantly identify the disease and suggest treatments.",
              color: "bg-green-100 text-green-600"
            },
            {
              icon: BarChart3,
              title: "Farm Analytics",
              desc: "Track your expenses, harvest yields, and profits over time to make better farming decisions.",
              color: "bg-amber-100 text-amber-600"
            },
            {
              icon: ShieldCheck,
              title: "Weather Insights",
              desc: "Get hyper-local weather forecasts and farming advice tailored to your region's specific climate.",
              color: "bg-purple-100 text-purple-600"
            }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-card rounded-2xl p-6 shadow-lg shadow-black/5 border border-border/50 hover:shadow-xl hover:border-primary/30 transition-all group"
            >
              <div className={`w-14 h-14 rounded-xl ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="mt-16 bg-primary rounded-3xl p-8 sm:p-16 text-center text-primary-foreground relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-display font-bold mb-6">Ready to transform your farm?</h2>
          <p className="text-primary-foreground/80 text-lg mb-10">Join thousands of farmers across Africa who are using AgriLink to increase their income and secure their future.</p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-primary hover:bg-gray-100 text-lg px-10 h-14 rounded-xl shadow-2xl flex items-center gap-2 mx-auto">
              Get Started for Free <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
