
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  Users,
  GraduationCap,
  Menu,
  LayoutDashboard,
  BookOpen,
  UserRound,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL;

type Faculty = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  employeeId: string;
  department: string;
  designation: string;
  qualification: string;
  experience: number;
  gender: string;
  address: string;
  status: "Active" | "Inactive";
};

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  employeeId: "",
  department: "",
  designation: "",
  qualification: "",
  experience: 0,
  gender: "",
  address: "",
  status: "Active",
};

export default function FacultyPage() {
  const router = useRouter();

  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [profile, setProfile] = useState<Faculty | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const departments = [
    "BSc IT",
    "BCA",
    "BBA",
    "BCom",
    "MCA",
    "MBA",
    "Engineering",
  ];

  const getHeaders = (): HeadersInit => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
  });

  const loadFaculty = async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (department !== "All") params.set("department", department);

      const response = await fetch(
        `${API}/faculty?${params.toString()}`,
        { headers: getHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load faculty");
      }

      setFaculty(data.faculty || []);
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

    loadFaculty();
  }, [search, department]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (item: Faculty) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      email: item.email,
      phone: item.phone,
      employeeId: item.employeeId,
      department: item.department,
      designation: item.designation,
      qualification: item.qualification,
      experience: item.experience,
      gender: item.gender,
      address: item.address || "",
      status: item.status,
    });
    setError("");
    setModalOpen(true);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "experience" ? Number(value) : value,
    }));
  };

  const saveFaculty = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const url = editingId
        ? `${API}/faculty/${editingId}`
        : `${API}/faculty`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save faculty");
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadFaculty();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const deleteFaculty = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this faculty member?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/faculty/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete faculty");
      }

      await loadFaculty();
      if (profile?._id === id) setProfile(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const activeCount = faculty.filter(
    (item) => item.status === "Active"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white p-5 transition-transform lg:static lg:translate-x-0 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="mb-10 flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2">
              <GraduationCap size={25} />
            </div>
            <div>
              <h2 className="font-bold text-lg">Smart Campus</h2>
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
              className="flex w-full items-center gap-3 rounded-lg bg-blue-600 px-4 py-3 font-medium"
            >
              <UserRound size={19} /> Faculty
            </button>

            <button
              onClick={() => router.push("/courses")}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800"
            >
              <BookOpen size={19} /> Courses
            </button>
          </nav>

          <div className="absolute bottom-5 left-5 right-5">
            <button
              onClick={() => {
                localStorage.removeItem("token");
                router.replace("/login");
              }}
              className="w-full rounded-lg bg-slate-800 px-4 py-3 text-left text-sm hover:bg-slate-700"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex items-center justify-between border-b bg-white px-4 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
              >
                <Menu size={22} />
              </button>

              <div>
                <h1 className="text-xl font-bold sm:text-2xl">
                  Faculty Management
                </h1>
                <p className="text-sm text-slate-500">
                  Manage college faculty information
                </p>
              </div>
            </div>

            <div className="hidden rounded-full bg-blue-50 p-3 text-blue-600 sm:block">
              <GraduationCap size={23} />
            </div>
          </header>

          <section className="space-y-6 p-4 sm:p-8">

            {/* Statistics */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Total Faculty</p>
                    <h2 className="mt-2 text-3xl font-bold">
                      {faculty.length}
                    </h2>
                  </div>
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Users size={25} />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Active Faculty</p>
                    <h2 className="mt-2 text-3xl font-bold">
                      {activeCount}
                    </h2>
                  </div>
                  <div className="rounded-xl bg-green-50 p-3 text-green-600">
                    <UserRound size={25} />
                  </div>
                </div>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

                <div className="relative flex-1">
                  <Search
                    size={19}
                    className="absolute left-3 top-3 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Search by name, email, ID or designation..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-lg border py-2.5 pl-10 pr-4 outline-none focus:border-blue-500"
                  />
                </div>

                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="rounded-lg border px-4 py-2.5 outline-none focus:border-blue-500"
                >
                  <option value="All">All Departments</option>
                  {departments.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <button
                  onClick={openAddModal}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
                >
                  <Plus size={19} /> Add Faculty
                </button>
              </div>
            </div>

            {/* Faculty Table */}
            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
              <div className="border-b px-5 py-4">
                <h2 className="font-semibold">Faculty List</h2>
                <p className="text-sm text-slate-500">
                  All registered faculty members
                </p>
              </div>

              {error && !modalOpen && (
                <p className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              {loading ? (
                <p className="p-8 text-center text-slate-500">
                  Loading faculty...
                </p>
              ) : faculty.length === 0 ? (
                <p className="p-8 text-center text-slate-500">
                  No faculty members found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-5 py-4">Faculty</th>
                        <th className="px-5 py-4">Employee ID</th>
                        <th className="px-5 py-4">Department</th>
                        <th className="px-5 py-4">Designation</th>
                        <th className="px-5 py-4">Experience</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {faculty.map((item) => (
                        <tr key={item._id} className="hover:bg-slate-50">
                          <td className="px-5 py-4">
                            <p className="font-semibold">{item.name}</p>
                            <p className="text-xs text-slate-500">
                              {item.email}
                            </p>
                          </td>

                          <td className="px-5 py-4">{item.employeeId}</td>
                          <td className="px-5 py-4">{item.department}</td>
                          <td className="px-5 py-4">{item.designation}</td>
                          <td className="px-5 py-4">
                            {item.experience} years
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                item.status === "Active"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setProfile(item)}
                                title="View Profile"
                                className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                              >
                                <Eye size={17} />
                              </button>

                              <button
                                onClick={() => openEditModal(item)}
                                title="Edit"
                                className="rounded-lg bg-amber-50 p-2 text-amber-600 hover:bg-amber-100"
                              >
                                <Pencil size={17} />
                              </button>

                              <button
                                onClick={() => deleteFaculty(item._id)}
                                title="Delete"
                                className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                              >
                                <Trash2 size={17} />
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-7">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId ? "Edit Faculty" : "Add Faculty"}
                </h2>
                <p className="text-sm text-slate-500">
                  Enter faculty information below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            {error && (
              <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <form onSubmit={saveFaculty} className="grid gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Faculty Name *
                </label>
                <input
                  required
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter faculty name"
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Employee ID *
                </label>
                <input
                  required
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleChange}
                  placeholder="FAC001"
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Email *
                </label>
                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="faculty@example.com"
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Phone *
                </label>
                <input
                  required
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Department *
                </label>
                <select
                  required
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  className="w-full rounded-lg border px-3 py-2.5"
                >
                  <option value="">Select Department</option>
                  {departments.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Designation *
                </label>
                <input
                  required
                  name="designation"
                  value={form.designation}
                  onChange={handleChange}
                  placeholder="Assistant Professor"
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Qualification *
                </label>
                <input
                  required
                  name="qualification"
                  value={form.qualification}
                  onChange={handleChange}
                  placeholder="MCA, PhD, etc."
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  min="0"
                  name="experience"
                  value={form.experience}
                  onChange={handleChange}
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Gender *
                </label>
                <select
                  required
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="w-full rounded-lg border px-3 py-2.5"
                >
                  <option value="">Select Gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-lg border px-3 py-2.5"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium">
                  Address
                </label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Enter address"
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border px-5 py-2.5 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Faculty"
                    : "Save Faculty"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Faculty Profile */}
      {profile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Faculty Profile</h2>
              <button
                onClick={() => setProfile(null)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="mb-5 flex items-center gap-4">
              <div className="rounded-full bg-blue-100 p-4 text-blue-700">
                <UserRound size={30} />
              </div>
              <div>
                <h3 className="text-lg font-bold">{profile.name}</h3>
                <p className="text-sm text-slate-500">
                  {profile.designation}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <p><strong>Employee ID:</strong> {profile.employeeId}</p>
              <p><strong>Email:</strong> {profile.email}</p>
              <p><strong>Phone:</strong> {profile.phone}</p>
              <p><strong>Department:</strong> {profile.department}</p>
              <p><strong>Qualification:</strong> {profile.qualification}</p>
              <p><strong>Experience:</strong> {profile.experience} years</p>
              <p><strong>Gender:</strong> {profile.gender}</p>
              <p><strong>Address:</strong> {profile.address || "Not provided"}</p>
              <p><strong>Status:</strong> {profile.status}</p>
            </div>

            <button
              onClick={() => setProfile(null)}
              className="mt-6 w-full rounded-lg bg-blue-600 py-2.5 text-white hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
