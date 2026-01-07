import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import EventCard from "@/components/events/EventCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, CalendarDays } from "lucide-react";
import { collection, getDocs, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { categories } from "@/lib/mockData";

/* 🔹 INTERNAL SAFE EVENT TYPE */
interface EventInternal {
  id: string;
  title: string;
  description: string;
  category: string;
  organizingCollege: string;

  date: Date;
  time: string;
  location: string;
  image: string;

  maxParticipants: number;
  currentParticipants: number;

  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };

  registrationDeadline: Date;
  formFields: any[];

  status?: "upcoming" | "ended"; // ✅ IMPORTANT
}

const Events: React.FC = () => {
  const [events, setEvents] = useState<EventInternal[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  /* 🔹 Fetch events */
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const snapshot = await getDocs(collection(db, "events"));

        const data: EventInternal[] = snapshot.docs.map((doc) => {
          const d = doc.data();

          const parseDate = (value: any): Date => {
            if (!value) return new Date();
            if (value instanceof Timestamp) return value.toDate();
            const parsed = new Date(value);
            return isNaN(parsed.getTime()) ? new Date() : parsed;
          };

          return {
            id: doc.id,
            title: d.title || "",
            description: d.description || "",
            category: d.category || "General",
            organizingCollege: d.organizingCollege || "",

            date: parseDate(d.date),
            time: d.time || "",
            location: d.location || "",
            image:
              d.image ||
              "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b",

            maxParticipants: d.maxParticipants || 0,
            currentParticipants: d.currentParticipants || 0,

            address: d.address || d.location || "",
            coordinates: d.coordinates || { lat: 0, lng: 0 },

            registrationDeadline: parseDate(
              d.registrationDeadline || d.date
            ),
            formFields: d.formFields || [],

            status: d.status || "upcoming", // ✅ IMPORTANT
          };
        });

        setEvents(data);
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  /* 🔹 Filtering */
  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.organizingCollege
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || event.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold sm:text-3xl">Events</h1>
            <p className="text-muted-foreground">
              Discover and participate in inter-college events
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="h-4 w-4" />
            {filteredEvents.length} events available
          </div>
        </div>

        {/* Search */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by title, college, or keyword"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 pl-10"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Filter:</span>
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Badge
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              className="cursor-pointer px-4 py-1.5 text-sm"
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Badge>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center text-muted-foreground">
            Loading events…
          </div>
        )}

        {/* Events */}
        {!loading && filteredEvents.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => {
              const isEnded = event.status === "ended";

              return (
                <div
                  key={event.id}
                  className={
                    isEnded
                      ? "opacity-50 pointer-events-none grayscale"
                      : ""
                  }
                >
                  <EventCard
                    event={{
                      ...event,
                      date: event.date.toISOString(),
                      registrationDeadline:
                        event.registrationDeadline.toISOString(),
                    }}
                  />

                  {isEnded && (
                    <p className="mt-2 text-center text-sm font-medium text-destructive">
                      Event Ended
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Empty */}
        {!loading && filteredEvents.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="mb-4 h-10 w-10 text-muted-foreground" />
            <h3 className="text-lg font-medium">No events found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try changing your search or category
            </p>

            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
            >
              Reset filters
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Events;
