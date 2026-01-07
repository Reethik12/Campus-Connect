export async function generateCertificate(
  templateUrl: string,
  participantName: string,
  eventDate: string,
  layout: {
    name: { x: number; y: number; fontSize: number; font: string };
    date: { x: number; y: number; fontSize: number };
  }
): Promise<string> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;

    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = templateUrl;

    image.onload = () => {
      canvas.width = image.width;
      canvas.height = image.height;

      ctx.drawImage(image, 0, 0);

      // Name
      ctx.font = `${layout.name.fontSize}px ${layout.name.font}`;
      ctx.fillStyle = "#000";
      ctx.textAlign = "center";
      ctx.fillText(participantName, layout.name.x, layout.name.y);

      // Date
      ctx.font = `${layout.date.fontSize}px Poppins`;
      ctx.fillText(eventDate, layout.date.x, layout.date.y);

      resolve(canvas.toDataURL("image/jpeg"));
    };
  });
}