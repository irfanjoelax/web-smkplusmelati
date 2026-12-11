import type { Metadata } from "next";
import ClayCard from "@/app/components/ClayCard";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";
import JsonLd from "@/app/components/JsonLd";
import PageHero from "@/app/components/PageHero";
import Reveal from "@/app/components/Reveal";
import LocalImage from "@/app/components/LocalImage";
import { CONTACT, SOCIALS } from "@/app/components/site";
import { getContent } from "@/app/lib/content";
import type { HubungiKamiData } from "@/app/lib/types";
import { breadcrumbSchema } from "@/app/lib/seo";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description:
    "Hubungi SMK Plus Melati Samarinda: alamat, telepon, email, media sosial, dan formulir kontak untuk informasi SPMB dan kegiatan sekolah.",
  alternates: {
    canonical: "/hubungi-kami",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/hubungi-kami",
    title: "Hubungi Kami | SMK Plus Melati Samarinda",
    description:
      "Hubungi SMK Plus Melati Samarinda: alamat, telepon, email, dan media sosial.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hubungi Kami | SMK Plus Melati Samarinda",
    description:
      "Hubungi SMK Plus Melati Samarinda: alamat, telepon, email, dan media sosial.",
  },
};

function whatsappUrl(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return CONTACT.whatsappUrl;
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(
    "Halo Admin SMK Plus Melati Samarinda, saya ingin bertanya.",
  )}`;
}

export default async function HubungiKamiPage() {
  const hubungiKami = await getContent<HubungiKamiData>("hubungiKami");

  const address = hubungiKami.address || CONTACT.address;
  const phone = hubungiKami.phone || CONTACT.phone;
  const phonePerson = hubungiKami.phonePerson || CONTACT.phonePerson;
  const email = hubungiKami.email || CONTACT.email;

  const contactItems = [
    {
      label: "Alamat",
      value: address,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
        </svg>
      ),
    },
    {
      label: "Telepon",
      value: `${phone} — ${phonePerson}`,
      href: whatsappUrl(phone),
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
        </svg>
      ),
    },
    {
      label: "Email",
      value: email,
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${email}`,
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
        </svg>
      ),
    },
  ];

  return (
    <>
      <Header />
      <JsonLd
        data={breadcrumbSchema([{ name: "Hubungi Kami", path: "/hubungi-kami" }])}
      />
      <main className="flex-1">
        <PageHero
          eyebrow="Kontak"
          title="Hubungi Kami"
          description="Jangan ragu untuk menghubungi kami untuk informasi lebih lanjut seputar pendaftaran dan kegiatan sekolah."
        />

        <section className="px-4 py-14">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
            <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
              {contactItems.map((item) => {
                const inner = (
                  <ClayCard hover className="flex items-center gap-5 p-6">
                    <span className="clay-inset flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-primary">
                      {item.icon}
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-foreground/50">
                        {item.label}
                      </p>
                      <p className="mt-1 font-semibold text-foreground">
                        {item.value}
                      </p>
                    </div>
                  </ClayCard>
                );
                return item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="block"
                  >
                    {inner}
                  </a>
                ) : (
                  <div key={item.label}>{inner}</div>
                );
              })}

              <Reveal>
                <ClayCard className="p-6">
                  <p className="text-xs font-bold uppercase tracking-wide text-foreground/50">
                    Ikuti Kami
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {SOCIALS.map((s) => (
                      <a
                        key={s.label}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="clay-chip"
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                </ClayCard>
              </Reveal>
            </div>

            <Reveal delay={120}>
              <ClayCard className="flex flex-col overflow-hidden p-0">
                <div className="border-b border-primary/10 bg-white/45 px-6 py-7 sm:px-8 sm:py-8">
                  <span className="clay-chip clay-chip-primary mb-4">
                    Pesan Cepat
                  </span>
                  <h2 className="text-2xl font-extrabold text-primary-dark sm:text-3xl">
                    SMK Plus Melati
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-foreground/70">
                    Informasi penerimaan peserta didik baru SMK Plus Melati.
                  </p>
                </div>

                {hubungiKami.image && (
                  <div className="p-4 sm:p-6">
                    <div className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_30px_rgba(16,112,176,0.08)]">
                      <LocalImage
                        src={hubungiKami.image}
                        alt="SPMB SMK Plus Melati"
                        width={800}
                        height={600}
                        className="block h-auto max-h-[560px] w-full object-cover"
                      />
                    </div>
                  </div>
                )}

                <div className="px-4 pb-4 sm:px-6 sm:pb-6">
                  <div className="clay-inset rounded-2xl p-5 text-sm leading-7 text-foreground/75 sm:p-6">
                    <p className="font-extrabold text-primary-dark">
                      {CONTACT.name}
                    </p>
                    <p className="mt-1 font-semibold text-accent">
                      {CONTACT.tagline}
                    </p>
                    <p className="mt-3">
                      Kunjungi kami untuk melihat langsung fasilitas dan suasana
                      belajar di SMK Plus Melati Samarinda.
                    </p>
                  </div>
                </div>
              </ClayCard>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
