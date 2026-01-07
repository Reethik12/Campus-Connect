import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Users,
  TrendingUp,
  Plus,
  ArrowRight,
  Building,
} from "lucide-react";
import { format } from "date-fns";
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/* ================= TYPES ================= */

interface Event {
  id: string;
  title: string;
  date?: string | Timestamp;
  organizingCollege?: string;
  image?: string;
  currentParticipants?: number;
  maxParticipants?: number;
  status?: "upcoming" | "ended";
}

/* ================= CONSTANTS ================= */

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b";

/* ================= COMPONENT ================= */

const AdminDashboard: React.FC = () => {
  const [totalEvents, setTotalEvents] = useState(0);
  const [totalParticipants, setTotalParticipants] = useState(0);
  const [activeEvents, setActiveEvents] = useState(0);
  const [collegeCount, setCollegeCount] = useState(0);
  const [recentEvents, setRecentEvents] = useState<Event[]>([]);

  /* ================= FETCH STATS ================= */

  useEffect(() => {
    const fetchStats = async () => {
      const snap = await getDocs(collection(db, "events"));

      setTotalEvents(snap.size);

      let participants = 0;
      let active = 0;
      const colleges = new Set<string>();

      snap.forEach((doc) => {
        const d = doc.data();

        participants += d.currentParticipants || 0;

        if (d.status !== "ended") active++;

        if (d.organizingCollege) colleges.add(d.organizingCollege);
      });

      setTotalParticipants(participants);
      setActiveEvents(active);
      setCollegeCount(colleges.size);
    };

    fetchStats();
  }, []);

  /* ================= FETCH RECENT EVENTS ================= */

  useEffect(() => {
    const fetchRecentEvents = async () => {
      const q = query(
        collection(db, "events"),
        orderBy("createdAt", "desc"),
        limit(5)
      );

      const snap = await getDocs(q);

      const data: Event[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Event, "id">),
      }));

      setRecentEvents(data);
    };

    fetchRecentEvents();
  }, []);

  const stats = [
    { icon: Calendar, label: "Total Events", value: totalEvents },
    { icon: Users, label: "Participants", value: totalParticipants },
    { icon: TrendingUp, label: "Active Events", value: activeEvents },
    { icon: Building, label: "Colleges", value: collegeCount },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-10 max-w-6xl">

        {/* HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-muted-foreground">
              Overview of events, participation and activity
            </p>
          </div>

          <Button asChild size="lg">
            <Link to="/admin/events/create" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Event
            </Link>
          </Button>
        </div>

        {/* STATS */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-semibold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* RECENT EVENTS */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Events</CardTitle>
            <Button variant="ghost" asChild>
              <Link to="/admin/events" className="flex items-center gap-2">
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>

          <CardContent className="space-y-4">
            {recentEvents.map((event) => {
              const date =
                event.date instanceof Timestamp
                  ? event.date.toDate()
                  : event.date
                  ? new Date(event.date)
                  : null;

              return (
                <div
                  key={event.id}
                  className="flex items-center justify-between rounded-lg border border-border p-4 hover:bg-secondary/40 transition"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={event.image || FALLBACK_IMAGE}
                      onError={(e) =>
                        ((e.currentTarget as HTMLImageElement).src =
                          FALLBACK_IMAGE)
                      }
                      alt={event.title}
                      className="h-12 w-12 rounded-md object-cover"
                    />
                    <div>
                      <p className="font-medium">{event.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {date ? format(date, "MMM d, yyyy") : "—"} •{" "}
                        {event.organizingCollege || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-medium">
                      {event.currentParticipants || 0} /{" "}
                      {event.maxParticipants || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      participants
                    </p>
                  </div>
                </div>
              );
            })}

            {recentEvents.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No events created yet
              </p>
            )}
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
