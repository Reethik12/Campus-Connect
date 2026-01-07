import React from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  Calendar,
  Users,
  MapPin,
  Shield,
  ArrowRight,
} from "lucide-react";

/* ================= DATA ================= */

const features = [
  {
    icon: Calendar,
    title: "Discover Verified Events",
    description:
      "Explore hackathons, cultural fests, workshops, and competitions from trusted colleges.",
  },
  {
    icon: Users,
    title: "Campus Networking",
    description:
      "Connect with students from your own college and collaborate across campuses.",
  },
  {
    icon: MapPin,
    title: "Smart Location Access",
    description:
      "Integrated maps help you find venues quickly with accurate directions.",
  },
  {
    icon: Shield,
    title: "Privacy & Control",
    description:
      "Your data stays secure. Visibility is limited to relevant participants only.",
  },
];

const stats = [
  { value: "50+", label: "Partner Colleges" },
  { value: "200+", label: "Events Hosted" },
  { value: "10K+", label: "Students Registered" },
  { value: "95%", label: "User Satisfaction" },
];

/* ================= COMPONENT ================= */

const Landing: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden mt-16">
        <div className="container mx-auto px-4 py-20 lg:py-24">
          <div className="mx-auto max-w-4xl text-center scale-[1.15]">
            <span className="mb-5 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
              Inter-College Event Platform
            </span>

            <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Discover & Participate in{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Campus Events
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              CampusConnect helps students find verified inter-college events,
              register effortlessly, and connect across campuses - all in one
              professional platform.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" variant="hero" asChild>
                <Link to="/signup">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button size="lg" variant="outline" asChild>
                <Link to="/events">Browse Events</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-8xl rounded-2xl border border-border bg-background/60 p-8 text-center backdrop-blur">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Built Specifically for Students
            </h2>
            <p className="mt-4 text-muted-foreground">
              Everything you need to discover, manage, and attend inter-college
              events efficiently.
            </p>
          </div>

          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="h-5 w-5" />
                </div>

                <h3 className="mb-2 text-lg font-semibold">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-border py-12">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <GraduationCap className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">CampusConnect</span>
          </div>

          <p className="text-sm text-muted-foreground">
            © 2026 CampusConnect. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
