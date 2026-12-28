import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

// Next 15 stopped caching GET route handlers by default. Keep the Next 14 behaviour: the CV is read once at
// build time and served as a static file, with no function call per download.
export const dynamic = "force-static";

export async function GET() {
  const filePath = path.join(process.cwd(), "public", "cv.pdf");
  try {
    const fileBuffer = await fs.readFile(filePath);
    return new NextResponse(fileBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'attachment; filename="matheus-souza-software-engineer.pdf"',
      },
    });
  } catch (err) {
    return new NextResponse("File not found", { status: 404 });
  }
}
