import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  Users,
  Building,
  ArrowLeft,
} from "lucide-react";
import { doc, getDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { format } from "date-fns";

/* ================= TYPES ================= */

interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  organizingCollege: string;
  date: string;
  time: string;
  location: string;
  maxParticipants: number;
  currentParticipants: number;
}

/* ================= COMPONENT ================= */

const AdminEventView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH EVENT ================= */

  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) return;

      const snap = await getDoc(doc(db, "events", id));
      if (!snap.exists()) {
        navigate("/admin/events");
        return;
      }

      const data = snap.data();

      // 🔥 REAL PARTICIPANT COUNT
      const regSnap = await getDocs(
        query(collection(db, "eventRegistrations"), where("eventId", "==", id))
      );

      setEvent({
        id: snap.id,
        ...data,
        currentParticipants: regSnap.size,
      } as Event);

      setLoading(false);
    };

    fetchEvent();
  }, [id, navigate]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center text-muted-foreground">
          Loading event...
        </div>
      </DashboardLayout>
    );
  }

  if (!event) return null;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">

        <Button variant="ghost" onClick={() => navigate("/admin/events")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Events
        </Button>

        <div>
          <Badge className="mb-2">{event.category}</Badge>
          <h1 className="text-3xl font-semibold">{event.title}</h1>
          <p className="text-muted-foreground">
            {event.organizingCollege}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Event Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">

            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-primary" />
              {format(new Date(event.date), "MMMM d, yyyy")}
            </div>

            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary" />
              {event.time}
            </div>

            <div className="flex items-center gap-3">
              <Building className="h-5 w-5 text-primary" />
              {event.location}
            </div>

            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-primary" />
              {event.currentParticipants} / {event.maxParticipants}
            </div>

          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              {event.description}
            </p>
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
};

export default AdminEventView;
