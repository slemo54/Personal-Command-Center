"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CaptureType } from "@prisma/client";

import { requireSession } from "@/lib/auth/requireSession";
import { getPrismaOrThrow } from "@/lib/db/prisma";
import { parseTags } from "@/lib/capture/parseTags";

const CreateCaptureSchema = z.object({
  type: z.nativeEnum(CaptureType),
  title: z.string().max(200).optional(),
  body: z.string().min(1).max(20_000),
  tags: z.string().optional(),
});

export async function createCapture(formData: FormData) {
  const session = await requireSession();
  const prisma = getPrismaOrThrow();

  const parsed = CreateCaptureSchema.safeParse({
    type: formData.get("type"),
    title: formData.get("title") || undefined,
    body: formData.get("body"),
    tags: formData.get("tags") || undefined,
  });

  if (!parsed.success) {
    redirect("/dashboard?error=invalid_capture");
  }

  const tags = parsed.data.tags ? parseTags(parsed.data.tags) : [];

  await prisma.capture.create({
    data: {
      userId: session.userId,
      type: parsed.data.type,
      title: parsed.data.title?.trim() ? parsed.data.title.trim() : null,
      body: parsed.data.body.trim(),
      tags,
    },
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

const CaptureIdSchema = z.object({
  id: z.string().uuid(),
});

export async function pinCapture(formData: FormData) {
  const session = await requireSession();
  const prisma = getPrismaOrThrow();

  const parsed = CaptureIdSchema.safeParse({
    id: formData.get("id"),
  });
  if (!parsed.success) redirect("/dashboard?error=invalid_id");

  const pinnedCount = await prisma.capture.count({
    where: { userId: session.userId, pinned: true },
  });
  if (pinnedCount >= 5) redirect("/dashboard?error=pin_limit");

  await prisma.capture.updateMany({
    where: { id: parsed.data.id, userId: session.userId },
    data: { pinned: true },
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function unpinCapture(formData: FormData) {
  const session = await requireSession();
  const prisma = getPrismaOrThrow();

  const parsed = CaptureIdSchema.safeParse({
    id: formData.get("id"),
  });
  if (!parsed.success) redirect("/dashboard?error=invalid_id");

  await prisma.capture.updateMany({
    where: { id: parsed.data.id, userId: session.userId },
    data: { pinned: false },
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}


