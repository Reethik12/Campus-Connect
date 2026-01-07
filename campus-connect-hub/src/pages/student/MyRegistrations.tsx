import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  MapPin,
  Download,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  deleteDoc,
  updateDoc,
  increment,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import jsPDF from "jspdf";

/* ================= TYPES ================= */

interface Registration {
  id: string;
  eventId: string;
  certificateIssued?: boolean;
  certificateTemplateUrl?: string;
  name?: string;
}

interface Event {
  id: string;
  title: string;
  category: string;
  organizingCollege: string;
  date: string;
  location: string;
  image?: string;
}

/* ================= COMPONENT ================= */

const MyRegistrations: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<
    { registration: Registration; event: Event }[]
  >([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH MY REGISTRATIONS ================= */

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const q = query(
          collection(db, "eventRegistrations"),
          where("userId", "==", user.uid)
        );

        const regSnap = await getDocs(q);

        const results = await Promise.all(
          regSnap.docs.map(async (regDoc) => {
            const regData = regDoc.data();
            if (!regData.eventId) return null;

            const eventSnap = await getDoc(
              doc(db, "events", regData.eventId)
            );
            if (!eventSnap.exists()) return null;

            return {
              registration: {
                id: regDoc.id,
                eventId: regData.eventId,
                certificateIssued: regData.certificateIssued ?? false,
                certificateTemplateUrl:
                  regData.certificateTemplateUrl ?? "",
                name: regData.name ?? user.name,
              },
              event: {
                id: eventSnap.id,
                ...(eventSnap.data() as Event),
              },
            };
          })
        );

        setItems(results.filter(Boolean) as any);
      } catch (err) {
        console.error("Failed to load registrations", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  /* ================= GENERATE CERTIFICATE ================= */

  const generateCertificate = (
    templateUrl: string,
    studentName: string,
    eventTitle: string
  ) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = templateUrl;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);

      ctx.font = "bold 64px Times New Roman";
      ctx.fillStyle = "#000";
      ctx.textAlign = "center";

      ctx.fillText(
        studentName,
        canvas.width / 2,
        canvas.height / 2 + 20
      );

      const pdf = new jsPDF("landscape", "px", [
        canvas.width,
        canvas.height,
      ]);

      pdf.addImage(
        canvas.toDataURL("image/png"),
        "PNG",
        0,
        0,
        canvas.width,
        canvas.height
      );

      pdf.save(`${eventTitle}-Certificate.pdf`);
    };
  };

  /* ================= CANCEL REGISTRATION ================= */

  const cancelRegistration = async (
    registrationId: string,
    eventId: string
  ) => {
    const ok = confirm("Cancel this registration?");
    if (!ok) return;

    try {
      await deleteDoc(doc(db, "eventRegistrations", registrationId));
      await updateDoc(doc(db, "events", eventId), {
        currentParticipants: increment(-1),
      });

      setItems((prev) =>
        prev.filter((i) => i.registration.id !== registrationId)
      );
    } catch (err) {
      console.error("Cancel failed", err);
      alert("Unable to cancel registration");
    }
  };

  /* ================= UI ================= */

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-16 text-center text-muted-foreground">
          Loading registrations...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">My Registrations</h1>

        {items.length > 0 ? (
          <div className="space-y-4">
            {items.map(({ registration, event }) => (
              <Card key={registration.id}>
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {event.image && (
                      <img
                        src={event.image}
                        alt={event.title}
                        className="h-40 w-full sm:w-48 object-cover rounded"
                      />
                    )}

                    <div className="flex-1 space-y-3">
                      <div className="flex flex-wrap justify-between gap-4">
                        <div>
                          <div className="flex gap-2 mb-2">
                            <Badge variant="outline">{event.category}</Badge>
                            <Badge className="bg-success/10 text-success">
                              Registered
                            </Badge>
                          </div>
                          <h3 className="text-lg font-semibold">
                            {event.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {event.organizingCollege}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          {registration.certificateIssued &&
                          registration.certificateTemplateUrl ? (
                            <Button
                              size="sm"
                              className="gap-2"
                              onClick={() =>
                                generateCertificate(
                                  registration.certificateTemplateUrl!,
                                  registration.name || "Student",
                                  event.title
                                )
                              }
                            >
                              <Download className="h-4 w-4" />
                              Download Certificate
                            </Button>
                          ) : (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled
                                className="gap-2"
                              >
                                <Download className="h-4 w-4" />
                                Certificate
                              </Button>
                              <span className="text-xs text-muted-foreground">
                                Available after event completion
                              </span>
                            </>
                          )}
                        </div>

                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            cancelRegistration(
                              registration.id,
                              event.id
                            )
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(event.date), "MMM d, yyyy")}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {event.location}
                        </div>
                        <Link
                          to={`/student/events/${event.id}`}
                          className="flex items-center gap-2 text-primary"
                        >
                          <ExternalLink className="h-4 w-4" />
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-16 text-center">
              <h3 className="text-lg font-medium">
                No registrations yet
              </h3>
              <Button className="mt-4" asChild>
                <Link to="/student/events">Browse Events</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyRegistrations;
