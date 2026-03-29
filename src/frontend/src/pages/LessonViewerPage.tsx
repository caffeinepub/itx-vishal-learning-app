import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  BookOpen,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Loader2,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { CourseModule, Lesson } from "../backend";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCompleteLesson,
  useGetCompletedLessons,
  useGetCourse,
  useGetModulesForCourse,
} from "../hooks/useQueries";

function useLessonsForModules(modules: CourseModule[] | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<{ module: CourseModule; lessons: Lesson[] }[]>({
    queryKey: [
      "allLessons",
      (modules || []).map((m) => m.id.toString()).join(","),
    ],
    queryFn: async () => {
      if (!actor || !modules) return [];
      const results = await Promise.all(
        modules.map(async (mod) => ({
          module: mod,
          lessons: await actor.getLessonsForModule(mod.id),
        })),
      );
      return results;
    },
    enabled: !!actor && !isFetching && !!modules && modules.length > 0,
  });
}

export default function LessonViewerPage() {
  const params = useParams({ strict: false }) as {
    courseId?: string;
    lessonId?: string;
  };
  const courseId = BigInt(params.courseId || "0");
  const lessonId = BigInt(params.lessonId || "0");
  const navigate = useNavigate();

  const { data: course } = useGetCourse(courseId);
  const { data: modules } = useGetModulesForCourse(courseId);
  const { data: completedLessons } = useGetCompletedLessons();
  const { identity } = useInternetIdentity();

  const sortedModules = (modules || [])
    .slice()
    .sort((a, b) => Number(a.orderIndex - b.orderIndex));
  const { data: moduleLessons, isLoading } = useLessonsForModules(
    sortedModules.length > 0 ? sortedModules : undefined,
  );

  const completedSet = new Set(
    (completedLessons || []).map((id) => id.toString()),
  );
  const completeMutation = useCompleteLesson();

  // Flatten all lessons in order
  const allLessons: { lesson: Lesson; moduleTitle: string }[] = (
    moduleLessons || []
  ).flatMap((ml) =>
    ml.lessons
      .slice()
      .sort((a, b) => Number(a.orderIndex - b.orderIndex))
      .map((l) => ({ lesson: l, moduleTitle: ml.module.title })),
  );

  const currentIndex = allLessons.findIndex(
    (l) => l.lesson.id.toString() === lessonId.toString(),
  );
  const currentEntry =
    currentIndex >= 0 ? allLessons[currentIndex] : allLessons[0];
  const currentLesson = currentEntry?.lesson;

  const prevLesson =
    currentIndex > 0 ? allLessons[currentIndex - 1]?.lesson : null;
  const nextLesson =
    currentIndex < allLessons.length - 1
      ? allLessons[currentIndex + 1]?.lesson
      : null;

  const totalLessons = allLessons.length;
  const completedCount = allLessons.filter((l) =>
    completedSet.has(l.lesson.id.toString()),
  ).length;
  const progressPct =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const handleComplete = async () => {
    if (!currentLesson) return;
    try {
      await completeMutation.mutateAsync(currentLesson.id);
      toast.success("Lesson marked as complete!");
      if (nextLesson) {
        navigate({
          to: "/courses/$courseId/lessons/$lessonId",
          params: {
            courseId: courseId.toString(),
            lessonId: nextLesson.id.toString(),
          },
        });
      }
    } catch {
      toast.error("Failed to complete lesson.");
    }
  };

  if (isLoading) {
    return (
      <div
        className="flex h-[calc(100vh-4rem)]"
        data-ocid="lesson.loading_state"
      >
        <div className="w-72 border-r border-border p-4 hidden lg:block">
          {["a", "b", "c", "d", "e"].map((k) => (
            <Skeleton key={k} className="h-8 w-full mb-2" />
          ))}
        </div>
        <div className="flex-1 p-8">
          <Skeleton className="h-10 w-2/3 mb-6" />
          <Skeleton className="h-4 w-full mb-3" />
          <Skeleton className="h-4 w-5/6 mb-3" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 border-r border-border bg-card/40 shrink-0">
        <div className="p-4 border-b border-border">
          <Link
            to="/courses/$courseId"
            params={{ courseId: courseId.toString() }}
            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mb-3"
            data-ocid="lesson.back.link"
          >
            <ChevronLeft className="w-3 h-3" /> Back to Course
          </Link>
          <h2 className="font-display font-bold text-sm text-foreground line-clamp-2">
            {course?.title}
          </h2>
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>
                {completedCount}/{totalLessons} complete
              </span>
              <span>{progressPct}%</span>
            </div>
            <Progress value={progressPct} className="h-1.5" />
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-3 space-y-4">
            {(moduleLessons || []).map((ml) => (
              <div key={ml.module.id.toString()}>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">
                  {ml.module.title}
                </p>
                {ml.lessons
                  .slice()
                  .sort((a, b) => Number(a.orderIndex - b.orderIndex))
                  .map((lesson, li) => {
                    const isActive =
                      lesson.id.toString() === lessonId.toString();
                    const isDone = completedSet.has(lesson.id.toString());
                    return (
                      <Link
                        key={lesson.id.toString()}
                        to="/courses/$courseId/lessons/$lessonId"
                        params={{
                          courseId: courseId.toString(),
                          lessonId: lesson.id.toString(),
                        }}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors mb-1 ${
                          isActive ? "lesson-active" : "hover:bg-secondary"
                        }`}
                        data-ocid={`lesson.sidebar.link.${li + 1}`}
                      >
                        {isDone ? (
                          <CheckCheck className="w-4 h-4 shrink-0 text-accent" />
                        ) : isActive ? (
                          <BookOpen className="w-4 h-4 shrink-0 text-primary" />
                        ) : (
                          <Circle className="w-4 h-4 shrink-0 text-muted-foreground/40" />
                        )}
                        <span
                          className={`line-clamp-2 ${isDone ? "text-muted-foreground line-through" : isActive ? "text-foreground font-medium" : "text-muted-foreground"}`}
                        >
                          {lesson.title}
                        </span>
                      </Link>
                    );
                  })}
              </div>
            ))}
          </div>
        </ScrollArea>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <ScrollArea className="flex-1">
          <div className="max-w-3xl mx-auto px-6 py-10">
            {currentLesson ? (
              <motion.div
                key={currentLesson.id.toString()}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-2">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    {currentEntry?.moduleTitle}
                  </p>
                </div>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-8">
                  {currentLesson.title}
                </h1>
                <Separator className="mb-8" />
                <div className="prose prose-invert prose-sm max-w-none text-foreground/90 leading-relaxed">
                  {currentLesson.content
                    .split("\n")
                    .filter((para) => para.trim())
                    .map((para) => (
                      <p
                        key={para.slice(0, 60)}
                        className="mb-4 text-base text-muted-foreground"
                      >
                        {para}
                      </p>
                    ))}
                </div>
              </motion.div>
            ) : (
              <div
                className="flex flex-col items-center py-24 text-muted-foreground"
                data-ocid="lesson.empty_state"
              >
                <BookOpen className="w-12 h-12 mb-4 opacity-20" />
                <p>No lesson selected.</p>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Navigation bar */}
        {currentLesson && (
          <div className="border-t border-border bg-card/60 backdrop-blur-sm px-6 py-4 flex items-center justify-between gap-4 shrink-0">
            <Button
              variant="outline"
              size="sm"
              disabled={!prevLesson}
              onClick={() =>
                prevLesson &&
                navigate({
                  to: "/courses/$courseId/lessons/$lessonId",
                  params: {
                    courseId: courseId.toString(),
                    lessonId: prevLesson.id.toString(),
                  },
                })
              }
              data-ocid="lesson.prev.button"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Previous
            </Button>

            <div className="flex items-center gap-3">
              {identity && !completedSet.has(currentLesson.id.toString()) && (
                <Button
                  size="sm"
                  onClick={handleComplete}
                  disabled={completeMutation.isPending}
                  data-ocid="lesson.complete.button"
                  className="gap-1"
                >
                  {completeMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  Mark Complete
                </Button>
              )}
              {completedSet.has(currentLesson.id.toString()) && (
                <span
                  className="flex items-center gap-1 text-sm text-accent"
                  data-ocid="lesson.completed.success_state"
                >
                  <CheckCircle2 className="w-4 h-4" /> Completed
                </span>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              disabled={!nextLesson}
              onClick={() =>
                nextLesson &&
                navigate({
                  to: "/courses/$courseId/lessons/$lessonId",
                  params: {
                    courseId: courseId.toString(),
                    lessonId: nextLesson.id.toString(),
                  },
                })
              }
              data-ocid="lesson.next.button"
            >
              Next <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
