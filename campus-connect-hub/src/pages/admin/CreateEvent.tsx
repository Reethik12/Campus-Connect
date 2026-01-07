import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { categories } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2 } from "lucide-react";

import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";

/* ================= TYPES ================= */
type EventType = "free" | "paid";
type RegistrationType = "internal" | "google";

/* ================= COMPONENT ================= */
const CreateEvent: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [brochure, setBrochure] = useState<File | null>(null);
  const [certificate, setCertificate] = useState<File | null>(null);

  const [mapLocation, setMapLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    organizingCollege: "",

    eventDate: "",
    registrationDeadline: "",
    eventTime: "",

    location: "",
    address: "",
    maxParticipants: "",

    eventType: "free" as EventType,
    registrationType: "internal" as RegistrationType,
    googleFormLink: "",
  });

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mapLocation) {
      toast({
        title: "Location required",
        description: "Please select event location on map",
        variant: "destructive",
      });
      return;
    }

    if (form.registrationType === "google" && !form.googleFormLink) {
      toast({
        title: "Google Form required",
        description: "Please paste Google Form link",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      let imageUrl: string | null = null;
      let certificateUrl: string | null = null;

      /* 🔹 Upload brochure image */
      if (brochure) {
        const brochureRef = ref(
          storage,
          `event-brochures/${Date.now()}-${brochure.name}`
        );
        await uploadBytes(brochureRef, brochure);
        imageUrl = await getDownloadURL(brochureRef);
      }

      /* 🔹 Upload certificate template */
      if (certificate) {
        const certRef = ref(
          storage,
          `certificate-templates/${Date.now()}-${certificate.name}`
        );
        await uploadBytes(certRef, certificate);
        certificateUrl = await getDownloadURL(certRef);
      }

      await addDoc(collection(db, "events"), {
        title: form.title,
        description: form.description,
        category: form.category,
        organizingCollege: form.organizingCollege,

        date: form.eventDate,                 // ✅ used everywhere
        eventTime: form.eventTime,
        registrationDeadline: form.registrationDeadline,

        location: form.location,
        address: form.address,
        coordinates: mapLocation,

        maxParticipants: Number(form.maxParticipants),
        currentParticipants: 0,

        eventType: form.eventType,
        isPaidEvent: form.eventType === "paid",

        registrationType: form.registrationType,
        googleFormLink:
          form.registrationType === "google"
            ? form.googleFormLink
            : null,

        image: imageUrl,                      // ✅ IMPORTANT FIX
        certificateTemplateUrl: certificateUrl,
        certificateEnabled: !!certificateUrl,

        createdAt: serverTimestamp(),
      });

      toast({
        title: "Event created successfully",
        description: "Event is now live for students",
      });

      navigate("/admin/events");
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "Failed to create event",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate("/admin/events")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <h1 className="text-3xl font-bold">Create Event</h1>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* BASIC INFO */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Event Title"
                required
                value={form.title}
                onChange={(e) => handleChange("title", e.target.value)}
              />

              <Textarea
                placeholder="Event Description"
                required
                value={form.description}
                onChange={(e) =>
                  handleChange("description", e.target.value)
                }
              />

              <Select
                value={form.category}
                onValueChange={(v) => handleChange("category", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.filter(c => c !== "All").map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                placeholder="Organizing College"
                required
                value={form.organizingCollege}
                onChange={(e) =>
                  handleChange("organizingCollege", e.target.value)
                }
              />
            </CardContent>
          </Card>

          {/* DATE & TIME */}
          <Card>
            <CardHeader>
              <CardTitle>Date & Time</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                type="date"
                required
                value={form.eventDate}
                onChange={(e) =>
                  handleChange("eventDate", e.target.value)
                }
              />
              <Input
                type="time"
                required
                value={form.eventTime}
                onChange={(e) =>
                  handleChange("eventTime", e.target.value)
                }
              />
              <Input
                type="date"
                required
                value={form.registrationDeadline}
                onChange={(e) =>
                  handleChange("registrationDeadline", e.target.value)
                }
              />
            </CardContent>
          </Card>

          {/* LOCATION */}
          <Card>
            <CardHeader>
              <CardTitle>Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Venue Name"
                required
                value={form.location}
                onChange={(e) =>
                  handleChange("location", e.target.value)
                }
              />
              <Input
                placeholder="Full Address"
                required
                value={form.address}
                onChange={(e) =>
                  handleChange("address", e.target.value)
                }
              />
            </CardContent>
          </Card>

          {/* MAP */}
          <Card>
            <CardHeader>
              <CardTitle>Select Location on Map</CardTitle>
            </CardHeader>
            <CardContent>
              <LocationPicker
                onSelect={(lat, lng) =>
                  setMapLocation({ lat, lng })
                }
              />
            </CardContent>
          </Card>

          {/* PARTICIPANTS */}
          <Card>
            <CardHeader>
              <CardTitle>Participants</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                type="number"
                min="1"
                placeholder="Maximum Participants"
                required
                value={form.maxParticipants}
                onChange={(e) =>
                  handleChange("maxParticipants", e.target.value)
                }
              />
            </CardContent>
          </Card>

          {/* FILES */}
          <Card>
            <CardHeader>
              <CardTitle>Event Brochure Image</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setBrochure(e.target.files?.[0] || null)
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Certificate Template (Optional)</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) =>
                  setCertificate(e.target.files?.[0] || null)
                }
              />
            </CardContent>
          </Card>

          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Event
          </Button>

        </form>
      </div>
    </DashboardLayout>
  );
};

export default CreateEvent;
