import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateChangelog } from "@/lib/changelog";
import { createHmac, timingSafeEqual } from "crypto";

function verifySignature(body: string, secret: string, signature: string): boolean {
  const expected = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const event = req.headers.get("x-github-event");
  const signature = req.headers.get("x-hub-signature-256") ?? "";
  const body = await req.text();

  if (event !== "push") {
    return Response.json({ ok: true, skipped: true });
  }

  const payload = JSON.parse(body);
  const repoFullName: string = payload.repository?.full_name ?? "";
  const [repoOwner, repoName] = repoFullName.split("/");

  const project = await prisma.project.findFirst({
    where: { repoOwner, repoName },
    include: { user: { select: { plan: true } } },
  });

  if (!project) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  if (!verifySignature(body, project.webhookSecret, signature)) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  if (payload.commits?.length === 0) {
    return Response.json({ ok: true, skipped: true });
  }

  const { title, body: changelogBody, version } = await generateChangelog(payload);

  await prisma.changelog.create({
    data: {
      projectId: project.id,
      title,
      body: changelogBody,
      version,
      rawData: body,
    },
  });

  return Response.json({ ok: true });
}
