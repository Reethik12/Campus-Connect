import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import EventCard from "@/components/events/EventCard";
import { useAuth } from "@/contexts/AuthContext";
import {
  Calendar,
  FileText,
  Users,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/* ---------------- TYPES ---------------- */
interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  organizingCollege: string;
  date: string;
  time: string;
  location: string;
  image: string;
  maxParticipants: number;
  currentParticipants: number;
  isClosed: boolean;
  status?: "upcoming" | "ended";
}

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b";

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();

  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [registeredEvents, setRegisteredEvents] = useState(0);
  const [certificatesEarned, setCertificatesEarned] = useState(0);
  const [eventsAttended, setEventsAttended] = useState(0);
  const [thisMonth, setThisMonth] = useState(0);

  useEffect(() => {
    if (!user?.uid) return;

    const fetchData = async () => {
      /* ================= EVENTS ================= */
      const eventSnap = await getDocs(collection(db, "events"));
      const now = new Date();
      const upcoming: Event[] = [];

      eventSnap.docs.forEach((docSnap) => {
        const d = docSnap.data();

        const rawDate = d.eventDate ?? d.date;
        let eventDate: Date | null = null;

        if (rawDate instanceof Timestamp) {
          eventDate = rawDate.toDate();
        } else if (typeof rawDate === "string") {
          const parsed = new Date(rawDate);
          if (!isNaN(parsed.getTime())) eventDate = parsed;
        }

        if (!eventDate) return;

        const max = d.maxParticipants || 0;
        const current = d.currentParticipants || 0;
        const status = d.status ?? "upcoming";

        upcoming.push({
          id: docSnap.id,
          title: d.title || "",
          description: d.description || "",
          category: d.category || "General",
          organizingCollege: d.organizingCollege || "",
          date: eventDate.toISOString(),
          time: d.time || "",
          location: d.location || "",
          image: d.image || DEFAULT_IMAGE,
          maxParticipants: max,
          currentParticipants: current,
          isClosed:
            status === "ended" || (max > 0 && current >= max),
          status,
        });
      });

      setUpcomingEvents(upcoming.slice(0, 3));

      /* ================= REGISTRATIONS ================= */
      const regSnap = await getDocs(
        query(
          collection(db, "eventRegistrations"),
          where("userId", "==", user.uid)
        )
      );
      setRegisteredEvents(regSnap.size);

      /* ================= CERTIFICATES ================= */
      const certSnap = await getDocs(
        query(
          collection(db, "eventRegistrations"),
          where("userId", "==", user.uid),
          where("certificateIssued", "==", true)
        )
      );
      setCertificatesEarned(certSnap.size);

      /* ================= ATTENDED + MONTH ================= */
      let attendCount = 0;
      let monthCount = 0;
      const nowDate = new Date();

      regSnap.docs.forEach((doc) => {
        const d = doc.data();

        if (d.attended === true) attendCount++;

        if (d.registeredAt instanceof Timestamp) {
          const dt = d.registeredAt.toDate();
          if (
            dt.getMonth() === nowDate.getMonth() &&
            dt.getFullYear() === nowDate.getFullYear()
          ) {
            monthCount++;
          }
        }
      });

      setEventsAttended(attendCount);
      setThisMonth(monthCount);
    };

    fetchData();
  }, [user?.uid]);

  const stats = [
    { label: "Registered Events", value: registeredEvents, icon: Calendar },
    { label: "Certificates Earned", value: certificatesEarned, icon: FileText },
    { label: "Events Attended", value: eventsAttended, icon: Users },
    { label: "This Month", value: thisMonth, icon: TrendingUp },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-10">

        {/* HEADER */}
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold">
            Welcome back, {user?.name || "Student"}
          </h1>
          <p className="text-muted-foreground">
            Here’s a real-time overview of your activity.
          </p>
        </div>

        {/* STATS */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-3xl font-semibold">
                    {stat.value}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <stat.icon className="h-6 w-6" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* UPCOMING EVENTS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Upcoming Events</h2>
            <Button variant="ghost" asChild>
              <Link to="/student/events" className="flex items-center gap-2">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {upcomingEvents.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                No upcoming events yet.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((event) => {
                const ended = event.status === "ended";

                return (
                  <div
                    key={event.id}
                    className={
                      ended
                        ? "opacity-50 pointer-events-none grayscale"
                        : ""
                    }
                  >
                    <EventCard
                      event={{
                        ...event,
                        address: event.location,
                        coordinates: { lat: 0, lng: 0 },
                        registrationDeadline: event.date,
                        formFields: [],
                      }}
                    />

                    {ended && (
                      <p className="mt-2 text-center text-sm font-medium text-destructive">
                        Event Ended
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
