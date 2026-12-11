import { getContent } from "@/app/lib/content";
import type { HubungiKamiData } from "@/app/lib/types";
import HubungiKamiEditor from "./editor";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Hubungi Kami | Admin Panel",
};

export default async function HubungiKamiAdminPage() {
  return <HubungiKamiEditor initial={await getContent<HubungiKamiData>("hubungiKami")} />;
}
