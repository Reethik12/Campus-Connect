import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText } from "lucide-react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";

interface Certificate {
  id: string;
  eventTitle: string;
  certificateTemplateUrl: string;
  name: string;
}

const Certificates: React.FC = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    const fetchCertificates = async () => {
      const q = query(
        collection(db, "eventRegistrations"),
        where("userId", "==", user.uid),
        where("certificateIssued", "==", true)
      );

      const snap = await getDocs(q);

      const data = snap.docs.map((doc) => ({
        id: doc.id,
        eventTitle: doc.data().eventTitle,
        certificateTemplateUrl: doc.data().certificateTemplateUrl,
        name: doc.data().name,
      }));

      setCertificates(data);
      setLoading(false);
    };

    fetchCertificates();
  }, [user?.uid]);

  return (
    <DashboardLayout>
      <div className="max-w-5xl space-y-6">

        <h1 className="text-3xl font-semibold">My Certificates</h1>

        {loading && (
          <p className="text-muted-foreground">Loading certificates...</p>
        )}

        {!loading && certificates.length === 0 && (
          <p className="text-muted-foreground">
            No certificates available yet.
          </p>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert) => (
            <Card key={cert.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {cert.eventTitle}
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Issued to: <span className="font-medium">{cert.name}</span>
                </p>

                <Button
                  className="w-full gap-2"
                  onClick={() =>
                    window.open(cert.certificateTemplateUrl, "_blank")
                  }
                >
                  <Download className="h-4 w-4" />
                  Download Certificate
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Certificates;