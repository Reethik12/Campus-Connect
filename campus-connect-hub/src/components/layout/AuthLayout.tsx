import React from "react";
import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";

const AuthLayout = ({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Subtle background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />

      <div className="relative flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <Link
            to="/"
            className="mb-8 flex items-center justify-center gap-2 text-foreground"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <GraduationCap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold">CampusConnect</span>
          </Link>

          {/* Card */}
          <div className="rounded-2xl border border-border bg-card shadow-xl animate-scale-in">
            <div className="border-b border-border px-6 py-5 text-center">
              <h1 className="text-2xl font-semibold">{title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            </div>

            <div className="px-6 py-6">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
