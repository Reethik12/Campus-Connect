import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "@/components/layout/AuthLayout";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { signupWithEmail, loginWithGoogle } from "@/lib/auth";

const Signup: React.FC = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    college: "",
  });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  /* ================= EMAIL SIGNUP ================= */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast({
        title: "Passwords don’t match",
        variant: "destructive",
      });
      return;
    }

    if (!form.college.trim()) {
      toast({
        title: "College required",
        description: "Please enter your college name",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // ✅ CORRECT: 3 ARGUMENTS
      await signupWithEmail(form.email, form.password, {
        name: form.name,
        college: form.college,
        role: "student",
      });

      toast({
        title: "Account created",
        description: "Welcome to CampusConnect 🎉",
      });

      navigate("/student", { replace: true });
    } catch (error: any) {
      toast({
        title: "Signup failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ================= GOOGLE SIGNUP ================= */
  const handleGoogleSignup = async () => {
    if (loading) return;

    setLoading(true);
    try {
      await loginWithGoogle();

      toast({
        title: "Signup successful",
        description: "Welcome to CampusConnect 🎉",
      });

      navigate("/student", { replace: true });
    } catch (error: any) {
      toast({
        title: "Google signup failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join CampusConnect and explore campus events"
    >
      <form onSubmit={handleSubmit} className="space-y-4">

        <div className="space-y-1.5">
          <Label>Full Name</Label>
          <Input
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            required
            className="h-11"
            placeholder="Your full name"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            required
            className="h-11"
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-1.5">
          <Label>College</Label>
          <Input
            type="text"
            value={form.college}
            onChange={(e) => handleChange("college", e.target.value)}
            required
            className="h-11"
            placeholder="Enter your college name"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Password</Label>
          <Input
            type="password"
            value={form.password}
            onChange={(e) => handleChange("password", e.target.value)}
            required
            className="h-11"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Confirm Password</Label>
          <Input
            type="password"
            value={form.confirmPassword}
            onChange={(e) =>
              handleChange("confirmPassword", e.target.value)
            }
            required
            className="h-11"
          />
        </div>

        <Button type="submit" className="h-11 w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create Account
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">OR</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <Button
        variant="outline"
        className="h-11 w-full"
        onClick={handleGoogleSignup}
        disabled={loading}
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Continue with Google
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Signup;
