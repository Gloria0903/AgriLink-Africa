import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";

// Pages
import Landing from "@/pages/landing";
import { Login, Register } from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import Marketplace from "@/pages/marketplace";
import DiseaseDetection from "@/pages/disease-detection";
import Weather from "@/pages/weather";
import Records from "@/pages/records";
import MyProduce from "@/pages/produce-my";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, allowedRoles }: { component: React.ComponentType; allowedRoles?: string[] }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return <Redirect to="/login" />;

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <div className="text-center py-20 max-w-md mx-auto">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold font-display mb-2">Access Restricted</h2>
        <p className="text-muted-foreground">This page is only available for {allowedRoles.join(" or ")} accounts.</p>
      </div>
    );
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/marketplace" component={Marketplace} />

      <Route path="/dashboard">{() => <ProtectedRoute component={Dashboard} />}</Route>
      <Route path="/disease">{() => <ProtectedRoute component={DiseaseDetection} allowedRoles={["farmer"]} />}</Route>
      <Route path="/weather">{() => <ProtectedRoute component={Weather} allowedRoles={["farmer"]} />}</Route>
      <Route path="/records">{() => <ProtectedRoute component={Records} allowedRoles={["farmer"]} />}</Route>
      <Route path="/produce/my">{() => <ProtectedRoute component={MyProduce} allowedRoles={["farmer"]} />}</Route>
      <Route path="/produce/new">{() => <ProtectedRoute component={MyProduce} allowedRoles={["farmer"]} />}</Route>
      <Route path="/profile">{() => <ProtectedRoute component={Profile} allowedRoles={["farmer"]} />}</Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Layout>
              <Router />
            </Layout>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
