import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

// shortcut: addresses go to ./submissions/newsletter.txt on this machine, like sell requests. Connect the mailing tool before deploying.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@,]+@[^\s@,]+\.[^\s@,]{2,}$/.test(email)) {
    return Response.json({ error: "Enter an email address like name@example.com." }, { status: 400 });
  }
  const dir = path.join(process.cwd(), "submissions");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "newsletter.txt"), `${email}\n`);
  return Response.json({ ok: true });
}
