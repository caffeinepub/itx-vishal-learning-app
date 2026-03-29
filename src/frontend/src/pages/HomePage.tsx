import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BookOpen,
  Cloud,
  Code,
  Network,
  Shield,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Course } from "../backend";
import { useGetCourses } from "../hooks/useQueries";

const CATEGORIES = ["All", "Networking", "Security", "Cloud", "Programming"];

const CATEGORY_ICONS: Record<string, typeof Network> = {
  Networking: Network,
  Security: Shield,
  Cloud: Cloud,
  Programming: Code,
};

const STATS = [
  { icon: BookOpen, label: "Courses", value: "50+" },
  { icon: Users, label: "Students", value: "12K+" },
  { icon: Award, label: "Certifications", value: "8" },
  { icon: Zap, label: "Lessons", value: "500+" },
];

function CourseCard({ course, index }: { course: Course; index: number }) {
  const Icon = CATEGORY_ICONS[course.category] || BookOpen;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      viewport={{ once: true }}
      className="card-glow"
      data-ocid={`home.course.card.${index + 1}`}
    >
      <Link to="/courses/$courseId" params={{ courseId: course.id.toString() }}>
        <div className="bg-card border border-border rounded-xl overflow-hidden h-full flex flex-col">
          {course.thumbnailUrl ? (
            <div className="aspect-video bg-secondary overflow-hidden">
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="aspect-video bg-secondary flex items-center justify-center">
              <Icon className="w-12 h-12 text-primary/40" />
            </div>
          )}
          <div className="p-5 flex flex-col flex-1 gap-3">
            <Badge variant="secondary" className="self-start text-xs">
              {course.category}
            </Badge>
            <h3 className="font-display font-semibold text-foreground line-clamp-2">
              {course.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
              {course.description}
            </p>
            <div className="flex items-center gap-1 text-primary text-sm font-medium">
              View Course <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const { data: courses, isLoading } = useGetCourses();

  const featured = courses
    ? (activeCategory === "All"
        ? courses.filter((c) => c.published)
        : courses.filter((c) => c.published && c.category === activeCategory)
      ).slice(0, 6)
    : [];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden hero-mesh grid-pattern">
        <div className="container mx-auto px-4 py-24 md:py-36 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 text-sm text-primary mb-6">
              <Zap className="w-4 h-4" />
              Professional IT Learning Platform
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-extrabold text-foreground leading-tight mb-6">
              ITX <span className="text-primary">Vishal</span>
              <br />
              Learning App
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl leading-relaxed">
              Master Networking, Security, Cloud, and Programming with
              structured courses designed by industry experts.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                size="lg"
                asChild
                data-ocid="hero.browse.button"
                className="gap-2"
              >
                <Link to="/courses">
                  Browse Courses <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                data-ocid="hero.learn.button"
              >
                <Link to="/courses">Explore Free Lessons</Link>
              </Button>
            </div>
          </motion.div>
        </div>
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src="/assets/generated/hero-learning.dim_1400x600.jpg"
            alt=""
            className="w-full h-full object-cover opacity-20"
          />
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card/30">
        <div className="container mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="flex flex-col items-center gap-2"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-primary" />
              </div>
              <span className="font-display text-3xl font-bold text-foreground">
                {stat.value}
              </span>
              <span className="text-sm text-muted-foreground">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              Featured Courses
            </h2>
            <p className="text-muted-foreground mt-1">
              Build real-world skills with expert-led content
            </p>
          </div>
          <Button variant="outline" asChild data-ocid="home.view-all.button">
            <Link to="/courses">View All Courses</Link>
          </Button>
        </div>

        <Tabs
          value={activeCategory}
          onValueChange={setActiveCategory}
          className="mb-8"
        >
          <TabsList className="bg-secondary">
            {CATEGORIES.map((cat) => (
              <TabsTrigger key={cat} value={cat} data-ocid="home.category.tab">
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {["a", "b", "c", "d", "e", "f"].map((k) => (
              <div
                key={k}
                className="rounded-xl overflow-hidden border border-border"
                data-ocid="home.courses.loading_state"
              >
                <Skeleton className="aspect-video w-full" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div
            className="text-center py-20 text-muted-foreground"
            data-ocid="home.courses.empty_state"
          >
            <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg">No courses found in this category yet.</p>
            <p className="text-sm mt-1">
              Check back soon — new content is being added.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((course, i) => (
              <CourseCard
                key={course.id.toString()}
                course={course}
                index={i}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
