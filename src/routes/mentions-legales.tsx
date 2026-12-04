import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageBanner } from "@/components/site/SiteLayout";
import { QueryState } from "@/components/site/QueryState";
import { useI18n } from "@/lib/i18n";
import { useSettingsQuery } from "@/lib/data";

export const Route = createFileRoute("/mentions-legales")({
  head: () => ({
    meta: [
      { title: "Mentions légales – ASTECH" },
      { name: "description", content: "Éditeur du site et directeur de la publication d'ASTECH." },
      { property: "og:title", content: "Mentions légales – ASTECH" },
      { property: "og:description", content: "Informations légales d'ASTECH." },
    ],
  }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  const q = useSettingsQuery();
  const s = q.data ?? {};
  return (
    <SiteLayout>
      <PageBanner title={t("legal")} crumb={t("legal")} />
      <QueryState isPending={q.isPending} isError={q.isError}>
        <article className="mx-auto max-w-3xl space-y-8 px-4 py-16 text-sm leading-relaxed">
          <section><h2 className="mb-2 text-lg font-bold text-secondary">Éditeur du site</h2>
            <p className="whitespace-pre-line">{s.editor_name || "Martin Manampisoa"}{"\n"}E-mail : {s.editor_email || "martin.manampisoa42@gmail.com"}{"\n"}WhatsApp : {s.editor_whatsapp || "+261386985654"}</p></section>
          <section><h2 className="mb-2 text-lg font-bold text-secondary">Directeur de la publication</h2><p className="whitespace-pre-line">{s.director || `ASTECH – Bureau d'études et entreprise de construction
Nosy Be, Madagascar
Tél. : +261 32 60 955 61 / +261 32 60 955 61
E-mail : rjustmiravo@gmail.com
STAT : 41002 71 2014 0 10229
du 13/06/2022
N°01444579/DGI-J
NIF : 2001643024
RCS : NB 2014 A 027`}</p></section>
        </article>
      </QueryState>
    </SiteLayout>
  );
}
