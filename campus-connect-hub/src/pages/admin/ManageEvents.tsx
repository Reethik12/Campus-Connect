import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Users,
  Eye,
  Ban,
} from "lucide-react";
import { format } from "date-fns";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp,
  query,
  where,
  Timestamp,
  getDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/* ================= TYPES ================= */

interface Event {
  id: string;
  title: string;
  organizingCollege: string;
  category: string;
  date: string | Timestamp;
  image?: string;
  maxParticipants: number;
  currentParticipants: number;
  status?: "upcoming" | "ended";
}

/* ================= CONSTANT ================= */

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b";

/* ================= COMPONENT ================= */

const ManageEvents: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  /* ================= FETCH EVENTS ================= */

  useEffect(() => {
    const fetchEvents = async () => {
      const snap = await getDocs(collection(db, "events"));

      const data: Event[] = snap.docs.map((d) => ({
        id: d.id,
        status: d.data().status ?? "upcoming",
        ...(d.data() as Omit<Event, "id">),
      }));

      setEvents(data);
    };

    fetchEvents();
  }, []);

  /* ================= DELETE EVENT ================= */

  const handleDelete = async (eventId: string) => {
    const ok = confirm(
      "Are you sure?\nThis will delete the event and all its participants."
    );
    if (!ok) return;

    await deleteDoc(doc(db, "events", eventId));

    const q = query(
      collection(db, "eventRegistrations"),
      where("eventId", "==", eventId)
    );

    const snap = await getDocs(q);
    await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));

    setEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  /* ================= END EVENT + ISSUE CERTIFICATES ================= */

  const handleEndEvent = async (eventId: string) => {
    const ok = confirm("End this event and issue certificates?");
    if (!ok) return;

    try {
      // 1️⃣ Fetch event
      const eventRef = doc(db, "events", eventId);
      const eventSnap = await getDoc(eventRef);

      if (!eventSnap.exists()) {
        alert("Event not found");
        return;
      }

      const eventData = eventSnap.data();
      const certificateTemplateUrl = eventData.certificateTemplateUrl;

      if (!certificateTemplateUrl) {
        alert("Certificate template not uploaded for this event");
        return;
      }

      // 2️⃣ End event + ENABLE CERTIFICATES ✅
      await updateDoc(eventRef, {
        status: "ended",
        certificateEnabled: true, // 🔥 REQUIRED FOR STUDENT SIDE
        endedAt: serverTimestamp(),
      });

      // 3️⃣ Fetch registrations
      const regQuery = query(
        collection(db, "eventRegistrations"),
        where("eventId", "==", eventId)
      );

      const regSnap = await getDocs(regQuery);

      // 4️⃣ Issue certificates
      const updates = regSnap.docs.map((docSnap) =>
        updateDoc(docSnap.ref, {
          certificateIssued: true,
          certificateTemplateUrl,
          certificateIssuedAt: serverTimestamp(),
        })
      );

      await Promise.all(updates);

      // 5️⃣ Update UI
      setEvents((prev) =>
        prev.map((e) =>
          e.id === eventId ? { ...e, status: "ended" } : e
        )
      );

      alert("Event ended & certificates issued successfully ✅");
    } catch (err) {
      console.error(err);
      alert("Failed to end event");
    }
  };

  /* ================= FILTER ================= */

  const filteredEvents = events.filter((e) =>
    `${e.title} ${e.organizingCollege}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-7xl">

        {/* HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Manage Events</h1>
            <p className="text-muted-foreground">
              Create, edit and monitor all published events
            </p>
          </div>

          <Button asChild size="lg">
            <Link to="/admin/events/create" className="gap-2">
              <Plus className="h-4 w-4" />
              Create Event
            </Link>
          </Button>
        </div>

        {/* SEARCH */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by event or college..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11"
          />
        </div>

        {/* TABLE */}
        <Card>
          <CardHeader>
            <CardTitle>All Events</CardTitle>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Participants</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredEvents.map((event) => {
                  const isEnded = event.status === "ended";

                  const eventDate =
                    event.date instanceof Timestamp
                      ? event.date.toDate()
                      : new Date(event.date);

                  return (
                    <TableRow key={event.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={event.image || FALLBACK_IMAGE}
                            onError={(e) =>
                              ((e.currentTarget as HTMLImageElement).src =
                                FALLBACK_IMAGE)
                            }
                            className={`h-10 w-10 rounded-md object-cover ${
                              isEnded ? "opacity-40" : ""
                            }`}
                          />
                          <div>
                            <p className="font-medium">{event.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {event.organizingCollege}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        {format(eventDate, "MMM d, yyyy")}
                      </TableCell>

                      <TableCell>
                        <Badge variant="outline">
                          {event.category}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        {event.currentParticipants} /{" "}
                        {event.maxParticipants}
                      </TableCell>

                      <TableCell>
                        <Badge
                          className={
                            isEnded
                              ? "bg-red-100 text-red-700 border-red-200"
                              : "bg-green-100 text-green-700 border-green-200"
                          }
                        >
                          {isEnded ? "Ended" : "Upcoming"}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() =>
                                navigate(`/admin/events/${event.id}`)
                              }
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                navigate(`/admin/events/edit/${event.id}`)
                              }
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                navigate(
                                  `/admin/participants?event=${event.id}`
                                )
                              }
                            >
                              <Users className="h-4 w-4 mr-2" />
                              Participants
                            </DropdownMenuItem>

                            {!isEnded && (
                              <DropdownMenuItem
                                onClick={() => handleEndEvent(event.id)}
                                className="text-orange-600"
                              >
                                <Ban className="h-4 w-4 mr-2" />
                                End Event
                              </DropdownMenuItem>
                            )}

                            <DropdownMenuItem
                              onClick={() => handleDelete(event.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {filteredEvents.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-10 text-center text-muted-foreground"
                    >
                      No events found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ManageEvents;
