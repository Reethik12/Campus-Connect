import React, { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "@/components/layout/AuthLayout";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { loginWithEmail, loginWithGoogle } from "@/lib/auth";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<"student" | "admin">("student");
  const [loading, setLoading] = useState(false);

  const { toast } = useToast();

  /* ================= EMAIL LOGIN ================= */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    try {
      await loginWithEmail(email, password);

      toast({
        title: "Login successful",
        description: `Logged in as ${activeTab}`,
      });

      // ❌ DO NOT navigate here
      // ✅ AuthContext will redirect automatically
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ================= GOOGLE LOGIN ================= */
  const handleGoogleLogin = async () => {
    if (loading) return;

    setLoading(true);
    try {
      await loginWithGoogle();

      toast({
        title: "Login successful",
        description: "Signed in with Google",
      });

      // ❌ DO NOT navigate here
    } catch (error: any) {
      toast({
        title: "Google login failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to CampusConnect"
    >
      {/* ROLE SWITCH */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "student" | "admin")}
        className="mb-6"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="student">Student</TabsTrigger>
          <TabsTrigger value="admin">Admin</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-11"
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Password</Label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="h-11"
            placeholder="••••••••"
          />
        </div>

        <Button type="submit" className="h-11 w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Sign in as {activeTab === "admin" ? "Admin" : "Student"}
        </Button>
      </form>

      {/* DIVIDER */}
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">OR</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      {/* GOOGLE */}
      <Button
        variant="outline"
        className="h-11 w-full"
        onClick={handleGoogleLogin}
        disabled={loading}
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Continue with Google
      </Button>

      {/* FOOTER */}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don’t have an account?{" "}
        <Link to="/signup" className="font-medium text-primary hover:underline">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
