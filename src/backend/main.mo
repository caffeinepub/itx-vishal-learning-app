import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  module Course {
    public func compare(course1 : Course, course2 : Course) : Order.Order {
      Text.compare(course1.title, course2.title);
    };
  };
  type Course = {
    id : Nat;
    title : Text;
    description : Text;
    category : Text;
    thumbnailUrl : Text;
    published : Bool;
  };

  module CourseModule {
    public func compareByOrderIndex(module1 : CourseModule, module2 : CourseModule) : Order.Order {
      Nat.compare(module1.orderIndex, module2.orderIndex);
    };
  };
  type CourseModule = {
    id : Nat;
    courseId : Nat;
    title : Text;
    description : Text;
    orderIndex : Nat;
  };

  module Lesson {
    public func compareByOrderIndex(lesson1 : Lesson, lesson2 : Lesson) : Order.Order {
      Nat.compare(lesson1.orderIndex, lesson2.orderIndex);
    };
  };
  type Lesson = {
    id : Nat;
    moduleId : Nat;
    title : Text;
    content : Text;
    orderIndex : Nat;
  };

  type Enrollment = {
    user : Principal;
    courseId : Nat;
    progress : Nat;
  };

  type EnrollmentRequest = {
    courseId : Nat;
  };

  type LessonProgress = {
    user : Principal;
    lessonId : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  let courses = Map.empty<Nat, Course>();
  let courseModules = Map.empty<Nat, CourseModule>();
  let lessons = Map.empty<Nat, Lesson>();
  let enrollments = Map.empty<Principal, List.List<Nat>>();
  let completedLessons = Map.empty<Principal, List.List<Nat>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextCourseId = 1;
  var nextModuleId = 1;
  var nextLessonId = 1;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Public read operations - accessible to all including guests
  public query func getCourses() : async [Course] {
    courses.values().toArray().sort();
  };

  public query func getCourse(courseId : Nat) : async Course {
    switch (courses.get(courseId)) {
      case (null) { Runtime.trap("Course not found") };
      case (?course) { course };
    };
  };

  public query func getModulesForCourse(courseId : Nat) : async [CourseModule] {
    courseModules.values().toArray().filter(func(m) { m.courseId == courseId }).sort(CourseModule.compareByOrderIndex);
  };

  public query func getLessonsForModule(moduleId : Nat) : async [Lesson] {
    lessons.values().toArray().filter(func(l) { l.moduleId == moduleId }).sort(Lesson.compareByOrderIndex);
  };

  // Admin-only: Create operations
  public shared ({ caller }) func createCourse(course : Course) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create courses");
    };

    let newCourse = {
      course with
      id = nextCourseId;
      published = false;
    };
    courses.add(nextCourseId, newCourse);
    nextCourseId += 1;
  };

  public shared ({ caller }) func createCourseModule(courseModule : CourseModule) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create modules");
    };

    let newModule = {
      courseModule with
      id = nextModuleId;
    };
    courseModules.add(nextModuleId, newModule);
    nextModuleId += 1;
  };

  public shared ({ caller }) func createLesson(lesson : Lesson) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create lessons");
    };

    let newLesson = {
      lesson with
      id = nextLessonId;
    };
    lessons.add(nextLessonId, newLesson);
    nextLessonId += 1;
  };

  // Admin-only: Update operations
  public shared ({ caller }) func updateCourse(courseId : Nat, course : Course) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update courses");
    };

    switch (courses.get(courseId)) {
      case (null) { Runtime.trap("Course not found") };
      case (?_) {
        let updatedCourse = {
          course with
          id = courseId;
        };
        courses.add(courseId, updatedCourse);
      };
    };
  };

  public shared ({ caller }) func updateCourseModule(moduleId : Nat, courseModule : CourseModule) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update modules");
    };

    switch (courseModules.get(moduleId)) {
      case (null) { Runtime.trap("Module not found") };
      case (?_) {
        let updatedModule = {
          courseModule with
          id = moduleId;
        };
        courseModules.add(moduleId, updatedModule);
      };
    };
  };

  public shared ({ caller }) func updateLesson(lessonId : Nat, lesson : Lesson) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update lessons");
    };

    switch (lessons.get(lessonId)) {
      case (null) { Runtime.trap("Lesson not found") };
      case (?_) {
        let updatedLesson = {
          lesson with
          id = lessonId;
        };
        lessons.add(lessonId, updatedLesson);
      };
    };
  };

  // Admin-only: Delete operations
  public shared ({ caller }) func deleteCourse(courseId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete courses");
    };

    switch (courses.get(courseId)) {
      case (null) { Runtime.trap("Course not found") };
      case (?_) {
        courses.remove(courseId);
      };
    };
  };

  public shared ({ caller }) func deleteCourseModule(moduleId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete modules");
    };

    switch (courseModules.get(moduleId)) {
      case (null) { Runtime.trap("Module not found") };
      case (?_) {
        courseModules.remove(moduleId);
      };
    };
  };

  public shared ({ caller }) func deleteLesson(lessonId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete lessons");
    };

    switch (lessons.get(lessonId)) {
      case (null) { Runtime.trap("Lesson not found") };
      case (?_) {
        lessons.remove(lessonId);
      };
    };
  };

  // User-only: Enrollment operations
  public shared ({ caller }) func enrollInCourse(request : EnrollmentRequest) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can enroll in courses");
    };

    let existingCourses = switch (enrollments.get(caller)) {
      case (null) { List.empty<Nat>() };
      case (?courses) { courses };
    };

    if (existingCourses.toArray().find(func(id) { id == request.courseId }) != null) {
      Runtime.trap("Already enrolled");
    };

    existingCourses.add(request.courseId);
    enrollments.add(caller, existingCourses);
  };

  public shared ({ caller }) func completeLesson(lessonId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete lessons");
    };

    let existingLessons = switch (completedLessons.get(caller)) {
      case (null) { List.empty<Nat>() };
      case (?lessons) { lessons };
    };

    if (existingLessons.toArray().find(func(id) { id == lessonId }) != null) {
      Runtime.trap("Lesson already completed");
    };

    existingLessons.add(lessonId);
    completedLessons.add(caller, existingLessons);
  };

  // User-only: Progress queries (users can only see their own data)
  public query ({ caller }) func getEnrolledCourses() : async [Nat] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view enrollments");
    };

    switch (enrollments.get(caller)) {
      case (null) { [] };
      case (?courses) { courses.toArray() };
    };
  };

  public query ({ caller }) func getCompletedLessons() : async [Nat] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view completed lessons");
    };

    switch (completedLessons.get(caller)) {
      case (null) { [] };
      case (?lessons) { lessons.toArray() };
    };
  };
};
