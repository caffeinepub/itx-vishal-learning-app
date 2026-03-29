import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen,
  ChevronDown,
  FileText,
  LayoutList,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Course, CourseModule, Lesson } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateCourse,
  useCreateLesson,
  useCreateModule,
  useDeleteCourse,
  useDeleteLesson,
  useDeleteModule,
  useGetCourses,
  useGetLessonsForModule,
  useGetModulesForCourse,
  useIsAdmin,
  useUpdateCourse,
  useUpdateLesson,
  useUpdateModule,
} from "../hooks/useQueries";

const CATEGORIES = ["Networking", "Security", "Cloud", "Programming", "Other"];

// ---- Course Form ----
interface CourseFormState {
  title: string;
  description: string;
  category: string;
  thumbnailUrl: string;
  published: boolean;
}

const emptyCourseForm = (): CourseFormState => ({
  title: "",
  description: "",
  category: "Networking",
  thumbnailUrl: "",
  published: false,
});

function CourseFormDialog({
  open,
  onClose,
  editCourse,
}: {
  open: boolean;
  onClose: () => void;
  editCourse: Course | null;
}) {
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const [form, setForm] = useState<CourseFormState>(
    editCourse
      ? {
          title: editCourse.title,
          description: editCourse.description,
          category: editCourse.category,
          thumbnailUrl: editCourse.thumbnailUrl,
          published: editCourse.published,
        }
      : emptyCourseForm(),
  );

  const isPending = createCourse.isPending || updateCourse.isPending;

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    try {
      const courseData: Course = {
        id: editCourse?.id ?? BigInt(Date.now()),
        title: form.title,
        description: form.description,
        category: form.category,
        thumbnailUrl: form.thumbnailUrl,
        published: form.published,
      };
      if (editCourse) {
        await updateCourse.mutateAsync({
          courseId: editCourse.id,
          course: courseData,
        });
        toast.success("Course updated!");
      } else {
        await createCourse.mutateAsync(courseData);
        toast.success("Course created!");
      }
      onClose();
    } catch {
      toast.error("Failed to save course.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg" data-ocid="admin.course.dialog">
        <DialogHeader>
          <DialogTitle>{editCourse ? "Edit Course" : "New Course"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Course title"
              data-ocid="admin.course.title.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Course description"
              rows={3}
              data-ocid="admin.course.description.textarea"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                data-ocid="admin.course.category.select"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Thumbnail URL</Label>
              <Input
                value={form.thumbnailUrl}
                onChange={(e) =>
                  setForm({ ...form, thumbnailUrl: e.target.value })
                }
                placeholder="https://…"
                data-ocid="admin.course.thumbnail.input"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Switch
              checked={form.published}
              onCheckedChange={(v) => setForm({ ...form, published: v })}
              data-ocid="admin.course.published.switch"
            />
            <Label>Published</Label>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="admin.course.cancel.button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            data-ocid="admin.course.save.button"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            {editCourse ? "Save Changes" : "Create Course"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Module Form ----
function ModuleFormDialog({
  open,
  onClose,
  courseId,
  editModule,
}: {
  open: boolean;
  onClose: () => void;
  courseId: bigint;
  editModule: CourseModule | null;
}) {
  const createModule = useCreateModule();
  const updateModule = useUpdateModule();
  const [title, setTitle] = useState(editModule?.title || "");
  const [description, setDescription] = useState(editModule?.description || "");
  const [orderIndex, setOrderIndex] = useState(
    editModule?.orderIndex?.toString() || "0",
  );
  const isPending = createModule.isPending || updateModule.isPending;

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    try {
      const mod: CourseModule = {
        id: editModule?.id ?? BigInt(Date.now()),
        courseId,
        title,
        description,
        orderIndex: BigInt(orderIndex || "0"),
      };
      if (editModule) {
        await updateModule.mutateAsync({
          moduleId: editModule.id,
          module: mod,
        });
        toast.success("Module updated!");
      } else {
        await createModule.mutateAsync(mod);
        toast.success("Module created!");
      }
      onClose();
    } catch {
      toast.error("Failed to save module.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-ocid="admin.module.dialog">
        <DialogHeader>
          <DialogTitle>{editModule ? "Edit Module" : "New Module"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Module title"
              data-ocid="admin.module.title.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              data-ocid="admin.module.description.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Order Index</Label>
            <Input
              type="number"
              value={orderIndex}
              onChange={(e) => setOrderIndex(e.target.value)}
              placeholder="0"
              data-ocid="admin.module.order.input"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="admin.module.cancel.button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            data-ocid="admin.module.save.button"
          >
            {isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            {editModule ? "Save Changes" : "Create Module"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Lesson Form ----
function LessonFormDialog({
  open,
  onClose,
  moduleId,
  editLesson,
}: {
  open: boolean;
  onClose: () => void;
  moduleId: bigint;
  editLesson: Lesson | null;
}) {
  const createLesson = useCreateLesson();
  const updateLesson = useUpdateLesson();
  const [title, setTitle] = useState(editLesson?.title || "");
  const [content, setContent] = useState(editLesson?.content || "");
  const [orderIndex, setOrderIndex] = useState(
    editLesson?.orderIndex?.toString() || "0",
  );
  const isPending = createLesson.isPending || updateLesson.isPending;

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    try {
      const lesson: Lesson = {
        id: editLesson?.id ?? BigInt(Date.now()),
        moduleId,
        title,
        content,
        orderIndex: BigInt(orderIndex || "0"),
      };
      if (editLesson) {
        await updateLesson.mutateAsync({ lessonId: editLesson.id, lesson });
        toast.success("Lesson updated!");
      } else {
        await createLesson.mutateAsync(lesson);
        toast.success("Lesson created!");
      }
      onClose();
    } catch {
      toast.error("Failed to save lesson.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl" data-ocid="admin.lesson.dialog">
        <DialogHeader>
          <DialogTitle>{editLesson ? "Edit Lesson" : "New Lesson"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Lesson title"
              data-ocid="admin.lesson.title.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Content</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Lesson content…"
              rows={8}
              data-ocid="admin.lesson.content.textarea"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Order Index</Label>
            <Input
              type="number"
              value={orderIndex}
              onChange={(e) => setOrderIndex(e.target.value)}
              placeholder="0"
              data-ocid="admin.lesson.order.input"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="admin.lesson.cancel.button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            data-ocid="admin.lesson.save.button"
          >
            {isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            {editLesson ? "Save Changes" : "Create Lesson"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Module Row with Lessons ----
function ModuleRow({
  mod,
  onEdit,
  onDelete,
  courseId: _courseId,
}: {
  mod: CourseModule;
  onEdit: (m: CourseModule) => void;
  onDelete: (m: CourseModule) => void;
  courseId: bigint;
}) {
  const { data: lessons, isLoading } = useGetLessonsForModule(mod.id);
  const [lessonDialog, setLessonDialog] = useState<{
    open: boolean;
    edit: Lesson | null;
  }>({ open: false, edit: null });
  const [deleteLesson, setDeleteLesson] = useState<Lesson | null>(null);
  const deleteLessonMut = useDeleteLesson();

  const sortedLessons = (lessons || [])
    .slice()
    .sort((a, b) => Number(a.orderIndex - b.orderIndex));

  return (
    <div className="border border-border rounded-lg overflow-hidden mb-3">
      <div className="flex items-center justify-between px-4 py-3 bg-secondary/30">
        <div className="flex items-center gap-2">
          <LayoutList className="w-4 h-4 text-primary" />
          <span className="font-medium text-sm">{mod.title}</span>
          {mod.description && (
            <span className="text-xs text-muted-foreground">
              — {mod.description}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onEdit(mod)}
            data-ocid="admin.module.edit.button"
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive"
            onClick={() => onDelete(mod)}
            data-ocid="admin.module.delete.button"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
      <div className="px-4 py-3">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-6 w-full" />
          </div>
        ) : (
          <>
            {sortedLessons.map((lesson, li) => (
              <div
                key={lesson.id.toString()}
                className="flex items-center justify-between py-2 border-b border-border/50 last:border-0"
                data-ocid={`admin.lesson.item.${li + 1}`}
              >
                <div className="flex items-center gap-2 text-sm">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span>{lesson.title}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() =>
                      setLessonDialog({ open: true, edit: lesson })
                    }
                    data-ocid={`admin.lesson.edit.button.${li + 1}`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive"
                    onClick={() => setDeleteLesson(lesson)}
                    data-ocid={`admin.lesson.delete.button.${li + 1}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
            {sortedLessons.length === 0 && (
              <p
                className="text-xs text-muted-foreground py-2"
                data-ocid="admin.lessons.empty_state"
              >
                No lessons yet.
              </p>
            )}
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full gap-1 text-xs"
              onClick={() => setLessonDialog({ open: true, edit: null })}
              data-ocid="admin.lesson.open_modal_button"
            >
              <Plus className="w-3 h-3" /> Add Lesson
            </Button>
          </>
        )}
      </div>

      <LessonFormDialog
        open={lessonDialog.open}
        onClose={() => setLessonDialog({ open: false, edit: null })}
        moduleId={mod.id}
        editLesson={lessonDialog.edit}
      />

      <AlertDialog
        open={!!deleteLesson}
        onOpenChange={(o) => !o && setDeleteLesson(null)}
      >
        <AlertDialogContent data-ocid="admin.lesson.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lesson</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteLesson?.title}"? This
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin.lesson.delete.cancel.button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteLessonMut.isPending}
              onClick={async () => {
                if (!deleteLesson) return;
                try {
                  await deleteLessonMut.mutateAsync({
                    lessonId: deleteLesson.id,
                    moduleId: mod.id,
                  });
                  toast.success("Lesson deleted");
                  setDeleteLesson(null);
                } catch {
                  toast.error("Failed to delete lesson.");
                }
              }}
              data-ocid="admin.lesson.delete.confirm.button"
            >
              {deleteLessonMut.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ---- Course Row with Modules ----
function CourseRow({
  course,
  index,
  onEdit,
  onDelete,
}: {
  course: Course;
  index: number;
  onEdit: (c: Course) => void;
  onDelete: (c: Course) => void;
}) {
  const { data: modules, isLoading } = useGetModulesForCourse(course.id);
  const [moduleDialog, setModuleDialog] = useState<{
    open: boolean;
    edit: CourseModule | null;
  }>({ open: false, edit: null });
  const [deleteModule, setDeleteModule] = useState<CourseModule | null>(null);
  const deleteModuleMut = useDeleteModule();
  const sortedModules = (modules || [])
    .slice()
    .sort((a, b) => Number(a.orderIndex - b.orderIndex));

  return (
    <AccordionItem
      value={course.id.toString()}
      className="border border-border rounded-xl overflow-hidden mb-4"
      data-ocid={`admin.course.item.${index + 1}`}
    >
      <AccordionTrigger className="px-5 py-4 hover:bg-secondary/30 [&>svg]:hidden">
        <div className="flex items-center gap-3 w-full">
          <BookOpen className="w-5 h-5 text-primary shrink-0" />
          <div className="flex-1 text-left">
            <p className="font-semibold text-foreground">{course.title}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="secondary" className="text-xs">
                {course.category}
              </Badge>
              {course.published ? (
                <Badge className="text-xs bg-accent/20 text-accent border-accent/30">
                  Published
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs">
                  Draft
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 mr-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(course);
              }}
              data-ocid={`admin.course.edit.button.${index + 1}`}
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(course);
              }}
              data-ocid={`admin.course.delete.button.${index + 1}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform data-[state=open]:rotate-180 shrink-0" />
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-5 pb-5">
        <div className="pt-3">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-muted-foreground">
              Modules ({sortedModules.length})
            </p>
            <Button
              variant="outline"
              size="sm"
              className="gap-1 text-xs"
              onClick={() => setModuleDialog({ open: true, edit: null })}
              data-ocid="admin.module.open_modal_button"
            >
              <Plus className="w-3 h-3" /> Add Module
            </Button>
          </div>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
            </div>
          ) : sortedModules.length === 0 ? (
            <p
              className="text-sm text-muted-foreground py-4 text-center"
              data-ocid="admin.modules.empty_state"
            >
              No modules yet.
            </p>
          ) : (
            sortedModules.map((mod) => (
              <ModuleRow
                key={mod.id.toString()}
                mod={mod}
                courseId={course.id}
                onEdit={(m) => setModuleDialog({ open: true, edit: m })}
                onDelete={(m) => setDeleteModule(m)}
              />
            ))
          )}
        </div>

        <ModuleFormDialog
          open={moduleDialog.open}
          onClose={() => setModuleDialog({ open: false, edit: null })}
          courseId={course.id}
          editModule={moduleDialog.edit}
        />

        <AlertDialog
          open={!!deleteModule}
          onOpenChange={(o) => !o && setDeleteModule(null)}
        >
          <AlertDialogContent data-ocid="admin.module.delete.dialog">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Module</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{deleteModule?.title}"? All
                lessons will be removed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-ocid="admin.module.delete.cancel.button">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground"
                disabled={deleteModuleMut.isPending}
                onClick={async () => {
                  if (!deleteModule) return;
                  try {
                    await deleteModuleMut.mutateAsync({
                      moduleId: deleteModule.id,
                      courseId: course.id,
                    });
                    toast.success("Module deleted");
                    setDeleteModule(null);
                  } catch {
                    toast.error("Failed to delete module.");
                  }
                }}
                data-ocid="admin.module.delete.confirm.button"
              >
                {deleteModuleMut.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Delete"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </AccordionContent>
    </AccordionItem>
  );
}

// ---- Main Admin Page ----
export default function AdminDashboardPage() {
  const { identity, login } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: courses, isLoading: coursesLoading } = useGetCourses();

  const [courseDialog, setCourseDialog] = useState<{
    open: boolean;
    edit: Course | null;
  }>({ open: false, edit: null });
  const [deleteCourse, setDeleteCourse] = useState<Course | null>(null);
  const deleteCourseMut = useDeleteCourse();

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center gap-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          <BookOpen className="w-8 h-8 text-primary" />
        </div>
        <h1 className="font-display text-3xl font-bold">
          Admin Access Required
        </h1>
        <p className="text-muted-foreground">
          Please log in to access the admin dashboard.
        </p>
        <Button onClick={login} data-ocid="admin.login.button">
          Login
        </Button>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div
        className="container mx-auto px-4 py-12"
        data-ocid="admin.loading_state"
      >
        <Skeleton className="h-10 w-48 mb-8" />
        <Skeleton className="h-20 w-full mb-4" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="container mx-auto px-4 py-24 text-center"
        data-ocid="admin.error_state"
      >
        <h2 className="font-display text-2xl font-bold mb-3">Access Denied</h2>
        <p className="text-muted-foreground">
          You don't have admin privileges.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-4xl font-bold text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage courses, modules, and lessons
            </p>
          </div>
        </div>

        <Tabs defaultValue="courses">
          <TabsList className="mb-6 bg-secondary">
            <TabsTrigger value="courses" data-ocid="admin.courses.tab">
              <BookOpen className="w-4 h-4 mr-2" /> Courses
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {(courses || []).length} course(s)
              </p>
              <Button
                onClick={() => setCourseDialog({ open: true, edit: null })}
                className="gap-2"
                data-ocid="admin.course.open_modal_button"
              >
                <Plus className="w-4 h-4" /> New Course
              </Button>
            </div>

            {coursesLoading ? (
              <div
                className="space-y-4"
                data-ocid="admin.courses.loading_state"
              >
                {["a", "b", "c"].map((k) => (
                  <Skeleton key={k} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : (courses || []).length === 0 ? (
              <div
                className="text-center py-20 text-muted-foreground"
                data-ocid="admin.courses.empty_state"
              >
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p className="text-lg">No courses yet.</p>
                <p className="text-sm mt-1">
                  Create your first course to get started.
                </p>
              </div>
            ) : (
              <Accordion type="multiple" className="space-y-0">
                {(courses || []).map((course, i) => (
                  <CourseRow
                    key={course.id.toString()}
                    course={course}
                    index={i}
                    onEdit={(c) => setCourseDialog({ open: true, edit: c })}
                    onDelete={(c) => setDeleteCourse(c)}
                  />
                ))}
              </Accordion>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>

      <CourseFormDialog
        open={courseDialog.open}
        onClose={() => setCourseDialog({ open: false, edit: null })}
        editCourse={courseDialog.edit}
      />

      <AlertDialog
        open={!!deleteCourse}
        onOpenChange={(o) => !o && setDeleteCourse(null)}
      >
        <AlertDialogContent data-ocid="admin.course.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Course</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteCourse?.title}"? This is
              permanent.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin.course.delete.cancel.button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              disabled={deleteCourseMut.isPending}
              onClick={async () => {
                if (!deleteCourse) return;
                try {
                  await deleteCourseMut.mutateAsync(deleteCourse.id);
                  toast.success("Course deleted");
                  setDeleteCourse(null);
                } catch {
                  toast.error("Failed to delete course.");
                }
              }}
              data-ocid="admin.course.delete.confirm.button"
            >
              {deleteCourseMut.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
