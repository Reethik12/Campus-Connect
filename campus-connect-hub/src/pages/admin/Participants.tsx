import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Users, Download, Award } from "lucide-react";
import { format } from "date-fns";
import {
  collection,
  getDocs,
  Timestamp,
  query,
  where,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/* ================= TYPES ================= */

interface Registration {
  id: string;
  eventId: string;
  eventTitle: string;
  userId: string;
  name: string;
  email: string;
  college: string;
  registeredAt: Timestamp;
  certificateIssued?: boolean;
}

interface Event {
  id: string;
  title: string;
  status?: "upcoming" | "ended";
}

/* ================= COMPONENT ================= */

const Participants: React.FC = () => {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("all");
  const [issuing, setIssuing] = useState(false);

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    const fetchData = async () => {
      const eventSnap = await getDocs(collection(db, "events"));
      const eventData = eventSnap.docs.map((doc) => ({
        id: doc.id,
        title: doc.data().title,
        status: doc.data().status ?? "upcoming",
      })) as Event[];

      const regSnap = await getDocs(collection(db, "eventRegistrations"));

      const regData = regSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Registration[];

      setEvents(eventData);
      setRegistrations(regData);
    };

    fetchData();
  }, []);

  /* ================= FILTER ================= */

  const filtered = registrations.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.college.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesEvent =
      selectedEvent === "all" || r.eventId === selectedEvent;

    return matchesSearch && matchesEvent;
  });

  /* ================= ISSUE CERTIFICATES ================= */

  const handleIssueCertificates = async () => {
    if (selectedEvent === "all") {
      alert("Please select a specific event");
      return;
    }

    const ok = confirm(
      "Issue certificates for ALL participants of this event?"
    );
    if (!ok) return;

    setIssuing(true);

    try {
      const q = query(
        collection(db, "eventRegistrations"),
        where("eventId", "==", selectedEvent)
      );

      const snap = await getDocs(q);

      await Promise.all(
        snap.docs.map((d) =>
          updateDoc(doc(db, "eventRegistrations", d.id), {
            certificateIssued: true,
            certificateIssuedAt: serverTimestamp(),
          })
        )
      );

      setRegistrations((prev) =>
        prev.map((r) =>
          r.eventId === selectedEvent
            ? { ...r, certificateIssued: true }
            : r
        )
      );

      alert("Certificates issued successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to issue certificates");
    } finally {
      setIssuing(false);
    }
  };

  /* ================= EXPORT PDF ================= */

  const handleExportPDF = () => {
    if (filtered.length === 0) return;

    const doc = new jsPDF();

    const title =
      selectedEvent === "all"
        ? "Participants"
        : `Participants - ${
            events.find((e) => e.id === selectedEvent)?.title
          }`;

    doc.setFontSize(16);
    doc.text(title, 14, 15);

    autoTable(doc, {
      startY: 25,
      head: [["Name", "Email", "College", "Event", "Date"]],
      body: filtered.map((r) => [
        r.name,
        r.email,
        r.college,
        r.eventTitle,
        r.registeredAt?.toDate
          ? format(r.registeredAt.toDate(), "dd MMM yyyy")
          : "-",
      ]),
    });

    doc.save(`${title}.pdf`);
  };

  /* ================= UI ================= */

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-7xl">

        {/* HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Participants</h1>
            <p className="text-muted-foreground">
              Live student registrations
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleExportPDF}
              disabled={filtered.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>

            <Button
              onClick={handleIssueCertificates}
              disabled={issuing || selectedEvent === "all"}
            >
              <Award className="h-4 w-4 mr-2" />
              Issue Certificates
            </Button>
          </div>
        </div>

        {/* FILTERS */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, email or college..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11"
            />
          </div>

          <Select value={selectedEvent} onValueChange={setSelectedEvent}>
            <SelectTrigger className="h-11 w-full sm:w-[260px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Events</SelectItem>
              {events.map((event) => (
                <SelectItem key={event.id} value={event.id}>
                  {event.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* TABLE */}
        <Card>
          <CardHeader>
            <CardTitle>Participant List</CardTitle>
          </CardHeader>

          <CardContent className="p-0">
            {filtered.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>College</TableHead>
                    <TableHead>Event</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filtered.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.name}</TableCell>
                      <TableCell>{r.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{r.college}</Badge>
                      </TableCell>
                      <TableCell>{r.eventTitle}</TableCell>
                      <TableCell>
                        {r.certificateIssued ? (
                          <Badge className="bg-green-100 text-green-700">
                            Issued
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Pending</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="py-16 text-center text-muted-foreground">
                No participants yet
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
};

export default Participants;
