import { PrintButton } from "@/components/print-button";
import { cv, isLocale, type Locale } from "@/lib/cv";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Params = { locale: string };

export function generateStaticParams(): Params[] {
  return [{ locale: "en" }, { locale: "es" }];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const title = locale === "en" ? "Resume" : "Hoja de vida";
  const description =
    locale === "en"
      ? "Resume of Darwin Cardenas Florez, backend software engineer in Medellín."
      : "Hoja de vida de Darwin Cardenas Florez, ingeniero de software backend en Medellín.";
  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: { canonical: `/resume/${locale}` },
    openGraph: {
      title: `${title} · Darwin Cardenas`,
      description,
      url: `/resume/${locale}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · Darwin Cardenas`,
      description,
    },
  };
}

const labels: Record<
  Locale,
  {
    print: string;
    other: string;
    otherHref: string;
    summary: string;
    experience: string;
    systems: string;
    skills: string;
    education: string;
    languages: string;
    repo: string;
    demo: string;
  }
> = {
  en: {
    print: "Print / Save PDF",
    other: "Versión en español",
    otherHref: "/resume/es",
    summary: "Summary",
    experience: "Experience",
    systems: "Selected systems",
    skills: "Skills",
    education: "Education",
    languages: "Languages",
    repo: "Code",
    demo: "Live demo",
  },
  es: {
    print: "Imprimir / Guardar PDF",
    other: "English version",
    otherHref: "/resume/en",
    summary: "Perfil",
    experience: "Experiencia",
    systems: "Sistemas seleccionados",
    skills: "Habilidades",
    education: "Educación",
    languages: "Idiomas",
    repo: "Código",
    demo: "Demo en vivo",
  },
};

export default async function ResumePage({ params }: { params: Promise<Params> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = labels[locale];
  const { identity, experience, projects, proof, skillGroups, education, languages } = cv;
  const localized = cv[locale];
  const es = locale === "es";
  const end = (job: (typeof experience)[number]) => (es ? job.endEs : job.end);
  const start = (job: (typeof experience)[number]) => (es ? job.startEs : job.start);
  const site = identity.portfolioUrl.replace(/^https?:\/\//, "");

  return (
    <article className="resume-sheet">
      <div className="resume-page">
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link href="/">Portfolio</Link>
          <div className="flex gap-3">
            <Link href={copy.otherHref}>{copy.other}</Link>
            <PrintButton label={copy.print} />
          </div>
        </div>

        <header className="border-b border-black/20 pb-2">
          <h1 className="font-serif text-[1.6rem] leading-tight tracking-tight">{identity.name}</h1>
          <p className="mt-1 text-base">{es ? identity.titleEs : identity.title}</p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[0.8rem] leading-[1.3]">
            <span>
              {identity.location} ({identity.timezone})
            </span>
            <span aria-hidden="true">·</span>
            <span>{es ? identity.workModeEs : identity.workMode}</span>
            <span aria-hidden="true">·</span>
            <a className="whitespace-nowrap" href={`tel:${identity.phone.replace(/\s/g, "")}`}>
              {identity.phone}
            </a>
            <span aria-hidden="true">·</span>
            <a className="whitespace-nowrap" href={`mailto:${identity.email}`}>
              {identity.email}
            </a>
            <span aria-hidden="true">·</span>
            <a className="whitespace-nowrap" href={identity.github}>
              github.com/{identity.githubHandle}
            </a>
            <span aria-hidden="true">·</span>
            <a className="whitespace-nowrap" href={identity.linkedin}>
              LinkedIn
            </a>
            {site ? (
              <>
                <span aria-hidden="true">·</span>
                <a className="whitespace-nowrap" href={identity.portfolioUrl}>
                  {site}
                </a>
              </>
            ) : null}
          </p>
        </header>

        <section className="mt-3">
          <h2 className="border-b border-black/15 pb-1 text-[0.7rem] font-medium tracking-[0.14em] uppercase">
            {copy.summary}
          </h2>
          <p className="mt-1 text-[0.8rem] leading-[1.3]">{localized.resumeSummary}</p>
        </section>

        <section className="mt-3">
          <h2 className="border-b border-black/15 pb-1 text-[0.7rem] font-medium tracking-[0.14em] uppercase">
            {copy.experience}
          </h2>
          {experience.map((job) => (
            <div key={job.org} className="resume-block mt-2">
              <div className="flex items-baseline justify-between gap-4 text-[0.8rem]">
                <p className="font-medium">
                  {es ? job.roleEs : job.role}
                  {" · "}
                  {es ? job.orgEs : job.org}
                  <span className="font-normal">
                    {" · "}
                    {es ? job.locationEs : job.location}
                  </span>
                </p>
                <p className="shrink-0">
                  {start(job)} — {end(job)}
                </p>
              </div>
              <ul className="mt-1 list-disc space-y-0 pl-4 text-[0.8rem] leading-[1.3]">
                {(es ? job.bulletsEs : job.bullets).map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="mt-3">
          <h2 className="border-b border-black/15 pb-1 text-[0.7rem] font-medium tracking-[0.14em] uppercase">
            {copy.systems}
          </h2>
          {proof
            .filter((item) => item.inResume)
            .map((item) => (
              <div key={item.key} className="resume-block mt-2">
                <p className="text-[0.8rem] font-medium">
                  {item.url ? <a href={item.url}>{item.name}</a> : item.name}
                  <span className="font-normal"> · {es ? item.kindEs : item.kind}</span>
                </p>
                <p className="text-[0.8rem] leading-[1.3]">{item[locale].short}</p>
              </div>
            ))}
          {projects.map((project) => (
            <div key={project.name} className="resume-block mt-2">
              <p className="text-[0.8rem]">
                <span className="font-medium">{project.name}</span>
                {" · "}
                {project.stack}
                {" · "}
                <a href={project.repo}>{copy.repo}</a>
                {" · "}
                <a href={project.demo}>{copy.demo}</a>
              </p>
              <p className="text-[0.8rem] leading-[1.3]">{project[locale].line}</p>
            </div>
          ))}
        </section>

        <section className="mt-3">
          <h2 className="border-b border-black/15 pb-1 text-[0.7rem] font-medium tracking-[0.14em] uppercase">
            {copy.skills}
          </h2>
          <ul className="mt-1 space-y-0 text-[0.8rem] leading-[1.3]">
            {skillGroups.map((group) => (
              <li key={group.en}>
                <span className="font-medium">{es ? group.es : group.en}: </span>
                {(es && "itemsEs" in group && group.itemsEs ? group.itemsEs : group.items).join(", ")}
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-3 grid grid-cols-[3fr_2fr] gap-6">
          <section>
            <h2 className="border-b border-black/15 pb-1 text-[0.7rem] font-medium tracking-[0.14em] uppercase">
              {copy.education}
            </h2>
            <p className="mt-1 text-[0.8rem] leading-[1.3]">
              <span className="font-medium">{es ? education.es : education.en}</span>
              {" · "}
              {education.school}
              {" · "}
              {es ? education.datesEs : education.dates}
            </p>
          </section>
          <section>
            <h2 className="border-b border-black/15 pb-1 text-[0.7rem] font-medium tracking-[0.14em] uppercase">
              {copy.languages}
            </h2>
            <p className="mt-1 text-[0.8rem] leading-[1.3]">{es ? languages.es : languages.en}</p>
          </section>
        </div>
      </div>
    </article>
  );
}
