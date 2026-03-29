import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Cloud,
  Code,
  Network,
  Search,
  Shield,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import type { Course } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCourses, useGetEnrolledCourses } from "../hooks/useQueries";

const CATEGORIES = ["All", "Networking", "Security", "Cloud", "Programming"];

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Networking: Network,
  Security: Shield,
  Cloud: Cloud,
  Programming: Code,
};

function CourseCard({
  course,
  isEnrolled,
  index,
}: { course: Course; isEnrolled: boolean; index: number }) {
  const Icon = CATEGORY_ICONS[course.category] || BookOpen;
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      className="card-glow"
      data-ocid={`courses.item.${index + 1}`}
    >
      <Link to="/courses/$courseId" params={{ courseId: course.id.toString() }}>
        <div className="bg-card border border-border rounded-xl overflow-hidden h-full flex flex-col">
          {course.thumbnailUrl ? (
            <div className="aspect-video overflow-hidden">
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="aspect-video bg-secondary/60 flex items-center justify-center">
              <Icon className="w-14 h-14 text-primary/30" />
            </div>
          )}
          <div className="p-5 flex flex-col gap-3 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="text-xs">
                {course.category}
              </Badge>
              {isEnrolled && (
                <Badge
                  variant="outline"
                  className="text-xs border-primary/40 text-primary"
                >
                  Enrolled
                </Badge>
              )}
            </div>
            <h3 className="font-display font-semibold text-foreground line-clamp-2 flex-1">
              {course.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-3">
              {course.description}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-auto"
              data-ocid={`courses.view.button.${index + 1}`}
            >
              {isEnrolled ? "Continue Learning" : "View Course"}
            </Button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function CoursesPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const { data: courses, isLoading } = useGetCourses();
  const { data: enrolledIds } = useGetEnrolledCourses();
  const { identity } = useInternetIdentity();

  const filtered = useMemo(() => {
    if (!courses) return [];
    return courses.filter((c) => {
      if (!c.published) return false;
      const matchCat =
        activeCategory === "All" || c.category === activeCategory;
      const matchSearch =
        search === "" ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [courses, activeCategory, search]);

  const enrolledSet = useMemo(
    () => new Set((enrolledIds || []).map((id) => id.toString())),
    [enrolledIds],
  );

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-2">
          All Courses
        </h1>
        <p className="text-muted-foreground">
          Structured learning paths for IT professionals
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search courses…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-ocid="courses.search_input"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground shrink-0" />
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                activeCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="courses.filter.tab"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {!identity && (
        <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-xl text-sm text-muted-foreground">
          <strong className="text-primary">Tip:</strong> Log in to enroll in
          courses and track your progress.
        </div>
      )}

      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          data-ocid="courses.loading_state"
        >
          {["a", "b", "c", "d", "e", "f", "g", "h"].map((k) => (
            <div
              key={k}
              className="rounded-xl border border-border overflow-hidden"
            >
              <Skeleton className="aspect-video" />
              <div className="p-4 space-y-3">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="flex flex-col items-center py-24 text-muted-foreground"
          data-ocid="courses.empty_state"
        >
          <BookOpen className="w-14 h-14 mb-4 opacity-20" />
          <p className="text-xl font-medium">No courses found</p>
          <p className="text-sm mt-1">
            Try a different search or category filter.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            {filtered.length} course{filtered.length !== 1 ? "s" : ""} found
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((course, i) => (
              <CourseCard
                key={course.id.toString()}
                course={course}
                isEnrolled={enrolledSet.has(course.id.toString())}
                index={i}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
