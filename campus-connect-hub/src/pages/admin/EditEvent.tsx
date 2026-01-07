import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LocationPicker from "@/components/maps/LocationPicker";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { ArrowLeft, Loader2 } from "lucide-react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

/* ================= TYPES ================= */

type EventType = "free" | "paid";
type RegistrationType = "internal" | "google_form";

interface EventForm {
  title: string;
  description: string;
  category: string;
  organizingCollege: string;

  date: string;
  time: string;
  registrationDeadline: string;

  location: string;
  address: string;
  mapLocation: { lat: number; lng: number } | null;

  maxParticipants: number;
  currentParticipants: number;

  eventType: EventType;
  registrationType: RegistrationType;
  googleFormLink?: string | null;
}

/* ================= COMPONENT ================= */

const EditEvent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [form, setForm] = useState<EventForm | null>(null);
  const [saving, setSaving] = useState(false);

  /* ================= FETCH EVENT ================= */

  useEffect(() => {
    if (!id) return;

    const fetchEvent = async () => {
      const snap = await getDoc(doc(db, "events", id));
      if (!snap.exists()) {
        navigate("/admin/events");
        return;
      }

      setForm(snap.data() as EventForm);
    };

    fetchEvent();
  }, [id, navigate]);

  const handleChange = (key: keyof EventForm, value: any) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  /* ================= SAVE ================= */

  const handleSave = async () => {
    if (!form || !id) return;

    setSaving(true);
    try {
      await updateDoc(doc(db, "events", id), {
        ...form,
        maxParticipants: Number(form.maxParticipants),
      });

      navigate("/admin/events");
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center text-muted-foreground">
          Loading event…
        </div>
      </DashboardLayout>
    );
  }

  /* ================= UI ================= */

  return (
    <DashboardLayout>
      <div className="max-w-4xl space-y-6">

        <Button variant="ghost" onClick={() => navigate("/admin/events")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Edit Event</CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">

            <div>
              <Label>Event Title</Label>
              <Input
                value={form.title}
                onChange={(e) => handleChange("title", e.target.value)}
              />
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                rows={4}
                value={form.description}
                onChange={(e) =>
                  handleChange("description", e.target.value)
                }
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    handleChange("date", e.target.value)
                  }
                />
              </div>

              <div>
                <Label>Time</Label>
                <Input
                  type="time"
                  value={form.time}
                  onChange={(e) =>
                    handleChange("time", e.target.value)
                  }
                />
              </div>
            </div>

            <div>
              <Label>Registration Deadline</Label>
              <Input
                type="date"
                value={form.registrationDeadline}
                onChange={(e) =>
                  handleChange("registrationDeadline", e.target.value)
                }
              />
            </div>

            <div>
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) =>
                  handleChange("category", v)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Cultural">Cultural</SelectItem>
                  <SelectItem value="Sports">Sports</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                  <SelectItem value="Academic">Academic</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Organizing College</Label>
              <Input
                value={form.organizingCollege}
                onChange={(e) =>
                  handleChange("organizingCollege", e.target.value)
                }
              />
            </div>

            <div>
              <Label>Venue Name</Label>
              <Input
                value={form.location}
                onChange={(e) =>
                  handleChange("location", e.target.value)
                }
              />
            </div>

            <div>
              <Label>Full Address</Label>
              <Textarea
                rows={2}
                value={form.address}
                onChange={(e) =>
                  handleChange("address", e.target.value)
                }
              />
            </div>

            <div>
              <Label>Select Location on Map</Label>
              <LocationPicker
                onSelect={(lat, lng) =>
                  handleChange("mapLocation", { lat, lng })
                }
                initialLocation={form.mapLocation || undefined}
              />
            </div>

            <div>
              <Label>Max Participants</Label>
              <Input
                type="number"
                value={form.maxParticipants}
                onChange={(e) =>
                  handleChange("maxParticipants", e.target.value)
                }
              />
            </div>

            <div>
              <Label>Event Type</Label>
              <Select
                value={form.eventType}
                onValueChange={(v) =>
                  handleChange("eventType", v)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Registration Type</Label>
              <Select
                value={form.registrationType}
                onValueChange={(v) =>
                  handleChange("registrationType", v)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="internal">Internal</SelectItem>
                  <SelectItem value="google_form">
                    Google Form
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {form.registrationType === "google_form" && (
              <div>
                <Label>Google Form Link</Label>
                <Input
                  value={form.googleFormLink || ""}
                  onChange={(e) =>
                    handleChange("googleFormLink", e.target.value)
                  }
                />
              </div>
            )}

            <Button
              className="w-full"
              onClick={handleSave}
              disabled={saving}
            >
              {saving && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>

          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default EditEvent;