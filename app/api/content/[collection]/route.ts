import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  COLLECTION_FILES,
  type ContentKey,
  getContent,
  saveContent,
} from "@/app/lib/content";
import { requireAdmin } from "@/app/lib/admin-guard";
import {
  describeContentChange,
  describeDeletedContent,
  logActivity,
} from "@/app/lib/activity";
import { deleteContentItem } from "@/app/lib/deleteContentItem";
import { clearContentImage } from "@/app/lib/updateContentImage";
import { deleteUploadIfUnused } from "@/app/lib/unusedUpload";
import { removeBerandaPreview } from "@/app/lib/removeBerandaPreview";
import type { Beranda } from "@/app/lib/types";
import { isJurusanData, normalizeJurusanData } from "@/app/lib/jurusan";
import { isProgramData, normalizeProgramData } from "@/app/lib/program";
import { isAlumniData } from "@/app/lib/alumni";

const KEYS = Object.keys(COLLECTION_FILES) as ContentKey[];

const REVALIDATE_ROUTES: Record<ContentKey, string[]> = {
  alumni: ["/alumni"],
  guru: ["/guru"],
  visiMisi: ["/visi-misi"],
  jurusan: [],
  prestasi: ["/prestasi-siswa"],
  fasilitas: ["/fasilitas"],
  beranda: ["/"],
  ekskul: ["/ekskul"],
  berita: ["/berita"],
  program: [],
  profil: ["/profil"],
  testimoniOrtu: ["/alumni"],
  spmbSetting: ["/spmb"],
  hubungiKami: ["/hubungi-kami"],
};

const DELETE_SECTIONS: Record<ContentKey, (string | null)[]> = {
  alumni: [null],
  guru: [null],
  visiMisi: ["misi"],
  jurusan: [null],
  prestasi: ["items"],
  fasilitas: [null],
  beranda: ["stats", "majors", "programs", "ekskulPreview", "facilities"],
  ekskul: [null],
  berita: [null],
  program: [null],
  profil: ["paragraphs", "reasons"],
  testimoniOrtu: [null],
  spmbSetting: ["steps"],
  hubungiKami: [null],
};

const IMAGE_SECTIONS: Partial<Record<ContentKey, (string | null)[]>> = {
  alumni: [null],
  guru: [null],
  jurusan: [null],
  prestasi: ["items"],
  fasilitas: [null],
  beranda: ["ekskulPreview", "facilities"],
  ekskul: [null],
  berita: [null],
  program: [],
  profil: [null],
};

function revalidateCollection(key: ContentKey) {
  if (key === "jurusan") revalidatePath("/jurusan/[slug]", "page");
  if (key === "program") revalidatePath("/program/[slug]", "page");
  for (const route of REVALIDATE_ROUTES[key]) {
    revalidatePath(route);
  }
  revalidatePath("/", "layout");
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ collection: string }> }
) {
  const { collection } = await params;
  if (!KEYS.includes(collection as ContentKey)) {
    return NextResponse.json({ error: "Koleksi tidak dikenal" }, { status: 404 });
  }
  const data = await getContent(collection as ContentKey);
  if (collection === "jurusan") {
    return NextResponse.json(normalizeJurusanData(data));
  }
  if (collection === "program") {
    return NextResponse.json(normalizeProgramData(data));
  }
  return NextResponse.json(data);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ collection: string }> }
) {
  const { collection } = await params;
  if (!KEYS.includes(collection as ContentKey)) {
    return NextResponse.json({ error: "Koleksi tidak dikenal" }, { status: 404 });
  }
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 400 });
  }
  if (body === null || typeof body !== "object") {
    return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  }

  if (collection === "jurusan" && !isJurusanData(body)) {
    return NextResponse.json(
      { error: "Data jurusan tidak valid. Pastikan semua kolom terisi dan slug unik." },
      { status: 400 },
    );
  }
  if (collection === "alumni" && !isAlumniData(body)) {
    return NextResponse.json(
      { error: "Data alumni tidak valid. Pastikan semua kolom dan foto sudah diisi." },
      { status: 400 },
    );
  }
  if (
    collection === "testimoniOrtu" &&
    (!Array.isArray(body) ||
      body.some(
        (item) =>
          !item ||
          typeof item !== "object" ||
          typeof item.text !== "string" ||
          !item.text.trim() ||
          item.text.length > 500,
      ))
  ) {
    return NextResponse.json(
      { error: "Data testimoni tidak valid. Pastikan semua isi testimoni terisi." },
      { status: 400 },
    );
  }
  if (collection === "program" && !isProgramData(body)) {
    return NextResponse.json(
      { error: "Data program tidak valid. Pastikan semua kolom terisi dan nama program unik." },
      { status: 400 },
    );
  }
  if (
    collection === "spmbSetting" &&
    (!("steps" in body) ||
      !Array.isArray(body.steps) ||
      !("label" in body) ||
      typeof body.label !== "string" ||
      !("title" in body) ||
      typeof body.title !== "string" ||
      body.steps.some(
        (step) =>
          !step ||
          typeof step !== "object" ||
          typeof step.title !== "string" ||
          typeof step.desc !== "string" ||
          !step.title.trim() ||
          !step.desc.trim(),
      ))
  ) {
    return NextResponse.json({ error: "Data prosedur SPMB tidak valid." }, { status: 400 });
  }
  if (
    collection === "hubungiKami" &&
    (!("image" in body) ||
      typeof body.image !== "string" ||
      ("address" in body && typeof body.address !== "string") ||
      ("phone" in body && typeof body.phone !== "string") ||
      ("phonePerson" in body && typeof body.phonePerson !== "string") ||
      ("email" in body && typeof body.email !== "string"))
  ) {
    return NextResponse.json({ error: "Data hubungi kami tidak valid." }, { status: 400 });
  }
  if (
    collection === "profil" &&
    (!("title1" in body) ||
      typeof body.title1 !== "string" ||
      !("paragraphs" in body) ||
      !Array.isArray(body.paragraphs) ||
      body.paragraphs.length !== 1 ||
      typeof body.paragraphs[0] !== "string" ||
      !body.paragraphs[0].trim() ||
      !("title2" in body) ||
      typeof body.title2 !== "string" ||
      !body.title2.trim() ||
      !("desc2" in body) ||
      typeof body.desc2 !== "string" ||
      !body.desc2.trim() ||
      !("reasons" in body) ||
      !Array.isArray(body.reasons) ||
      body.reasons.some(
        (reason) =>
          !reason ||
          typeof reason !== "object" ||
          typeof reason.title !== "string" ||
          typeof reason.desc !== "string" ||
          !reason.title.trim() ||
          !reason.desc.trim(),
      ))
  ) {
    return NextResponse.json({ error: "Data profil tidak valid." }, { status: 400 });
  }
  if (
    collection === "berita" &&
    (!Array.isArray(body) ||
      body.some(
        (item) =>
          !item ||
          typeof item !== "object" ||
          ("category" in item && item.category !== "utama" && item.category !== "lainnya"),
      ) ||
      body.filter((item) => item?.category === "utama").length > 4)
  ) {
    return NextResponse.json(
      { error: "Data berita tidak valid. Maksimal empat berita utama." },
      { status: 400 },
    );
  }

  const key = collection as ContentKey;
  const previous = await getContent(key);
  const activity = describeContentChange(key, previous, body);
  await saveContent(key, body);
  if (activity) await logActivity(activity);

  revalidateCollection(key);

  return NextResponse.json({ ok: true });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ collection: string }> },
) {
  const { collection } = await params;
  const key = collection as ContentKey;
  if (!KEYS.includes(key) || !IMAGE_SECTIONS[key]) {
    return NextResponse.json({ error: "Koleksi tidak mendukung gambar" }, { status: 404 });
  }
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 400 });
  }

  const section = (body as { section?: unknown })?.section;
  if (
    (section !== null && typeof section !== "string") ||
    !IMAGE_SECTIONS[key]?.includes(section as string | null) ||
    !(body && typeof body === "object" && "target" in body)
  ) {
    return NextResponse.json({ error: "Target gambar tidak valid" }, { status: 400 });
  }

  const previous = await getContent(key);
  const before = structuredClone(previous);
  const result = clearContentImage(
    previous,
    section as string | null,
    (body as { target: unknown }).target,
  );
  if (!result.ok) {
    return NextResponse.json(
      { error: "Data sudah berubah atau tidak ditemukan. Muat ulang halaman." },
      { status: 409 },
    );
  }

  await saveContent(key, result.data);
  const activity = describeContentChange(key, before, result.data);
  if (activity) await logActivity(activity);
  revalidateCollection(key);

  try {
    await deleteUploadIfUnused(result.previousImage);
  } catch (error) {
    console.error("Gagal membersihkan gambar yang tidak dipakai:", error);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ collection: string }> },
) {
  const { collection } = await params;
  if (!KEYS.includes(collection as ContentKey)) {
    return NextResponse.json({ error: "Koleksi tidak dikenal" }, { status: 404 });
  }
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 400 });
  }

  const key = collection as ContentKey;
  const section = (body as { section?: unknown })?.section;
  if (
    (section !== null && typeof section !== "string") ||
    !DELETE_SECTIONS[key].includes(section as string | null) ||
    !(body && typeof body === "object" && "target" in body)
  ) {
    return NextResponse.json({ error: "Target hapus tidak valid" }, { status: 400 });
  }

  const data = await getContent(key);
  let result = deleteContentItem(
    data,
    section as string | null,
    (body as { target: unknown }).target,
  );
  if (!result.ok && "fallback" in body) {
    result = deleteContentItem(
      data,
      section as string | null,
      (body as { fallback: unknown }).fallback,
    );
  }
  if (!result.ok) {
    return NextResponse.json(
      { error: "Item sudah berubah atau tidak ditemukan. Muat ulang halaman." },
      { status: 409 },
    );
  }

  await saveContent(key, result.data);
  if (key === "ekskul" || key === "fasilitas") {
    try {
      const beranda = await getContent<Beranda>("beranda");
      const synced = removeBerandaPreview(
        beranda,
        key,
        (body as { target: unknown }).target,
      );
      if (synced.changed) {
        await saveContent("beranda", synced.data);
        revalidateCollection("beranda");
      }
    } catch (error) {
      console.error("Gagal menyinkronkan pratinjau beranda:", error);
    }
  }
  await logActivity(
    describeDeletedContent(key, (body as { target: unknown }).target),
  );
  revalidateCollection(key);
  return NextResponse.json({ ok: true });
}
