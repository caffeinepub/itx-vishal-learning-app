import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CourseModule {
    id: bigint;
    title: string;
    description: string;
    courseId: bigint;
    orderIndex: bigint;
}
export interface EnrollmentRequest {
    courseId: bigint;
}
export interface Lesson {
    id: bigint;
    moduleId: bigint;
    title: string;
    content: string;
    orderIndex: bigint;
}
export interface UserProfile {
    name: string;
}
export interface Course {
    id: bigint;
    title: string;
    thumbnailUrl: string;
    published: boolean;
    description: string;
    category: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    completeLesson(lessonId: bigint): Promise<void>;
    createCourse(course: Course): Promise<void>;
    createCourseModule(courseModule: CourseModule): Promise<void>;
    createLesson(lesson: Lesson): Promise<void>;
    deleteCourse(courseId: bigint): Promise<void>;
    deleteCourseModule(moduleId: bigint): Promise<void>;
    deleteLesson(lessonId: bigint): Promise<void>;
    enrollInCourse(request: EnrollmentRequest): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCompletedLessons(): Promise<Array<bigint>>;
    getCourse(courseId: bigint): Promise<Course>;
    getCourses(): Promise<Array<Course>>;
    getEnrolledCourses(): Promise<Array<bigint>>;
    getLessonsForModule(moduleId: bigint): Promise<Array<Lesson>>;
    getModulesForCourse(courseId: bigint): Promise<Array<CourseModule>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCourse(courseId: bigint, course: Course): Promise<void>;
    updateCourseModule(moduleId: bigint, courseModule: CourseModule): Promise<void>;
    updateLesson(lessonId: bigint, lesson: Lesson): Promise<void>;
}
