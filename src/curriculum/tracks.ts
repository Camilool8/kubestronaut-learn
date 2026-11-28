import type { ChapterDef } from "./chapters";

export type TrackId = "foundations" | "workloads-net" | "ops-security" | "ecosystem-ai";

export interface TrackDef {
  id: TrackId;
  chapterIds: readonly string[];
}

export interface CurriculumTrack {
  id: TrackId;
  firstChapterId: string;
  lastChapterId: string;
  chapters: ChapterDef[];
  lessonCount: number;
  readyCount: number;
}

export const TRACKS: readonly TrackDef[] = [
  { id: "foundations", chapterIds: ["00", "01", "02", "03"] },
  { id: "workloads-net", chapterIds: ["04", "05", "06", "07", "08"] },
  { id: "ops-security", chapterIds: ["09", "10", "11", "12", "13", "14", "15", "16"] },
  { id: "ecosystem-ai", chapterIds: ["17", "18", "19", "20"] },
] as const;

export function groupChaptersByTrack(chapters: readonly ChapterDef[]): CurriculumTrack[] {
  const byId = new Map(chapters.map((ch) => [ch.id, ch]));
  return TRACKS.map((track) => {
    const list = track.chapterIds.map((id) => byId.get(id)).filter((ch): ch is ChapterDef => !!ch);
    const lessonCount = list.reduce((sum, ch) => sum + ch.lessons.length, 0);
    const readyCount = list.reduce((sum, ch) => sum + ch.lessons.filter((l) => l.status === "ready").length, 0);
    return {
      id: track.id,
      firstChapterId: list[0]?.id ?? track.chapterIds[0]!,
      lastChapterId: list[list.length - 1]?.id ?? track.chapterIds[track.chapterIds.length - 1]!,
      chapters: list,
      lessonCount,
      readyCount,
    };
  });
}

export function trackForChapter(chapterId: string): TrackDef | undefined {
  return TRACKS.find((track) => track.chapterIds.includes(chapterId));
}
