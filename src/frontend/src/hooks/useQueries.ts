import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Course, CourseModule, Lesson } from "../backend";
import { useActor } from "./useActor";

export function useGetCourses() {
  const { actor, isFetching } = useActor();
  return useQuery<Course[]>({
    queryKey: ["courses"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCourses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCourse(courseId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Course>({
    queryKey: ["course", courseId.toString()],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getCourse(courseId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetModulesForCourse(courseId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<CourseModule[]>({
    queryKey: ["modules", courseId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getModulesForCourse(courseId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetLessonsForModule(moduleId: bigint, enabled = true) {
  const { actor, isFetching } = useActor();
  return useQuery<Lesson[]>({
    queryKey: ["lessons", moduleId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLessonsForModule(moduleId);
    },
    enabled: !!actor && !isFetching && enabled,
  });
}

export function useGetEnrolledCourses() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint[]>({
    queryKey: ["enrolledCourses"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEnrolledCourses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCompletedLessons() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint[]>({
    queryKey: ["completedLessons"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCompletedLessons();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useEnrollInCourse() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (courseId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.enrollInCourse({ courseId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrolledCourses"] });
    },
  });
}

export function useCompleteLesson() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (lessonId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.completeLesson(lessonId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["completedLessons"] });
    },
  });
}

export function useCreateCourse() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (course: Course) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.createCourse(course);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });
}

export function useUpdateCourse() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      courseId,
      course,
    }: { courseId: bigint; course: Course }) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.updateCourse(courseId, course);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });
}

export function useDeleteCourse() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (courseId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.deleteCourse(courseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });
}

export function useCreateModule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (module: CourseModule) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.createCourseModule(module);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["modules", variables.courseId.toString()],
      });
    },
  });
}

export function useUpdateModule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      moduleId,
      module,
    }: { moduleId: bigint; module: CourseModule }) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.updateCourseModule(moduleId, module);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["modules", variables.module.courseId.toString()],
      });
    },
  });
}

export function useDeleteModule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      moduleId,
      courseId: _courseId,
    }: { moduleId: bigint; courseId: bigint }) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.deleteCourseModule(moduleId);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["modules", variables.courseId.toString()],
      });
    },
  });
}

export function useCreateLesson() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (lesson: Lesson) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.createLesson(lesson);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["lessons", variables.moduleId.toString()],
      });
    },
  });
}

export function useUpdateLesson() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      lessonId,
      lesson,
    }: { lessonId: bigint; lesson: Lesson }) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.updateLesson(lessonId, lesson);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["lessons", variables.lesson.moduleId.toString()],
      });
    },
  });
}

export function useDeleteLesson() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      lessonId,
      moduleId: _moduleId,
    }: { lessonId: bigint; moduleId: bigint }) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.deleteLesson(lessonId);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["lessons", variables.moduleId.toString()],
      });
    },
  });
}
