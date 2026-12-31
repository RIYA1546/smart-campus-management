
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarCheck,
  BookOpen,
  ClipboardList,
  Wallet,
  Search,
  Bell,
  Menu,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  LogOut,
  UserRound,
  Filter,
  RefreshCw
} from "lucide-react";

interface Student {
  _id: string;
  name: string;
  email: string;
  phone: string;
  rollNumber: string;
  department: string;
  semester: number;
  gender: string;
  address: string;
  status: string;
  admissionDate: string;
}

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  rollNumber: "",
  department: "",
  semester: "1",
  gender: "Male",
  address: ""
};

const navigation = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Students", path: "/students", icon: Users },
  { name: "Faculty", path: "/faculty", icon: GraduationCap },
  { name: "Attendance", path: "/attendance", icon: CalendarCheck },
  { name: "Courses", path: "/courses", icon: BookOpen },
  { name: "Assignments", path: "/assignments", icon: ClipboardList },
  { name: "Fees", path: "/fees", icon: Wallet }
];

export default function StudentsPage() {
  const router = useRouter();

  const [students, setStudents] = useState<Student[]>([]);
  const [form, setForm] = useState(emptyForm);

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Student | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const API = process.env.NEXT_PUBLIC_API_URL;

  const getHeaders = (): HeadersInit => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const loadStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (search.trim()) params.set("search", search.trim());
      if (department) params.set("department", department);
      if (semester) params.set("semester", semester);

      const response = await fetch(
        `${API}/students?${params.toString()}`,
        { headers: getHeaders(), cache: "no-store" }
      );

      const result = await response.json();

      if (response.status === 401 || response.status === 403) {
        setError(result.message || "Admin access required. Please log in again.");
        return;
      }

      if (!response.ok) {
        throw new Error(result.message || "Unable to load students");
      }

      setStudents(result.students || []);

    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Server connection failed"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      router.replace("/login");
      return;
    }

    loadStudents();
  }, [search, department, semester]);

  const openAddModal = () => {
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
    setError("");
  };

  const openEditModal = (student: Student) => {
    setForm({
      name: student.name,
      email: student.email,
      phone: student.phone,
      rollNumber: student.rollNumber,
      department: student.department,
      semester: String(student.semester),
      gender: student.gender,
      address: student.address || ""
    });

    setEditingId(student._id);
    setModalOpen(true);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const url = editingId
        ? `${API}/students/${editingId}`
        : `${API}/students`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          ...form,
          semester: Number(form.semester)
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Operation failed");
      }

      setModalOpen(false);
      setSuccess(result.message);

      await loadStudents();

    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API}/students/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Delete failed");
      }

      setSuccess(result.message);
      setSelected(null);
      await loadStudents();

    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete student"
      );
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  };

  return (
    <main className="min-h-screen bg-slate-50 md:flex">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:sticky top-0 left-0 z-50 h-screen w-64
        bg-white border-r border-slate-200 p-5 flex flex-col
        transition-transform duration-300
        ${sidebarOpen
          ? "translate-x-0"
          : "-translate-x-full md:translate-x-0"}
      `}>

        <div className="flex justify-between items-center mb-10">

          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-3 rounded-xl">
              <GraduationCap size={24} />
            </div>

            <div>
              <h1 className="font-bold text-lg text-slate-800">
                Smart Campus
              </h1>
              <p className="text-xs text-slate-400">
                Management System
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden"
            aria-label="Close menu"
          >
            <X />
          </button>

        </div>

        <p className="text-xs font-bold text-slate-400 mb-4">
          MAIN MENU
        </p>

        <nav className="space-y-2 flex-1">

          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <a
                key={item.name}
                href={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                  ${item.name === "Students"
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"}
                `}
              >
                <Icon size={19} />
                {item.name}
              </a>
            );
          })}

        </nav>

        <button
          onClick={logout}
          className="flex items-center gap-3 text-red-500 p-3 hover:bg-red-50 rounded-xl text-sm"
        >
          <LogOut size={19} />
          Logout
        </button>

      </aside>

      {/* Main area */}
      <section className="flex-1 min-w-0">

        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex justify-between items-center">

          <div className="flex items-center gap-3">

            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2"
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="font-bold text-lg text-slate-800">
                Student Management
              </h2>

              <p className="text-xs text-slate-500">
                Manage all registered students
              </p>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <button
              className="p-2 rounded-full bg-slate-100"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <UserRound size={20} />
            </div>

          </div>

        </header>

        <div className="p-4 md:p-8">

          {/* Title */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-7">

            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Students
              </h1>

              <p className="text-sm text-slate-500 mt-1">
                Add, view, update and manage student information.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 font-medium"
            >
              <Plus size={19} />
              Add Student
            </button>

          </div>

          {/* Messages */}
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 text-red-700 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 p-3 rounded-xl bg-green-50 text-green-700 text-sm">
              {success}
            </div>
          )}

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">

            <div className="bg-white border border-slate-200 p-5 rounded-2xl">
              <Users className="text-blue-600 mb-3" />
              <h2 className="text-2xl font-bold text-slate-800">
                {students.length}
              </h2>
              <p className="text-sm text-slate-500">
                Students in current results
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-2xl">
              <GraduationCap className="text-purple-600 mb-3" />
              <h2 className="text-2xl font-bold text-slate-800">
                {students.filter(s => s.status === "Active").length}
              </h2>
              <p className="text-sm text-slate-500">
                Active students in results
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-2xl">
              <BookOpen className="text-orange-600 mb-3" />
              <h2 className="text-2xl font-bold text-slate-800">
                {new Set(students.map(s => s.department)).size}
              </h2>
              <p className="text-sm text-slate-500">
                Departments in results
              </p>
            </div>

          </div>

          {/* Filters */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-5">

            <div className="flex items-center gap-2 mb-4">
              <Filter size={18} className="text-blue-600" />
              <h3 className="font-semibold text-slate-700">
                Search and Filter
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search name, email or roll no."
                  className="w-full border border-slate-200 rounded-xl py-2.5 pl-10 pr-3 outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={department}
                onChange={e => setDepartment(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none"
              >
                <option value="">All Departments</option>
                <option value="BSc IT">BSc IT</option>
                <option value="BCA">BCA</option>
                <option value="BBA">BBA</option>
                <option value="BCom">BCom</option>
                <option value="MCA">MCA</option>
                <option value="MBA">MBA</option>
                <option value="Engineering">Engineering</option>
              </select>

              <select
                value={semester}
                onChange={e => setSemester(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none"
              >
                <option value="">All Semesters</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>

            </div>

          </div>

          {/* Student table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">

            <div className="p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800">
                  All Students
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Student records from MongoDB
                </p>
              </div>

              <button
                onClick={loadStudents}
                className="p-2 border rounded-lg hover:bg-slate-50"
                title="Refresh"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left">

                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Roll Number</th>
                    <th className="px-5 py-4">Department</th>
                    <th className="px-5 py-4">Semester</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {loading ? (
                    <tr>
                      <td colSpan={6} className="text-center p-10 text-slate-500">
                        Loading students...
                      </td>
                    </tr>
                  ) : students.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center p-10 text-slate-500">
                        No students found. Click Add Student to get started.
                      </td>
                    </tr>
                  ) : (
                    students.map(student => (
                      <tr
                        key={student._id}
                        className="hover:bg-slate-50"
                      >

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">

                            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                              {student.name.charAt(0).toUpperCase()}
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {student.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                {student.email}
                              </p>
                            </div>

                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {student.rollNumber}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {student.department}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {student.semester}
                        </td>

                        <td className="px-5 py-4">
                          <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs">
                            {student.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">

                            <button
                              onClick={() => setSelected(student)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                              title="View"
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              onClick={() => openEditModal(student)}
                              className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg"
                              title="Edit"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              onClick={() => handleDelete(student._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              title="Delete"
                            >
                              <Trash2 size={17} />
                            </button>

                          </div>
                        </td>

                      </tr>
                    ))
                  )}

                </tbody>

              </table>

            </div>

          </div>

        </div>

      </section>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-3">

          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-5 md:p-7">

            <div className="flex justify-between items-center mb-6">

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {editingId ? "Edit Student" : "Add New Student"}
                </h2>

                <p className="text-sm text-slate-500">
                  Enter student information below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="p-2 bg-slate-100 rounded-lg"
                aria-label="Close form"
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="text-sm font-medium">Full Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                    className="w-full border rounded-xl p-3 mt-1 outline-none focus:border-blue-500"
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    className="w-full border rounded-xl p-3 mt-1 outline-none focus:border-blue-500"
                    placeholder="student@example.com"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Phone *</label>
                  <input
                    required
                    type="tel"
                    pattern="[0-9]{10}"
                    title="Enter a 10-digit phone number"
                    value={form.phone}
                    onChange={e => setForm({...form, phone: e.target.value})}
                    className="w-full border rounded-xl p-3 mt-1 outline-none focus:border-blue-500"
                    placeholder="10-digit phone number"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Roll Number *</label>
                  <input
                    required
                    value={form.rollNumber}
                    onChange={e => setForm({...form, rollNumber: e.target.value})}
                    className="w-full border rounded-xl p-3 mt-1 outline-none focus:border-blue-500"
                    placeholder="Enter roll number"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Department *</label>
                  <select
                    required
                    value={form.department}
                    onChange={e => setForm({...form, department: e.target.value})}
                    className="w-full border rounded-xl p-3 mt-1 outline-none"
                  >
                    <option value="">Select Department</option>
                    <option>BSc IT</option>
                    <option>BCA</option>
                    <option>BBA</option>
                    <option>BCom</option>
                    <option>MCA</option>
                    <option>MBA</option>
                    <option>Engineering</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Semester *</label>
                  <select
                    required
                    value={form.semester}
                    onChange={e => setForm({...form, semester: e.target.value})}
                    className="w-full border rounded-xl p-3 mt-1 outline-none"
                  >
                    {[1,2,3,4,5,6,7,8].map(s => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Gender *</label>
                  <select
                    value={form.gender}
                    onChange={e => setForm({...form, gender: e.target.value})}
                    className="w-full border rounded-xl p-3 mt-1 outline-none"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Address</label>
                  <input
                    value={form.address}
                    onChange={e => setForm({...form, address: e.target.value})}
                    className="w-full border rounded-xl p-3 mt-1 outline-none"
                    placeholder="Enter address"
                  />
                </div>

              </div>

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">

                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-3 border rounded-xl text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Student"
                      : "Add Student"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* Student Profile */}
      {selected && (
        <div className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-3">

          <div className="bg-white w-full max-w-lg rounded-2xl p-6">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                Student Profile
              </h2>

              <button
                onClick={() => setSelected(null)}
                className="p-2 bg-slate-100 rounded-lg"
                aria-label="Close profile"
              >
                <X />
              </button>
            </div>

            <div className="text-center mb-6">

              <div className="mx-auto w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl font-bold">
                {selected.name.charAt(0).toUpperCase()}
              </div>

              <h3 className="font-bold text-lg mt-3">
                {selected.name}
              </h3>

              <p className="text-sm text-slate-500">
                {selected.rollNumber}
              </p>

            </div>

            <div className="space-y-3 text-sm">

              <p><b>Email:</b> {selected.email}</p>
              <p><b>Phone:</b> {selected.phone}</p>
              <p><b>Department:</b> {selected.department}</p>
              <p><b>Semester:</b> {selected.semester}</p>
              <p><b>Gender:</b> {selected.gender}</p>
              <p><b>Address:</b> {selected.address || "Not provided"}</p>
              <p><b>Status:</b> {selected.status}</p>

            </div>

            <button
              onClick={() => {
                setSelected(null);
                openEditModal(selected);
              }}
              className="w-full bg-blue-600 text-white p-3 rounded-xl mt-6"
            >
              Edit Student
            </button>

          </div>

        </div>
      )}

    </main>
  );
}
