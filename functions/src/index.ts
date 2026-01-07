import {initializeApp} from "firebase-admin/app";
import {onDocumentCreated} from "firebase-functions/v2/firestore";
import {defineSecret} from "firebase-functions/params";
import * as nodemailer from "nodemailer";
import PDFDocument from "pdfkit";

initializeApp();

/* ================= SECRETS ================= */
const GMAIL_EMAIL = defineSecret("GMAIL_EMAIL");
const GMAIL_PASSWORD = defineSecret("GMAIL_PASSWORD");

/* ================= FUNCTION ================= */
export const sendRegistrationEmail = onDocumentCreated(
  {
    document: "eventRegistrations/{docId}",
    region: "us-central1",
    secrets: [GMAIL_EMAIL, GMAIL_PASSWORD],
  },
  async (event) => {
    try {
      const snap = event.data;
      if (!snap) {
        return;
      }

      const data = snap.data();
      if (!data) {
        return;
      }

      const studentName = String(data.name || "Student");
      const collegeName = String(data.college || "College");
      const eventTitle = String(data.eventTitle || "Event");
      const studentEmail = String(data.email || "");
      const venue = String(data.venue || "Event Venue");
      const eventDate = String(data.eventDate || "Event Date");

      if (!studentEmail) {
        console.error("Email missing in registration document");
        return;
      }

      /* ================= PDF ================= */
      const buffers: Buffer[] = [];

      const doc = new PDFDocument({
        size: "A4",
        margin: 50,
      });

      doc.on("data", (chunk: Buffer) => {
        buffers.push(chunk);
      });

      doc.font("Times-Bold");
      doc.fontSize(16);
      doc.text("ON DUTY (OD) PERMISSION LETTER", {
        align: "center",
      });

      doc.moveDown(2);

      doc.font("Times-Roman");
      doc.fontSize(11);

      doc.text(
        "This is to certify that " +
        studentName +
        ", a bonafide student of " +
        collegeName +
        ", is permitted to participate in the event titled \"" +
        eventTitle +
        "\"."
      );

      doc.moveDown();

      doc.text(
        "The student is hereby granted On Duty (OD) permission for the " +
        "above mentioned event. Kindly allow the student to attend the " +
        "event and mark the day as On Duty."
      );

      doc.moveDown(3);

      doc.text("Event: " + eventTitle);
      doc.text("Venue: " + venue);
      doc.text("Date: " + eventDate);

      doc.moveDown(4);

      doc.text("Authorized By,", {align: "right"});
      doc.text("Principal", {align: "right"});
      doc.text(collegeName, {align: "right"});

      doc.end();

      await new Promise<void>((resolve) => {
        doc.on("end", resolve);
      });

      const pdfBuffer = Buffer.concat(buffers);

      if (pdfBuffer.length === 0) {
        console.error("PDF generation failed");
        return;
      }

      /* ================= EMAIL ================= */
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: GMAIL_EMAIL.value(),
          pass: GMAIL_PASSWORD.value(),
        },
      });

      const emailText =
        "Hi " + studentName + ",\n\n" +
        "🎉 Your registration for " + eventTitle + " is successful.\n\n" +
        "📍 Venue: " + venue + "\n" +
        "📅 Date: " + eventDate + "\n\n" +
        "📄 OFFICIAL OD LETTER:\n" +
        "Your OD permission letter is attached with this email.\n\n" +
        "Please submit this OD letter to your department.\n\n" +
        "Regards,\nCampusConnect Team";

      await transporter.sendMail({
        from: "CampusConnect <" + GMAIL_EMAIL.value() + ">",
        to: studentEmail,
        subject: "Registration Successful – " + eventTitle,
        text: emailText,
        attachments: [
          {
            filename:
              "OD_" +
              studentName.replace(/\s+/g, "_") +
              ".pdf",
            content: pdfBuffer,
            contentType: "application/pdf",
          },
        ],
      });

      console.log("Email + OD sent to", studentEmail);
    } catch (error) {
      console.error("sendRegistrationEmail failed", error);
    }
  }
);

