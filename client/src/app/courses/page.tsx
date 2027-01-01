
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL;

type Course = {
  _id: string;
  courseName: string;
  courseCode: string;
  department: string;
  duration: number;
  totalSemesters: number;
  description: string;
  status: "Active" | "Inactive";
};

type Subject = {
  _id: string;
  subjectName: string;
  subjectCode: string;
  course: {
    _id: string;
    courseName: string;
    courseCode: string;
  };
  semester: number;
  credits: number;
  description: string;
  status: "Active" | "Inactive";
};

const emptyCourse = {
  courseName: "",
  courseCode: "",
  department: "",
  duration: 3,
  totalSemesters: 6,
  description: "",
  status: "Active",
};

const emptySubject = {
  subjectName: "",
  subjectCode: "",
  course: "",
  semester: 1,
  credits: 3,
  description: "",
  status: "Active",
};

export default function CoursesPage() {
  const router = useRouter();

  const [tab, setTab] = useState<"courses" | "subjects">("courses");
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [subjectForm, setSubjectForm] = useState(emptySubject);

  const headers = (): HeadersInit => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const courseParams = new URLSearchParams();
      if (search.trim() && tab === "courses") {
        courseParams.set("search", search.trim());
      }
      if (department !== "All" && tab === "courses") {
        courseParams.set("department", department);
      }

      const subjectParams = new URLSearchParams();
      if (search.trim() && tab === "subjects") {
        subjectParams.set("search", search.trim());
      }

      const [courseResponse, subjectResponse] = await Promise.all([
        fetch(`${API}/courses?${courseParams}`, { headers: headers() }),
        fetch(`${API}/subjects?${subjectParams}`, { headers: headers() }),
      ]);

      const courseData = await courseResponse.json();
      const subjectData = await subjectResponse.json();

      if (!courseResponse.ok) {
        throw new Error(courseData.message || "Could not load courses");
      }

      if (!subjectResponse.ok) {
        throw new Error(subjectData.message || "Could not load subjects");
      }

      setCourses(courseData.courses || []);
      setSubjects(subjectData.subjects || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      router.replace("/login");
      return;
    }

    loadData();
  }, [search, department, tab]);

  const openAdd = () => {
    setEditingId(null);
    setError("");

    if (tab === "courses") {
      setCourseForm(emptyCourse);
    } else {
      setSubjectForm({
        ...emptySubject,
        course: courses[0]?._id || "",
      });
    }

    setModal(true);
  };

  const editCourse = (item: Course) => {
    setEditingId(item._id);
    setCourseForm({
      courseName: item.courseName,
      courseCode: item.courseCode,
      department: item.department,
      duration: item.duration,
      totalSemesters: item.totalSemesters,
      description: item.description || "",
      status: item.status,
    });
    setError("");
    setModal(true);
  };

  const editSubject = (item: Subject) => {
    setEditingId(item._id);
    setSubjectForm({
      subjectName: item.subjectName,
      subjectCode: item.subjectCode,
      course: item.course?._id || "",
      semester: item.semester,
      credits: item.credits,
      description: item.description || "",
      status: item.status,
    });
    setError("");
    setModal(true);
  };

  const saveRecord = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const endpoint = tab === "courses" ? "courses" : "subjects";
      const body = tab === "courses" ? courseForm : subjectForm;

      const response = await fetch(
        `${API}/${endpoint}${editingId ? `/${editingId}` : ""}`,
        {
          method: editingId ? "PUT" : "POST",
          headers: headers(),
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save record");
      }

      setModal(false);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const deleteRecord = async (id: string) => {
    const label = tab === "courses" ? "course" : "subject";

    if (!window.confirm(`Are you sure you want to delete this ${label}?`)) {
      return;
    }

    try {
      const endpoint = tab === "courses" ? "courses" : "subjects";

      const response = await fetch(`${API}/${endpoint}/${id}`, {
        method: "DELETE",
        headers: headers(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete record");
      }

      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const activeCourses = courses.filter(
    (item) => item.status === "Active"
  ).length;

  const activeSubjects = subjects.filter(
    (item) => item.status === "Active"
  ).length;

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 bg-slate-900 p-5 text-white lg:block">
          <div className="mb-10 flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2">
              <GraduationCap size={25} />
            </div>
            <div>
              <h2 className="text-lg font-bold">Smart Campus</h2>
              <p className="text-xs text-slate-400">Management System</p>
            </div>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => router.push("/dashboard")}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800"
            >
              <LayoutDashboard size={19} /> Dashboard
            </button>

            <button
              onClick={() => router.push("/students")}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800"
            >
              <Users size={19} /> Students
            </button>

            <button
              onClick={() => router.push("/faculty")}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800"
            >
              <GraduationCap size={19} /> Faculty
            </button>

            <button className="flex w-full items-center gap-3 rounded-lg bg-blue-600 px-4 py-3 font-medium">
              <BookOpen size={19} /> Courses & Subjects
            </button>
          </nav>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              router.replace("/login");
            }}
            className="mt-12 w-full rounded-lg bg-slate-800 px-4 py-3 text-left text-sm hover:bg-slate-700"
          >
            Logout
          </button>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1">
          <header className="border-b bg-white px-4 py-5 sm:px-8">
            <h1 className="text-xl font-bold sm:text-2xl">
              Course & Subject Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage academic courses and subjects.
            </p>
          </header>

          <section className="space-y-6 p-4 sm:p-8">

            {/* Statistics */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Total Courses</p>
                <h2 className="mt-2 text-3xl font-bold">{courses.length}</h2>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Active Courses</p>
                <h2 className="mt-2 text-3xl font-bold">{activeCourses}</h2>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Total Subjects</p>
                <h2 className="mt-2 text-3xl font-bold">{subjects.length}</h2>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Active Subjects</p>
                <h2 className="mt-2 text-3xl font-bold">{activeSubjects}</h2>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setTab("courses");
                  setSearch("");
                  setDepartment("All");
                }}
                className={`rounded-lg px-5 py-3 font-medium ${
                  tab === "courses"
                    ? "bg-blue-600 text-white"
                    : "border bg-white text-slate-600"
                }`}
              >
                <BookOpen className="mr-2 inline" size={18} />
                Courses
              </button>

              <button
                onClick={() => {
                  setTab("subjects");
                  setSearch("");
                  setDepartment("All");
                }}
                className={`rounded-lg px-5 py-3 font-medium ${
                  tab === "subjects"
                    ? "bg-blue-600 text-white"
                    : "border bg-white text-slate-600"
                }`}
              >
                <GraduationCap className="mr-2 inline" size={18} />
                Subjects
              </button>
            </div>

            {/* Search and actions */}
            <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 shadow-sm sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    tab === "courses"
                      ? "Search courses..."
                      : "Search subjects..."
                  }
                  className={`${inputClass} pl-10`}
                />
              </div>

              {tab === "courses" && (
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className={inputClass + " sm:max-w-52"}
                >
                  <option value="All">All Departments</option>
                  <option value="BSc IT">BSc IT</option>
                  <option value="BCA">BCA</option>
                  <option value="BBA">BBA</option>
                  <option value="BCom">BCom</option>
                  <option value="MCA">MCA</option>
                  <option value="MBA">MBA</option>
                  <option value="Engineering">Engineering</option>
                </select>
              )}

              <button
                onClick={openAdd}
                className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
              >
                <Plus className="mr-1 inline" size={18} />
                Add {tab === "courses" ? "Course" : "Subject"}
              </button>
            </div>

            {error && !modal && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Records table */}
            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
              <div className="border-b px-5 py-4">
                <h2 className="font-semibold">
                  {tab === "courses" ? "Course List" : "Subject List"}
                </h2>
              </div>

              {loading ? (
                <p className="p-8 text-center text-slate-500">
                  Loading records...
                </p>
              ) : tab === "courses" ? (
                courses.length === 0 ? (
                  <p className="p-8 text-center text-slate-500">
                    No courses found.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left text-sm">
                      <thead className="bg-slate-50 text-slate-500">
                        <tr>
                          <th className="p-4">Course</th>
                          <th className="p-4">Code</th>
                          <th className="p-4">Department</th>
                          <th className="p-4">Duration</th>
                          <th className="p-4">Semesters</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {courses.map((item) => (
                          <tr key={item._id} className="hover:bg-slate-50">
                            <td className="p-4 font-semibold">
                              {item.courseName}
                            </td>
                            <td className="p-4">{item.courseCode}</td>
                            <td className="p-4">{item.department}</td>
                            <td className="p-4">{item.duration} years</td>
                            <td className="p-4">{item.totalSemesters}</td>
                            <td className="p-4">
                              <span className={`rounded-full px-3 py-1 text-xs ${
                                item.status === "Active"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}>
                                {item.status}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => editCourse(item)}
                                  className="rounded-lg bg-amber-50 p-2 text-amber-600"
                                  title="Edit course"
                                >
                                  <Pencil size={16} />
                                </button>
                                <button
                                  onClick={() => deleteRecord(item._id)}
                                  className="rounded-lg bg-red-50 p-2 text-red-600"
                                  title="Delete course"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : subjects.length === 0 ? (
                <p className="p-8 text-center text-slate-500">
                  No subjects found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="p-4">Subject</th>
                        <th className="p-4">Code</th>
                        <th className="p-4">Course</th>
                        <th className="p-4">Semester</th>
                        <th className="p-4">Credits</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {subjects.map((item) => (
                        <tr key={item._id} className="hover:bg-slate-50">
                          <td className="p-4 font-semibold">
                            {item.subjectName}
                          </td>
                          <td className="p-4">{item.subjectCode}</td>
                          <td className="p-4">
                            {item.course?.courseName || "Course unavailable"}
                          </td>
                          <td className="p-4">{item.semester}</td>
                          <td className="p-4">{item.credits}</td>
                          <td className="p-4">
                            <span className={`rounded-full px-3 py-1 text-xs ${
                              item.status === "Active"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => editSubject(item)}
                                className="rounded-lg bg-amber-50 p-2 text-amber-600"
                                title="Edit subject"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                onClick={() => deleteRecord(item._id)}
                                className="rounded-lg bg-red-50 p-2 text-red-600"
                                title="Delete subject"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-5 sm:p-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId ? "Edit" : "Add"}{" "}
                  {tab === "courses" ? "Course" : "Subject"}
                </h2>
                <p className="text-sm text-slate-500">
                  Enter the information below.
                </p>
              </div>
              <button
                onClick={() => setModal(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <form onSubmit={saveRecord} className="space-y-4">
              {tab === "courses" ? (
                <>
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Course Name *
                    </label>
                    <input
                      required
                      value={courseForm.courseName}
                      onChange={(e) => setCourseForm({
                        ...courseForm,
                        courseName: e.target.value,
                      })}
                      placeholder="Bachelor of Science in IT"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Course Code *
                    </label>
                    <input
                      required
                      value={courseForm.courseCode}
                      onChange={(e) => setCourseForm({
                        ...courseForm,
                        courseCode: e.target.value,
                      })}
                      placeholder="BSCIT"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Department *
                    </label>
                    <select
                      required
                      value={courseForm.department}
                      onChange={(e) => setCourseForm({
                        ...courseForm,
                        department: e.target.value,
                      })}
                      className={inputClass}
                    >
                      <option value="">Select Department</option>
                      <option value="BSc IT">BSc IT</option>
                      <option value="BCA">BCA</option>
                      <option value="BBA">BBA</option>
                      <option value="BCom">BCom</option>
                      <option value="MCA">MCA</option>
                      <option value="MBA">MBA</option>
                      <option value="Engineering">Engineering</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Duration (Years) *
                      </label>
                      <input
                        required
                        type="number"
                        min="1"
                        value={courseForm.duration}
                        onChange={(e) => setCourseForm({
                          ...courseForm,
                          duration: Number(e.target.value),
                        })}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Semesters *
                      </label>
                      <input
                        required
                        type="number"
                        min="1"
                        value={courseForm.totalSemesters}
                        onChange={(e) => setCourseForm({
                          ...courseForm,
                          totalSemesters: Number(e.target.value),
                        })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={courseForm.description}
                      onChange={(e) => setCourseForm({
                        ...courseForm,
                        description: e.target.value,
                      })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Status
                    </label>
                    <select
                      value={courseForm.status}
                      onChange={(e) => setCourseForm({
                        ...courseForm,
                        status: e.target.value as "Active" | "Inactive",
                      })}
                      className={inputClass}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Subject Name *
                    </label>
                    <input
                      required
                      value={subjectForm.subjectName}
                      onChange={(e) => setSubjectForm({
                        ...subjectForm,
                        subjectName: e.target.value,
                      })}
                      placeholder="Web Development"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Subject Code *
                    </label>
                    <input
                      required
                      value={subjectForm.subjectCode}
                      onChange={(e) => setSubjectForm({
                        ...subjectForm,
                        subjectCode: e.target.value,
                      })}
                      placeholder="BSCIT501"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Select Course *
                    </label>
                    <select
                      required
                      value={subjectForm.course}
                      onChange={(e) => setSubjectForm({
                        ...subjectForm,
                        course: e.target.value,
                      })}
                      className={inputClass}
                    >
                      <option value="">Select Course</option>
                      {courses.map((course) => (
                        <option key={course._id} value={course._id}>
                          {course.courseName} ({course.courseCode})
                        </option>
                      ))}
                    </select>
                    {courses.length === 0 && (
                      <p className="mt-1 text-xs text-amber-600">
                        Add a course first before adding a subject.
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Semester *
                      </label>
                      <input
                        required
                        type="number"
                        min="1"
                        value={subjectForm.semester}
                        onChange={(e) => setSubjectForm({
                          ...subjectForm,
                          semester: Number(e.target.value),
                        })}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Credits *
                      </label>
                      <input
                        required
                        type="number"
                        min="1"
                        value={subjectForm.credits}
                        onChange={(e) => setSubjectForm({
                          ...subjectForm,
                          credits: Number(e.target.value),
                        })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={subjectForm.description}
                      onChange={(e) => setSubjectForm({
                        ...subjectForm,
                        description: e.target.value,
                      })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Status
                    </label>
                    <select
                      value={subjectForm.status}
                      onChange={(e) => setSubjectForm({
                        ...subjectForm,
                        status: e.target.value as "Active" | "Inactive",
                      })}
                      className={inputClass}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="rounded-lg border px-5 py-2.5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    saving ||
                    (tab === "subjects" && courses.length === 0)
                  }
                  className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update"
                    : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

