"use client";

import { useState } from "react";
import ImagePicker from "@/app/admin/components/ImagePicker";
import { useManualSave } from "@/app/admin/components/useManualSave";
import { EditIcon } from "@/app/admin/components/icons";
import {
  IconBtn,
  PageHeader,
  Panel,
  SaveButton,
} from "@/app/admin/components/ui";
import type { HubungiKamiData } from "@/app/lib/types";

export default function HubungiKamiEditor({ initial }: { initial: HubungiKamiData }) {
  const [image, setImage] = useState(initial.image ?? "");
  const [editing, setEditing] = useState(false);
  const [draftUrl, setDraftUrl] = useState("");

  const data: HubungiKamiData = { ...initial, image };
  const { save } = useManualSave("hubungiKami", data);

  function edit() {
    setEditing(true);
    setDraftUrl(image);
  }

  function cancelEdit() {
    setEditing(false);
    setDraftUrl("");
  }

  async function saveDraft() {
    await save({ ...data, image: draftUrl });
    setImage(draftUrl);
    cancelEdit();
  }

  if (editing) {
    return (
      <div>
        <PageHeader
          title="Edit Foto Hubungi Kami"
          description="Perbarui foto yang tampil pada halaman Hubungi Kami."
        />
        <Panel
          title="Foto Hubungi Kami"
          description="Pilih foto yang tampil di kartu Pesan Cepat halaman Hubungi Kami."
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Kembali
              </button>
              <SaveButton onSave={saveDraft} />
            </div>
          }
        >
          <div className="space-y-6">
            <ImagePicker
              value={draftUrl}
              large
              onChange={(url) => setDraftUrl(url)}
              onRemove={() => setDraftUrl("")}
            />
          </div>
        </Panel>
      </div>
    );
  }

  const previewImage = image;

  return (
    <div>
      <PageHeader
        title="Hubungi Kami"
        description="Kelola foto yang ditampilkan pada halaman Hubungi Kami."
      />

      <Panel
        title="Foto Hubungi Kami"
        description={image ? "1 foto terdaftar" : "Belum ada foto"}
      >
        <div className="space-y-3">
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm">
            {previewImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewImage}
                alt=""
                className="h-18 w-18 shrink-0 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[0.65rem] text-slate-400">
                Tanpa foto
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-slate-900">Foto Halaman Hubungi Kami</p>
              <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">
                Tampil pada kartu Pesan Cepat di halaman Hubungi Kami.
              </p>
            </div>
            <div className="flex shrink-0">
              <IconBtn label="Edit Foto Hubungi Kami" onClick={edit}>
                <EditIcon className="h-4 w-4" />
              </IconBtn>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
