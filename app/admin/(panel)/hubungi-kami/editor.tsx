"use client";

import { useState } from "react";
import ImagePicker from "@/app/admin/components/ImagePicker";
import { useManualSave } from "@/app/admin/components/useManualSave";
import { EditIcon } from "@/app/admin/components/icons";
import {
  Button,
  Field,
  IconBtn,
  Input,
  PageHeader,
  Panel,
  SaveButton,
  Textarea,
} from "@/app/admin/components/ui";
import { CONTACT } from "@/app/components/site";
import type { HubungiKamiData } from "@/app/lib/types";

type ContactInfo = {
  address: string;
  phone: string;
  phonePerson: string;
  email: string;
};

function contactFrom(data: HubungiKamiData): ContactInfo {
  return {
    address: data.address ?? CONTACT.address,
    phone: data.phone ?? CONTACT.phone,
    phonePerson: data.phonePerson ?? CONTACT.phonePerson,
    email: data.email ?? CONTACT.email,
  };
}

export default function HubungiKamiEditor({ initial }: { initial: HubungiKamiData }) {
  const [image, setImage] = useState(initial.image ?? "");
  const [contact, setContact] = useState<ContactInfo>(contactFrom(initial));
  const [editingImage, setEditingImage] = useState(false);
  const [draftUrl, setDraftUrl] = useState("");
  const [editingContact, setEditingContact] = useState(false);
  const [contactDraft, setContactDraft] = useState<ContactInfo>(contact);

  const data: HubungiKamiData = { ...initial, image, ...contact };
  const { save } = useManualSave("hubungiKami", data);

  function editImage() {
    setEditingImage(true);
    setDraftUrl(image);
  }

  function cancelImage() {
    setEditingImage(false);
    setDraftUrl("");
  }

  async function saveImage() {
    await save({ ...data, image: draftUrl });
    setImage(draftUrl);
    cancelImage();
  }

  function editContact() {
    setEditingContact(true);
    setContactDraft(contact);
  }

  function cancelContact() {
    setEditingContact(false);
    setContactDraft(contact);
  }

  async function saveContact() {
    const next: ContactInfo = {
      address: contactDraft.address.trim(),
      phone: contactDraft.phone.trim(),
      phonePerson: contactDraft.phonePerson.trim(),
      email: contactDraft.email.trim(),
    };
    if (!next.address) throw new Error("Alamat wajib diisi.");
    if (!next.phone) throw new Error("Telepon wajib diisi.");
    if (!next.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) {
      throw new Error("Masukkan email yang valid.");
    }
    await save({ ...data, ...next });
    setContact(next);
    setEditingContact(false);
  }

  if (editingImage) {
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
                onClick={cancelImage}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Kembali
              </button>
              <SaveButton onSave={saveImage} />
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

  if (editingContact) {
    return (
      <div>
        <PageHeader
          title="Edit Informasi Kontak"
          description="Ubah alamat, telepon, dan email pada halaman Hubungi Kami."
        />
        <Panel
          title="Informasi Kontak"
          description="Perubahan akan tampil setelah disimpan."
          action={
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" onClick={cancelContact}>
                Kembali
              </Button>
              <SaveButton onSave={saveContact} />
            </div>
          }
        >
          <div className="space-y-5 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:p-6">
            <Field label="Alamat">
              <Textarea
                autoFocus
                value={contactDraft.address}
                placeholder="Alamat sekolah"
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, address: e.target.value })
                }
              />
            </Field>
            <Field label="Telepon / WhatsApp">
              <Input
                value={contactDraft.phone}
                placeholder="Contoh: 0851-9157-6889"
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, phone: e.target.value })
                }
              />
            </Field>
            <Field label="Nama Penanggung Jawab">
              <Input
                value={contactDraft.phonePerson}
                placeholder="Contoh: Yuzi Deliana, S.H"
                onChange={(e) =>
                  setContactDraft({
                    ...contactDraft,
                    phonePerson: e.target.value,
                  })
                }
              />
            </Field>
            <Field label="Email">
              <Input
                type="email"
                value={contactDraft.email}
                placeholder="Contoh: smkmelatismd@gmail.com"
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, email: e.target.value })
                }
              />
            </Field>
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
        description="Kelola informasi kontak dan foto pada halaman Hubungi Kami."
      />

      <Panel
        title="Informasi Kontak"
        description="Alamat, telepon, dan email yang tampil di halaman Hubungi Kami."
        action={
          <IconBtn label="Edit Informasi Kontak" onClick={editContact}>
            <EditIcon className="h-4 w-4" />
          </IconBtn>
        }
      >
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Alamat
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-800">
              {contact.address}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Telepon / WhatsApp
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-800">
              {contact.phone}
              {contact.phonePerson ? ` — ${contact.phonePerson}` : ""}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:col-span-2">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Email
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-800">
              {contact.email}
            </dd>
          </div>
        </dl>
      </Panel>

      <Panel
        title="Foto Hubungi Kami"
        description={image ? "1 foto terdaftar" : "Belum ada foto"}
        className="mt-6"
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
              <IconBtn label="Edit Foto Hubungi Kami" onClick={editImage}>
                <EditIcon className="h-4 w-4" />
              </IconBtn>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
