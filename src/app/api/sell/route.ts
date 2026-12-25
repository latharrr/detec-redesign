import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { checkSell, MAX_TOTAL } from "@/lib/sell";

// shortcut: requests are saved to ./submissions on this machine. Serverless hosts have no lasting disk,
// so switch to email or blob storage before deploying there. Add rate limiting before going public.
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > MAX_TOTAL) {
    return Response.json({ errors: { photos: "These photos are too large together. Send fewer." } }, { status: 413 });
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ errors: { form: "We could not read the form. Please try again." } }, { status: 400 });
  }
  const { errors, photos, fields } = checkSell(form);
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 400 });

  const id = randomUUID();
  const dir = path.join(process.cwd(), "submissions", id);
  await mkdir(dir, { recursive: true });
  await Promise.all([
    writeFile(path.join(dir, "request.json"), JSON.stringify({ id, receivedAt: new Date().toISOString(), ...fields }, null, 2)),
    ...photos.map(async (f, i) => writeFile(path.join(dir, `photo-${i + 1}.${f.type.split("/")[1]}`), Buffer.from(await f.arrayBuffer()))),
  ]);
  return Response.json({ reference: id.slice(0, 8).toUpperCase() });
}
