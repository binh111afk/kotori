import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import kanaData from "@/content/kana.json";
import vocabN5Data from "@/content/vocab-n5.json";
import vocabN4Data from "@/content/vocab-n4.json";
import grammarN4Data from "@/content/grammar-n4.json";
import {
  UnitStudy,
  type UnitPayload,
  type KanaUnitItem,
  type VocabUnitItem,
} from "@/components/study/unit-study";
import type { ExerciseData } from "@/components/study/exercise-runner";
import type { GrammarPointData } from "@/components/study/grammar-lessons";

type Params = { unitId: string };

const kanaUnits = kanaData.units as Record<string, { title: string; order: number }>;
const vocabData = { units: [...vocabN5Data.units, ...vocabN4Data.units] };
const n4Units: Record<string, { title: string; order: number }> = Object.fromEntries(
  grammarN4Data.units.map((u) => [u.id, u]),
);

export function generateStaticParams() {
  return [
    ...Object.keys(kanaData.units),
    ...vocabData.units.map((u) => u.id),
    ...grammarN4Data.units.map((u) => u.id),
  ].map((unitId) => ({ unitId }));
}

export async function generateMetadata({ params }: PageProps<"/hoc/[unitId]">): Promise<Metadata> {
  const { unitId } = await params;
  const kanaUnit = kanaUnits[unitId];
  const vocabUnit = vocabData.units.find((u) => u.id === unitId);
  return { title: kanaUnit?.title ?? n4Units[unitId]?.title ?? vocabUnit?.title ?? "Bài học" };
}

async function UnitContent({ unitId, searchParams }: Params & { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");
  const supabase = await createClient();

  let unit: UnitPayload | null = null;
  let grammarPoints: GrammarPointData[] = [];
  let grammarExercises: ExerciseData[] = [];

  if (unitId in kanaUnits) {
    const meta = kanaUnits[unitId];
    unit = {
      kind: "kana",
      id: unitId,
      title: meta.title,
      description: meta.title,
      items: kanaData.items
        .filter((i) => i.unit_id === unitId)
        .map((i) => ({ char: i.char, romaji: i.romaji })),
    };
  } else if (vocabData.units.some((u) => u.id === unitId)) {
    const meta = vocabData.units.find((u) => u.id === unitId)!;
    const [wordsRes, grammarRes, exercisesRes] = await Promise.all([
      supabase
        .from("vocab")
        .select("id,kana,kanji,romaji,meaning_vi,example_jp,example_reading,example_vi")
        .eq("unit_id", unitId)
        .order("order_index"),
      supabase
        .from("grammar_points")
        .select("id,title,structure,explanation_vi,mistakes_vi,examples,source")
        .eq("unit_id", unitId)
        .order("order_index"),
      supabase
        .from("exercises")
        .select("id,type,payload,explanation_vi,item_ref")
        .eq("unit_id", unitId)
        .order("order_index"),
    ]);

    unit = {
      kind: "vocab",
      id: unitId,
      title: meta.title,
      description: meta.description,
      items: (wordsRes.data ?? []) as VocabUnitItem[],
    };
    grammarPoints = (grammarRes.data ?? []) as GrammarPointData[];
    grammarExercises = (exercisesRes.data ?? []) as ExerciseData[];
  } else if (unitId in n4Units) {
    // N4 grammar unit — fetch grammar points + exercises from DB
    const [grammarRes, exercisesRes] = await Promise.all([
      supabase
        .from("grammar_points")
        .select("id,title,structure,explanation_vi,mistakes_vi,examples,source")
        .eq("unit_id", unitId)
        .order("order_index"),
      supabase
        .from("exercises")
        .select("id,type,payload,explanation_vi,item_ref")
        .eq("unit_id", unitId)
        .order("order_index"),
    ]);
    const points = (grammarRes.data ?? []) as GrammarPointData[];
    grammarPoints = points;
    grammarExercises = (exercisesRes.data ?? []) as ExerciseData[];
    unit = {
      kind: "vocab",
      id: unitId,
      title: n4Units[unitId].title,
      description: n4Units[unitId].title,
      items: [],
    };
  }

  if (!unit) notFound();
  const query = await searchParams;
  const initialTab = grammarPoints.length && (query.tab === "nguphap" || (unit.kind === "vocab" && !unit.items.length)) ? "nguphap" : "hoc";

  return (
    <UnitStudy
      key={`${user.id}-${unitId}-${initialTab}`}
      initialTab={initialTab}
      unit={unit}
      allKana={kanaData.items.map((i) => ({ char: i.char, romaji: i.romaji }))}
      grammarPoints={grammarPoints}
      grammarExercises={grammarExercises}
      userId={user.id}
    />
  );
}

export default async function UnitPage({ params, searchParams }: PageProps<"/hoc/[unitId]">) {
  const { unitId } = await params;
  const kanaUnit = kanaUnits[unitId];
  const vocabUnit = vocabData.units.find((u) => u.id === unitId);
  const n4Unit = n4Units[unitId];
  const title = kanaUnit?.title ?? n4Unit?.title ?? vocabUnit?.title ?? "Bài học";
  const back = unitId.startsWith("k") ? "Bảng kana" : unitId.startsWith("n4-u") ? "Ngữ pháp N4" : unitId.startsWith("n4-v") ? "Từ vựng N4" : "Từ vựng N5";

  return (
    <div className="py-6 md:py-8">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/hoc"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-primary-text"
        >
          <ArrowLeft size={16} weight="duotone" />
          {back}
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {vocabUnit?.description && <p className="mt-1 text-sm text-muted">{vocabUnit.description}</p>}
      </div>
      <Suspense fallback={<div aria-hidden className="mx-auto mt-6 h-72 w-full max-w-4xl animate-pulse rounded-2xl bg-surface-2 px-4 sm:px-6 lg:px-8" />}>
        <UnitContent unitId={unitId} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

export type { KanaUnitItem };
