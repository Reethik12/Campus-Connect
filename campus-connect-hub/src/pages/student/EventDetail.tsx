import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft, MapPin, Users } from "lucide-react";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
  updateDoc,
  increment,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/* ================= TYPES ================= */

interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  organizingCollege: string;

  eventDate: string;
  eventTime: string;
  registrationDeadline: string;

  location: string;
  address: string;
  mapLocation?: { lat: number; lng: number };

  brochureUrl?: string;

  maxParticipants: number;
  currentParticipants: number;
  status?: "upcoming" | "ended";
}

interface Participant {
  name: string;
}

/* ================= COMPONENT ================= */

const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState<Event | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [college, setCollege] = useState(user?.college || "");

  /* ================= FETCH EVENT ================= */

  useEffect(() => {
    if (!id) return;

    const fetchEvent = async () => {
      const snap = await getDoc(doc(db, "events", id));
      if (snap.exists()) {
        const d = snap.data();
        setEvent({
          id: snap.id,
          title: d.title || "",
          description: d.description || "",
          category: d.category || "General",
          organizingCollege: d.organizingCollege || "",
          eventDate: d.eventDate || "",
          eventTime: d.eventTime || "",
          registrationDeadline: d.registrationDeadline || "",
          location: d.location || "",
          address: d.address || "",
          mapLocation: d.mapLocation,
          brochureUrl: d.brochureUrl || "",
          maxParticipants: d.maxParticipants || 0,
          currentParticipants: d.currentParticipants || 0,
          status: d.status || "upcoming",
        });
      }
      setLoading(false);
    };

    fetchEvent();
  }, [id]);

  /* ================= CHECK REGISTRATION ================= */

  useEffect(() => {
    if (!user?.uid || !id) return;
    const check = async () => {
      const q = query(
        collection(db, "eventRegistrations"),
        where("eventId", "==", id),
        where("userId", "==", user.uid)
      );
      const snap = await getDocs(q);
      setIsRegistered(!snap.empty);
    };
    check();
  }, [user?.uid, id]);

  /* ================= SAME COLLEGE PARTICIPANTS ================= */

  useEffect(() => {
    if (!user?.college || !id) return;
    const fetchParticipants = async () => {
      const q = query(
        collection(db, "eventRegistrations"),
        where("eventId", "==", id),
        where("college", "==", user.college)
      );
      const snap = await getDocs(q);
      setParticipants(
        snap.docs.map((d) => ({ name: d.data().name || "Student" }))
      );
    };
    fetchParticipants();
  }, [user?.college, id]);

  /* ================= REGISTER ================= */

  const handleSubmit = async () => {
    if (!event || !user) return;
    setSaving(true);
    try {
      await addDoc(collection(db, "eventRegistrations"), {
        eventId: event.id,
        eventTitle: event.title,
        userId: user.uid,
        name,
        email,
        college,
        registeredAt: serverTimestamp(),
      });

      await updateDoc(doc(db, "events", event.id), {
        currentParticipants: increment(1),
      });

      setEvent({
        ...event,
        currentParticipants: event.currentParticipants + 1,
      });

      setIsRegistered(true);
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  /* ================= UI ================= */

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center text-muted-foreground">
          Loading event…
        </div>
      </DashboardLayout>
    );
  }

  if (!event) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center">Event not found</div>
      </DashboardLayout>
    );
  }

  const isEnded = event.status === "ended";
  const isFull = event.currentParticipants >= event.maxParticipants;
  const percentage =
    event.maxParticipants > 0
      ? (event.currentParticipants / event.maxParticipants) * 100
      : 0;

  return (
    <DashboardLayout>
      <div className="max-w-4xl space-y-8">

        <Button variant="ghost" onClick={() => navigate("/student/events")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        {/* BROCHURE */}
        {event.brochureUrl && (
          <>
            <img
              src={event.brochureUrl}
              className="w-full rounded-xl cursor-zoom-in"
              onClick={() => setShowPreview(true)}
            />
            {showPreview && (
              <div
                className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
                onClick={() => setShowPreview(false)}
              >
                <img
                  src={event.brochureUrl}
                  className="max-w-[90vw] max-h-[90vh] rounded-lg"
                />
              </div>
            )}
          </>
        )}

        <Badge>{event.category}</Badge>
        <h1 className="text-3xl font-semibold">{event.title}</h1>
        <p className="text-muted-foreground">
          Organized by {event.organizingCollege}
        </p>
        <p>{event.description}</p>

        {/* VENUE */}
        <Card>
          <CardHeader>
            <CardTitle>Venue Details</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4" /> {event.location}
            </p>
            <p className="text-sm text-muted-foreground">{event.address}</p>

            {(event.mapLocation || event.address) && (
              <iframe
                className="w-full h-72 rounded-lg mt-4"
                loading="lazy"
                src={
                  event.mapLocation
                    ? `https://www.google.com/maps?q=${event.mapLocation.lat},${event.mapLocation.lng}&output=embed`
                    : `https://www.google.com/maps?q=${encodeURIComponent(
                        event.address
                      )}&output=embed`
                }
              />
            )}
          </CardContent>
        </Card>

        {/* REGISTRATION */}
        <Card>
          <CardHeader>
            <CardTitle>Registration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4" />
              {event.currentParticipants}/{event.maxParticipants} registered
            </div>

            <div className="h-2 bg-secondary rounded-full">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: `${percentage}%` }}
              />
            </div>

            <Separator />

            {isEnded && (
              <p className="text-center text-red-600">
                🚫 This event has ended
              </p>
            )}

            {!isEnded && isRegistered && (
              <p className="text-green-600 text-center">
                ✅ You are already registered
              </p>
            )}

            {!isEnded && !isRegistered && !isFull && !showForm && (
              <Button className="w-full" onClick={() => setShowForm(true)}>
                Register for Event
              </Button>
            )}

            {showForm && (
              <div className="space-y-3">
                <Input value={name} onChange={(e) => setName(e.target.value)} />
                <Input value={email} onChange={(e) => setEmail(e.target.value)} />
                <Input value={college} onChange={(e) => setCollege(e.target.value)} />
                <Button className="w-full" disabled={saving} onClick={handleSubmit}>
                  {saving ? "Submitting…" : "Submit Registration"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* SAME COLLEGE */}
        <Card>
          <CardHeader>
            <CardTitle>Participants from {user?.college}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {participants.length === 0 && (
              <p className="text-center text-muted-foreground">
                No students from your college yet
              </p>
            )}
            {participants.map((p, i) => (
              <div key={i} className="border rounded-md p-3">
                {p.name}
              </div>
            ))}
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
};

export default EventDetail;
