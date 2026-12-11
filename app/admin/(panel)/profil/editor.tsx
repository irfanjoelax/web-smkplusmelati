"use client";

import { useState } from "react";
import ImagePicker from "@/app/admin/components/ImagePicker";
import { useManualSave } from "@/app/admin/components/useManualSave";
import { EditIcon, TrashIcon } from "@/app/admin/components/icons";
import {
  AddButton,
  Button,
  ConfirmDialog,
  Field,
  IconBtn,
  Input,
  PageHeader,
  Panel,
  SaveButton,
  Textarea,
} from "@/app/admin/components/ui";
import type { ProfilData, ProfilReason } from "@/app/lib/types";

type PhotoKey = "image1" | "image2";

type View =
  | { mode: "list" }
  | { mode: "profilSingkat" }
  | { mode: "sorotanPenutup" }
  | { mode: "reason"; index: number | null }
  | { mode: "photo"; key: PhotoKey };

const PHOTO_ITEMS: Record<PhotoKey, { title: string; desc: string }> = {
  image1: {
    title: "Foto Profil Singkat",
    desc: "Tampil di sebelah narasi Profil Singkat pada halaman profil.",
  },
  image2: {
    title: "Foto Sorotan Penutup",
    desc: "Tampil pada kartu sorotan di bagian paling bawah halaman profil.",
  },
};

export default function ProfilEditor({ initial }: { initial: ProfilData }) {
  const [data, setData] = useState<ProfilData>(() => ({
    ...initial,
    image1: initial.image1 || "/images/profil-1.jpg",
    image2: initial.image2 || "/images/profil-2.jpg",
    title1: initial.title1 ?? "",
    paragraphs: initial.paragraphs ?? [],
    title2: initial.title2 ?? "",
    desc2: initial.desc2 ?? "",
    reasons: initial.reasons ?? [],
  }));
  const { save } = useManualSave("profil", data);

  const [view, setView] = useState<View>({ mode: "list" });
  const [error, setError] = useState("");
  const [profilDraft, setProfilDraft] = useState<{
    title1: string;
    paragraph: string;
  }>({ title1: "", paragraph: "" });
  const [sorotanDraft, setSorotanDraft] = useState({
    title2: "",
    desc2: "",
  });
  const [reasonDraft, setReasonDraft] = useState<ProfilReason>({
    title: "",
    desc: "",
  });
  const [photoDraft, setPhotoDraft] = useState("");
  const [deletingReason, setDeletingReason] = useState<number | null>(null);

  function openList() {
    setError("");
    setView({ mode: "list" });
  }

  function openProfilSingkat() {
    setError("");
    setProfilDraft({
      title1: data.title1,
      paragraph: data.paragraphs
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .join(" "),
    });
    setView({ mode: "profilSingkat" });
  }

  async function saveProfilSingkat() {
    const title1 = profilDraft.title1.trim();
    if (!title1) throw new Error("Judul wajib diisi.");
    const paragraph = profilDraft.paragraph.trim();
    if (!paragraph) throw new Error("Paragraf wajib diisi.");

    const next: ProfilData = { ...data, title1, paragraphs: [paragraph] };
    await save(next);
    setData(next);
    openList();
  }

  function openSorotanPenutup() {
    setError("");
    setSorotanDraft({ title2: data.title2, desc2: data.desc2 });
    setView({ mode: "sorotanPenutup" });
  }

  async function saveSorotanPenutup() {
    const title2 = sorotanDraft.title2.trim();
    const desc2 = sorotanDraft.desc2.trim();
    if (!title2) throw new Error("Judul wajib diisi.");
    if (!desc2) throw new Error("Deskripsi wajib diisi.");

    const next: ProfilData = { ...data, title2, desc2 };
    await save(next);
    setData(next);
    openList();
  }

  function openReason(index: number | null) {
    setError("");
    setReasonDraft(index === null ? { title: "", desc: "" } : { ...data.reasons[index] });
    setView({ mode: "reason", index });
  }

  async function saveReason(index: number | null) {
    const title = reasonDraft.title.trim();
    const desc = reasonDraft.desc.trim();
    if (!title || !desc) throw new Error("Judul dan deskripsi wajib diisi.");

    const reasons =
      index === null
        ? [...data.reasons, { title, desc }]
        : data.reasons.map((reason, i) => (i === index ? { title, desc } : reason));
    const next: ProfilData = { ...data, reasons };
    await save(next);
    setData(next);
    openList();
  }

  async function persist(next: ProfilData) {
    setError("");
    try {
      await save(next);
      setData(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan perubahan.");
    }
  }

  async function removeReason(index: number) {
    await persist({
      ...data,
      reasons: data.reasons.filter((_, i) => i !== index),
    });
    setDeletingReason(null);
  }

  function openPhoto(key: PhotoKey) {
    setError("");
    setPhotoDraft(key === "image1" ? data.image1 : data.image2);
    setView({ mode: "photo", key });
  }

  async function savePhoto() {
    if (view.mode !== "photo") return;
    const next: ProfilData =
      view.key === "image1"
        ? { ...data, image1: photoDraft }
        : { ...data, image2: photoDraft };
    await save(next);
    setData(next);
    openList();
  }

  if (view.mode === "photo") {
    const item = PHOTO_ITEMS[view.key];
    return (
      <div>
        <PageHeader title={`Edit ${item.title}`} description={item.desc} />
        <Panel
          title={item.title}
          description={item.desc}
          action={
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" onClick={openList}>
                Kembali
              </Button>
              <SaveButton onSave={savePhoto} />
            </div>
          }
        >
          <div className="space-y-6">
            <ImagePicker
              value={photoDraft}
              large
              onChange={(url) => setPhotoDraft(url)}
              onRemove={() => setPhotoDraft("")}
            />
          </div>
        </Panel>
      </div>
    );
  }

  if (view.mode === "profilSingkat") {
    return (
      <div>
        <PageHeader
          title="Edit Profil Singkat"
          description="Ubah judul dan paragraf pada bagian Profil Singkat."
        />
        <Panel
          title="Profil Singkat"
          description="Perubahan tampil di halaman Profil setelah disimpan."
          action={
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" onClick={openList}>
                Kembali
              </Button>
              <SaveButton onSave={saveProfilSingkat} />
            </div>
          }
        >
          <div className="space-y-5 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:p-6">
            <Field label="Judul">
              <Input
                autoFocus
                value={profilDraft.title1}
                placeholder="Contoh: Pendidikan untuk Masa Depan"
                onChange={(event) =>
                  setProfilDraft({ ...profilDraft, title1: event.target.value })
                }
              />
            </Field>
            <Field label="Paragraf">
              <Textarea
                className="min-h-40"
                value={profilDraft.paragraph}
                placeholder="Tulis paragraf profil singkat…"
                onChange={(event) =>
                  setProfilDraft({ ...profilDraft, paragraph: event.target.value })
                }
              />
            </Field>
          </div>
        </Panel>
      </div>
    );
  }

  if (view.mode === "sorotanPenutup") {
    return (
      <div>
        <PageHeader
          title="Edit Sorotan Penutup"
          description="Ubah judul dan deskripsi pada kartu sorotan bagian bawah halaman profil."
        />
        <Panel
          title="Sorotan Penutup"
          description="Perubahan tampil di halaman Profil setelah disimpan."
          action={
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" onClick={openList}>
                Kembali
              </Button>
              <SaveButton onSave={saveSorotanPenutup} />
            </div>
          }
        >
          <div className="space-y-5 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:p-6">
            <Field label="Judul">
              <Input
                autoFocus
                value={sorotanDraft.title2}
                placeholder="Contoh: Siap Menyambut Era Smart Capital"
                onChange={(event) =>
                  setSorotanDraft({ ...sorotanDraft, title2: event.target.value })
                }
              />
            </Field>
            <Field label="Deskripsi">
              <Textarea
                className="min-h-32"
                value={sorotanDraft.desc2}
                placeholder="Tulis deskripsi sorotan penutup…"
                onChange={(event) =>
                  setSorotanDraft({ ...sorotanDraft, desc2: event.target.value })
                }
              />
            </Field>
          </div>
        </Panel>
      </div>
    );
  }

  if (view.mode === "reason") {
    const index = view.index;
    return (
      <div>
        <PageHeader
          title={index === null ? "Tambah Alasan" : `Edit Alasan ${index + 1}`}
          description="Isi judul dan deskripsi kartu alasan memilih."
        />
        <Panel
          title="Alasan Memilih"
          description="Kartu ini tampil pada bagian Alasan Memilih di halaman profil."
          action={
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" onClick={openList}>
                Kembali
              </Button>
              <SaveButton onSave={() => saveReason(index)} />
            </div>
          }
        >
          <div className="space-y-5 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:p-6">
            <Field label="Judul alasan">
              <Input
                autoFocus
                value={reasonDraft.title}
                placeholder="Contoh: Pembekalan Kewirausahaan"
                onChange={(event) =>
                  setReasonDraft({ ...reasonDraft, title: event.target.value })
                }
              />
            </Field>
            <Field label="Deskripsi">
              <Textarea
                className="min-h-32"
                value={reasonDraft.desc}
                placeholder="Jelaskan alasan memilih ini…"
                onChange={(event) =>
                  setReasonDraft({ ...reasonDraft, desc: event.target.value })
                }
              />
            </Field>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div>
      <ConfirmDialog
        open={deletingReason !== null}
        message={
          deletingReason !== null
            ? `Alasan “${data.reasons[deletingReason]?.title ?? ""}” akan dihapus.`
            : undefined
        }
        onConfirm={() =>
          deletingReason !== null ? removeReason(deletingReason) : Promise.resolve()
        }
        onCancel={() => setDeletingReason(null)}
      />

      <PageHeader
        title="Profil Sekolah"
        description="Kelola Profil Singkat dan Alasan Memilih pada halaman profil."
      />

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}

      <Panel
        title="Profil Singkat"
        description={`${data.paragraphs.length} paragraf terdaftar`}
        action={
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" onClick={() => openPhoto("image1")}>
              Ganti Foto
            </Button>
            <Button type="button" onClick={openProfilSingkat}>
              Edit Teks
            </Button>
          </div>
        }
      >
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
          {data.image1 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.image1}
              alt=""
              className="h-18 w-18 shrink-0 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[0.65rem] text-slate-400">
              Tanpa foto
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold text-slate-900">
              {data.title1 || "Judul belum diisi"}
            </p>
            <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">
              {data.paragraphs[0] || "Paragraf belum diisi"}
            </p>
          </div>
        </div>
      </Panel>

      <Panel
        title="Alasan Memilih"
        description={`${data.reasons.length} alasan terdaftar`}
        action={<AddButton onClick={() => openReason(null)}>Tambah</AddButton>}
        className="mt-6"
      >
        {data.reasons.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
            Belum ada alasan. Klik “Tambah” untuk mulai.
          </p>
        ) : (
          <div className="space-y-3">
            {data.reasons.map((reason, index) => (
              <div
                key={`${reason.title}-${index}`}
                className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-extrabold text-blue-700">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900">
                    {reason.title || "Tanpa judul"}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">
                    {reason.desc || "Deskripsi belum diisi"}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <IconBtn
                    label={`Edit alasan ${index + 1}`}
                    onClick={() => openReason(index)}
                  >
                    <EditIcon className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn
                    label={`Hapus alasan ${index + 1}`}
                    danger
                    onClick={() => setDeletingReason(index)}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </IconBtn>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel
        title="Sorotan Penutup"
        description="Foto dan teks pada kartu sorotan di bagian bawah halaman profil."
        className="mt-6"
        action={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => openPhoto("image2")}
            >
              Ganti Foto
            </Button>
            <Button type="button" onClick={openSorotanPenutup}>
              Edit Teks
            </Button>
          </div>
        }
      >
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
          {data.image2 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.image2}
              alt=""
              className="h-18 w-18 shrink-0 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[0.65rem] text-slate-400">
              Tanpa foto
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold text-slate-900">
              {data.title2 || "Judul belum diisi"}
            </p>
            <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">
              {data.desc2 || "Deskripsi belum diisi"}
            </p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
