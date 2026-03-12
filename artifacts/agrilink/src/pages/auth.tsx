import React, { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin, useRegister, RegisterRequestRole } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Leaf, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2, "Name is required"),
  role: z.enum(["farmer", "buyer"] as const),
  phone: z.string().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export function Login() {
  const [, setLocation] = useLocation();
  const { setAuth } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLogin();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      const response = await loginMutation.mutateAsync({ data });
      setAuth(response.token, response.user);
      toast({ title: "Welcome back!", description: "Successfully logged in." });
      setLocation(response.user.role === "farmer" ? "/dashboard" : "/marketplace");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Login failed",
        description: error.message || "Invalid credentials",
      });
    }
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Log in to manage your account">
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" {...form.register("email")} className="h-12 rounded-xl" />
          {form.formState.errors.email && <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>}
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <a href="#" className="text-sm text-primary hover:underline">Forgot password?</a>
          </div>
          <Input id="password" type="password" {...form.register("password")} className="h-12 rounded-xl" />
          {form.formState.errors.password && <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>}
        </div>
        <Button type="submit" className="w-full h-12 text-lg rounded-xl shadow-lg shadow-primary/25" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Log In"}
        </Button>
      </form>
      <div className="mt-6 text-center text-sm text-muted-foreground">
        Don't have an account? <Link href="/register" className="text-primary font-semibold hover:underline">Sign up</Link>
      </div>
    </AuthLayout>
  );
}

export function Register() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const defaultRole = (searchParams.get("role") as "farmer" | "buyer") || "farmer";
  
  const { setAuth } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", name: "", role: defaultRole, phone: "" },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      const response = await registerMutation.mutateAsync({ data: { ...data, role: data.role as RegisterRequestRole } });
      setAuth(response.token, response.user);
      toast({ title: "Account created!", description: "Welcome to AgriLink Africa." });
      setLocation(response.user.role === "farmer" ? "/dashboard" : "/marketplace");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: error.message || "Could not create account",
      });
    }
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join AgriLink Africa today">
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center gap-2 transition-all ${form.watch("role") === "farmer" ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/50 text-muted-foreground"}`}>
            <input type="radio" value="farmer" className="sr-only" {...form.register("role")} />
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center"><Leaf className="w-5 h-5" /></div>
            <span className="font-semibold">I'm a Farmer</span>
          </label>
          <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center gap-2 transition-all ${form.watch("role") === "buyer" ? "border-accent bg-accent/5 text-accent-foreground" : "border-border hover:border-accent/50 text-muted-foreground"}`}>
            <input type="radio" value="buyer" className="sr-only" {...form.register("role")} />
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center"><span className="text-xl">🛒</span></div>
            <span className="font-semibold text-foreground">I'm a Buyer</span>
          </label>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" placeholder="John Doe" {...form.register("name")} className="h-11 rounded-xl" />
          {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" {...form.register("email")} className="h-11 rounded-xl" />
          {form.formState.errors.email && <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number (Optional)</Label>
          <Input id="phone" placeholder="+254..." {...form.register("phone")} className="h-11 rounded-xl" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" {...form.register("password")} className="h-11 rounded-xl" />
          {form.formState.errors.password && <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>}
        </div>

        <Button type="submit" className="w-full h-12 text-lg rounded-xl shadow-lg mt-6" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Create Account"}
        </Button>
      </form>
      <div className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account? <Link href="/login" className="text-primary font-semibold hover:underline">Log in</Link>
      </div>
    </AuthLayout>
  );
}

function AuthLayout({ children, title, subtitle }: { children: React.ReactNode, title: string, subtitle: string }) {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link href="/">
            <div className="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent items-center justify-center shadow-xl shadow-primary/20 mb-6 cursor-pointer">
               <img src={`${import.meta.env.BASE_URL}images/logo-icon.png`} alt="Logo" className="w-10 h-10 object-contain drop-shadow-md" />
            </div>
          </Link>
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">{title}</h1>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>
        <Card className="border-border/50 shadow-xl shadow-black/5 bg-white/50 backdrop-blur-xl">
          <CardContent className="pt-8 px-6 sm:px-8 pb-8">
            {children}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
