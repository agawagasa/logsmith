import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";

const createSchema = z.object({
  repoOwner: z.string().min(1),
  repoName: z.string().min(1),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    where: { userId: session.user.id },
    include: { changelogs: { orderBy: { publishedAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(projects);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return Response.json({ error: "User not found" }, { status: 404 });

  if (user.plan === "free") {
    const count = await prisma.project.count({ where: { userId: user.id } });
    if (count >= 1) {
      return Response.json(
        { error: "Free plan limited to 1 project. Upgrade to Pro for unlimited." },
        { status: 403 }
      );
    }
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Invalid input" }, { status: 400 });

  const { repoOwner, repoName } = parsed.data;
  const slug = `${repoOwner}-${repoName}-${randomBytes(4).toString("hex")}`.toLowerCase();
  const webhookSecret = randomBytes(32).toString("hex");

  const project = await prisma.project.create({
    data: {
      userId: session.user.id,
      repoOwner,
      repoName,
      slug,
      webhookSecret,
    },
  });

  return Response.json(project, { status: 201 });
}
