import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cloud,
  Code,
  Loader2,
  Lock,
  Network,
  Shield,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { CourseModule, Lesson } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useEnrollInCourse,
  useGetCompletedLessons,
  useGetCourse,
  useGetEnrolledCourses,
  useGetLessonsForModule,
  useGetModulesForCourse,
} from "../hooks/useQueries";

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Networking: Network,
  Security: Shield,
  Cloud: Cloud,
  Programming: Code,
};

function ModuleLessons({
  module,
  completedSet,
  isEnrolled,
  courseId,
}: {
  module: CourseModule;
  completedSet: Set<string>;
  isEnrolled: boolean;
  courseId: string;
}) {
  const { data: lessons, isLoading } = useGetLessonsForModule(module.id);
  const sorted = (lessons || [])
    .slice()
    .sort((a, b) => Number(a.orderIndex - b.orderIndex));

  return (
    <div className="space-y-1">
      {isLoading && (
        <div className="space-y-2 py-2">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-5/6" />
        </div>
      )}
      {sorted.map((lesson, li) => (
        <LessonRow
          key={lesson.id.toString()}
          lesson={lesson}
          index={li}
          isCompleted={completedSet.has(lesson.id.toString())}
          isEnrolled={isEnrolled}
          courseId={courseId}
        />
      ))}
    </div>
  );
}

function LessonRow({
  lesson,
  index,
  isCompleted,
  isEnrolled,
  courseId,
}: {
  lesson: Lesson;
  index: number;
  isCompleted: boolean;
  isEnrolled: boolean;
  courseId: string;
}) {
  if (!isEnrolled) {
    return (
      <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground">
        <Lock className="w-4 h-4 shrink-0" />
        <span>{lesson.title}</span>
      </div>
    );
  }
  return (
    <Link
      to="/courses/$courseId/lessons/$lessonId"
      params={{ courseId, lessonId: lesson.id.toString() }}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-secondary ${
        isCompleted ? "text-muted-foreground" : "text-foreground"
      }`}
      data-ocid={`course.lesson.link.${index + 1}`}
    >
      {isCompleted ? (
        <CheckCircle2 className="w-4 h-4 shrink-0 text-accent" />
      ) : (
        <ChevronRight className="w-4 h-4 shrink-0 text-primary" />
      )}
      <span className={isCompleted ? "line-through opacity-60" : ""}>
        {lesson.title}
      </span>
    </Link>
  );
}

export default function CourseDetailPage() {
  const params = useParams({ strict: false }) as { courseId?: string };
  const courseId = BigInt(params.courseId || "0");

  const { data: course, isLoading: courseLoading } = useGetCourse(courseId);
  const { data: modules, isLoading: modulesLoading } =
    useGetModulesForCourse(courseId);
  const { data: enrolledIds } = useGetEnrolledCourses();
  const { data: completedLessons } = useGetCompletedLessons();
  const { identity, login } = useInternetIdentity();
  const enrollMutation = useEnrollInCourse();

  const [expandedModules, setExpandedModules] = useState<string[]>([]);

  const isEnrolled = (enrolledIds || []).some(
    (id) => id.toString() === courseId.toString(),
  );
  const completedSet = new Set(
    (completedLessons || []).map((id) => id.toString()),
  );

  const sortedModules = (modules || [])
    .slice()
    .sort((a, b) => Number(a.orderIndex - b.orderIndex));

  const Icon = course ? CATEGORY_ICONS[course.category] || BookOpen : BookOpen;

  const handleEnroll = async () => {
    if (!identity) {
      login();
      return;
    }
    try {
      await enrollMutation.mutateAsync(courseId);
      toast.success("Enrolled successfully!");
    } catch {
      toast.error("Failed to enroll. Please try again.");
    }
  };

  if (courseLoading) {
    return (
      <div
        className="container mx-auto px-4 py-12"
        data-ocid="course-detail.loading_state"
      >
        <Skeleton className="h-8 w-32 mb-6" />
        <Skeleton className="h-12 w-3/4 mb-4" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    );
  }

  if (!course) {
    return (
      <div
        className="container mx-auto px-4 py-12 text-center"
        data-ocid="course-detail.error_state"
      >
        <p className="text-muted-foreground">Course not found.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/courses">Back to Courses</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Course header */}
      <div className="bg-card/50 border-b border-border">
        <div className="container mx-auto px-4 py-10">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
            data-ocid="course-detail.back.link"
          >
            <ArrowLeft className="w-4 h-4" /> All Courses
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col lg:flex-row gap-8"
          >
            <div className="flex-1">
              <Badge variant="secondary" className="mb-3">
                {course.category}
              </Badge>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                {course.title}
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {course.description}
              </p>
            </div>
            <div className="lg:w-80 shrink-0">
              <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                <div className="aspect-video bg-secondary rounded-lg overflow-hidden flex items-center justify-center">
                  {course.thumbnailUrl ? (
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Icon className="w-16 h-16 text-primary/30" />
                  )}
                </div>
                {isEnrolled ? (
                  <>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="text-primary font-medium">
                          {completedSet.size} completed
                        </span>
                      </div>
                      <Progress value={20} className="h-2" />
                    </div>
                    <Button
                      className="w-full"
                      asChild
                      data-ocid="course-detail.continue.button"
                    >
                      <Link
                        to="/courses/$courseId/lessons/$lessonId"
                        params={{
                          courseId: courseId.toString(),
                          lessonId: sortedModules[0] ? "0" : "0",
                        }}
                      >
                        Continue Learning
                      </Link>
                    </Button>
                  </>
                ) : (
                  <Button
                    className="w-full"
                    onClick={handleEnroll}
                    disabled={enrollMutation.isPending}
                    data-ocid="course-detail.enroll.button"
                  >
                    {enrollMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                        Enrolling…
                      </>
                    ) : identity ? (
                      "Enroll Now"
                    ) : (
                      "Login to Enroll"
                    )}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Modules */}
      <div className="container mx-auto px-4 py-10">
        <h2 className="font-display text-2xl font-bold mb-6">Course Content</h2>
        {modulesLoading ? (
          <div
            className="space-y-3"
            data-ocid="course-detail.modules.loading_state"
          >
            {["a", "b", "c"].map((k) => (
              <Skeleton key={k} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : sortedModules.length === 0 ? (
          <div
            className="text-center py-16 text-muted-foreground"
            data-ocid="course-detail.modules.empty_state"
          >
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No modules yet. Check back soon!</p>
          </div>
        ) : (
          <Accordion
            type="multiple"
            value={expandedModules}
            onValueChange={setExpandedModules}
            className="space-y-3"
          >
            {sortedModules.map((mod, mi) => (
              <AccordionItem
                key={mod.id.toString()}
                value={mod.id.toString()}
                className="border border-border rounded-xl overflow-hidden bg-card px-0"
                data-ocid={`course-detail.module.item.${mi + 1}`}
              >
                <AccordionTrigger className="px-5 py-4 hover:bg-secondary/40 transition-colors [&>svg]:hidden">
                  <div className="flex items-center gap-3 text-left w-full">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-primary text-sm font-bold">
                        {mi + 1}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{mod.title}</p>
                      {mod.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {mod.description}
                        </p>
                      )}
                    </div>
                    <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform data-[state=open]:rotate-180" />
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-5 pb-4">
                  <ModuleLessons
                    module={mod}
                    completedSet={completedSet}
                    isEnrolled={isEnrolled}
                    courseId={courseId.toString()}
                  />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </div>
  );
}
