import { NotebookText, Presentation, BookOpen } from "lucide-react";
import content from "./content.json";
import index from "./search-index.json";
import type { PresentationEntry } from "../types/content";
import { withBasePath } from "../utils/dataHelpers";

export const sections = {
  "work-logs": { title: "Work logs", icon: NotebookText, label: "Work log" },
  presentations: {
    title: "Presentations",
    icon: Presentation,
    label: "Presentation",
  },
  manuals: { title: "Manuals", icon: BookOpen, label: "Manual" },
};
export type Section = keyof typeof sections;
export const keys = Object.keys(sections) as Section[];

const manuals = [
  [
    "HDSoC DAQ",
    "hdsoc_daq",
    "Set up, operate, and troubleshoot the data acquisition system for Nalu HDSoC FMC boards.",
  ],
  [
    "PIONEER ML",
    "pioneerml",
    "Build machine learning pipelines for PIONEER reconstruction with model plugins, PyTorch training, and evaluation.",
  ],
  [
    "Test Stand DAQ",
    "teststand_daq",
    "Configure the modified g-2 DAQ for PIONEER test stands, from hardware and networking to MIDAS frontends.",
  ],
  [
    "Flexible DQM",
    "flexible_dqm",
    "Configure data quality monitoring for different data sources and troubleshoot a MIDAS experiment.",
  ],
];

export function dateLabel(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function week(name: string) {
  const dates = name.match(/\d{2}_\d{2}_\d{4}/g);
  if (dates?.length !== 2) return name.replace(/\.html$/, "");
  const [start, end] = dates.map((d) => d.split("_").reverse().join("-"));
  const first =
    start.slice(0, 4) === end.slice(0, 4)
      ? dateLabel(start).split(",")[0]
      : dateLabel(start);
  return (
    first +
    " – " +
    (start.slice(0, 7) === end.slice(0, 7)
      ? dateLabel(end).split(" ").slice(1).join(" ")
      : dateLabel(end))
  );
}

export type Entry = {
  section: Section;
  title: string;
  file: string;
  url: string;
  date: string;
  slides?: number;
  text: string;
};

const texts = new Map(index.map((item) => [item.fileName, item.text]));
function documentEntry(item: PresentationEntry, section: Section): Entry {
  return {
    section,
    file: item.fileName,
    url: withBasePath(item.url),
    title:
      section === "work-logs"
        ? week(item.title)
        : item.title.replaceAll("_", "/"),
    date: item.createdDate ?? "",
    slides: item.slides,
    text: texts.get(item.fileName) ?? "",
  };
}

export const archive: Entry[] = [
  ...content.workLogs.map((item) => documentEntry(item, "work-logs")),
  ...content.presentations.map((item) => documentEntry(item, "presentations")),
  ...manuals.map(([title, id, text]): Entry => ({
    title,
    section: "manuals",
    text,
    file: id,
    date: "",
    url: "https://jaca230.github.io/" + id + "_manual/",
  })),
];
export const refreshed = dateLabel(content.generatedAt);

const searchable = archive.map((item) => ({
  item,
  heading: (item.title + " " + item.file + " " + item.date).toLowerCase(),
  body: item.text.toLowerCase(),
}));

export function search(
  scope: string,
  year: string,
  terms: string[],
  sort: string,
) {
  return searchable
    .flatMap(({ item, heading, body }) => {
      if (
        (scope && scope !== item.section) ||
        (year && !item.date.startsWith(year))
      )
        return [];
      let score = 0;
      let offset = Infinity;
      for (const term of terms) {
        const position = body.indexOf(term);
        if (heading.includes(term)) score++;
        else if (position < 0) return [];
        if (position >= 0) offset = Math.min(offset, position);
      }
      const start = Math.max(0, offset - 65);
      const snippet =
        item.section === "manuals"
          ? item.text
          : isFinite(offset)
            ? (start ? "…" : "") +
              item.text.slice(start, start + 185) +
              (start + 185 < body.length ? "…" : "")
            : "";
      return [{ item, score, snippet }];
    })
    .sort((a, b) => {
      if (sort === "title" || sort === "reverse")
        return (
          a.item.title.localeCompare(b.item.title) * (sort === "title" ? 1 : -1)
        );
      if (sort === "more" || sort === "less")
        return (
          ((a.item.slides ?? 0) - (b.item.slides ?? 0)) *
          (sort === "more" ? -1 : 1)
        );
      if (sort === "best" && a.score !== b.score) return b.score - a.score;
      if (!a.item.date || !b.item.date)
        return Number(!!b.item.date) - Number(!!a.item.date);
      return a.item.date.localeCompare(b.item.date) * (sort === "old" ? 1 : -1);
    });
}
