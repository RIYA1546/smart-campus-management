
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Users,
  GraduationCap,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  LayoutDashboard,
  BookOpen,
  RefreshCw,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL;

type Person = {
  _id: string;
  name: string;
  email: string;
  rollNumber?: string;
  employeeId?: string;
  department?: string;
};

type Status = "Present" | "Absent" | "Late" | "Leave";

type AttendanceRecord = {
  _id: string;
  personId: string;
  personType: "Student" | "Faculty";
  date: string;
  status: Status;
  remarks?: string;
  person?: Person | null;
};

type Report = {
  present: number;
  late: number;
  absent: number;
  leave: number;
  workingDays: number;
  percentage: number;
};

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

export default function AttendancePage() {
  const router = useRouter();

  const [type, setType] = useState<"Student" | "Faculty">("Student");
  const [date, setDate] = useState(today());
  const [people, setPeople] = useState<Person[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [reportPerson, setReportPerson] = useState("");
  const [from, setFrom] = useState(today().slice(0, 4) + "-01-01");
  const [to, setTo] = useState(today());
  const [report, setReport] = useState<Report | null>(null);
  const [reportRecords, setReportRecords] = useState<AttendanceRecord[]>([]);
  const [reportLoading, setReportLoading] = useState(false);

  const authHeaders = (): HeadersInit => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
  });

  const loadAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const [peopleResponse, attendanceResponse] = await Promise.all([
        fetch(`${API}/attendance/people?type=${type}`, {
          headers: authHeaders(),
        }),
        fetch(
          `${API}/attendance?date=${date}&personType=${type}`,
          { headers: authHeaders() }
        ),
      ]);

      const peopleData = await peopleResponse.json();
      const attendanceData = await attendanceResponse.json();

      if (!peopleResponse.ok) {
        throw new Error(peopleData.message || "Unable to load people");
      }

      if (!attendanceResponse.ok) {
        throw new Error(
          attendanceData.message || "Unable to load attendance"
        );
      }

      const loadedPeople: Person[] = peopleData.people || [];
      const loadedRecords: AttendanceRecord[] =
        attendanceData.attendance || [];

      setPeople(loadedPeople);
      setRecords(loadedRecords);

      const statusMap: Record<string, Status> = {};
      const remarksMap: Record<string, string> = {};

      loadedRecords.forEach((record) => {
        statusMap[record.personId] = record.status;
        remarksMap[record.personId] = record.remarks || "";
      });

      setStatuses(statusMap);
      setRemarks(remarksMap);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load attendance"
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

    loadAttendance();
  }, [type, date]);

  const markStatus = (id: string, status: Status) => {
    setStatuses((previous) => ({
      ...previous,
      [id]: status,
    }));
    setMessage("");
  };

  const saveAttendance = async () => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const entries = people.filter((person) => statuses[person._id]);

      if (entries.length === 0) {
        setError("Please select attendance status for at least one person.");
        return;
      }

      const results = await Promise.all(
        entries.map(async (person) => {
          const response = await fetch(`${API}/attendance/mark`, {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({
              personId: person._id,
              personType: type,
              date,
              status: statuses[person._id],
              remarks: remarks[person._id] || "",
            }),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              `${person.name}: ${data.message || "Save failed"}`
            );
          }

          return data;
        })
      );

      setMessage(`${results.length} attendance record(s) saved successfully.`);
      await loadAttendance();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save attendance"
      );
    } finally {
      setSaving(false);
    }
  };

  const loadReport = async () => {
    if (!reportPerson) {
      setError("Select a person to view their report.");
      return;
    }

    try {
      setReportLoading(true);
      setError("");

      const params = new URLSearchParams({
        personId: reportPerson,
        personType: type,
        from,
        to,
      });

      const response = await fetch(
        `${API}/attendance/report?${params.toString()}`,
        { headers: authHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load report");
      }

      setReport(data.summary);
      setReportRecords(data.attendance || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load report"
      );
      setReport(null);
    } finally {
      setReportLoading(false);
    }
  };

  const filteredPeople = people.filter((person) =>
    `${person.name} ${person.email} ${person.rollNumber || ""} ${
      person.employeeId || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const count = (status: Status) =>
    Object.values(statuses).filter((value) => value === status).length;

  const statusClass = (status: Status, selected: boolean) => {
    const colors: Record<Status, string> = {
      Present: selected
        ? "bg-green-600 text-white border-green-600"
        : "border-green-200 text-green-700 hover:bg-green-50",
      Absent: selected
        ? "bg-red-600 text-white border-red-600"
        : "border-red-200 text-red-700 hover:bg-red-50",
      Late: selected
        ? "bg-amber-500 text-white border-amber-500"
        : "border-amber-200 text-amber-700 hover:bg-amber-50",
      Leave: selected
        ? "bg-blue-600 text-white border-blue-600"
        : "border-blue-200 text-blue-700 hover:bg-blue-50",
    };

    return colors[status];
  };

  const inputClass =
    "rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500";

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

            <button
              onClick={() => router.push("/courses")}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-800"
            >
              <BookOpen size={19} /> Courses
            </button>

            <button className="flex w-full items-center gap-3 rounded-lg bg-blue-600 px-4 py-3">
              <CalendarDays size={19} /> Attendance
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
              Attendance Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage daily student and faculty attendance.
            </p>
          </header>

          <section className="space-y-6 p-4 sm:p-8">

            {/* Type tabs */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setType("Student");
                  setReport(null);
                  setReportPerson("");
                }}
                className={`rounded-lg px-5 py-3 font-medium ${
                  type === "Student"
                    ? "bg-blue-600 text-white"
                    : "border bg-white"
                }`}
              >
                <Users className="mr-2 inline" size={18} />
                Student Attendance
              </button>

              <button
                onClick={() => {
                  setType("Faculty");
                  setReport(null);
                  setReportPerson("");
                }}
                className={`rounded-lg px-5 py-3 font-medium ${
                  type === "Faculty"
                    ? "bg-blue-600 text-white"
                    : "border bg-white"
                }`}
              >
                <GraduationCap className="mr-2 inline" size={18} />
                Faculty Attendance
              </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                {
                  label: "Present",
                  value: count("Present"),
                  color: "text-green-600",
                  icon: CheckCircle,
                },
                {
                  label: "Absent",
                  value: count("Absent"),
                  color: "text-red-600",
                  icon: XCircle,
                },
                {
                  label: "Late",
                  value: count("Late"),
                  color: "text-amber-600",
                  icon: Clock,
                },
                {
                  label: "Leave",
                  value: count("Leave"),
                  color: "text-blue-600",
                  icon: FileText,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-xl border bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">{item.label}</p>
                      <Icon className={item.color} size={21} />
                    </div>
                    <h2 className={`mt-2 text-3xl font-bold ${item.color}`}>
                      {item.value}
                    </h2>
                  </div>
                );
              })}
            </div>

            {/* Date and search */}
            <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 sm:flex-row">
              <div className="flex flex-1 items-center gap-2">
                <CalendarDays className="text-slate-500" size={20} />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email or ID..."
                  className={`${inputClass} w-full pl-10`}
                />
              </div>

              <button
                onClick={loadAttendance}
                className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 hover:bg-slate-50"
              >
                <RefreshCw size={17} /> Refresh
              </button>
            </div>

            {/* Messages */}
            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {message && (
              <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {message}
              </p>
            )}

            {/* Mark Attendance */}
            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
                <div>
                  <h2 className="font-semibold">
                    Mark {type} Attendance
                  </h2>
                  <p className="text-sm text-slate-500">
                    Select an attendance status for each person.
                  </p>
                </div>

                <button
                  onClick={saveAttendance}
                  disabled={saving || loading}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Attendance"}
                </button>
              </div>

              {loading ? (
                <p className="p-8 text-center text-slate-500">
                  Loading attendance...
                </p>
              ) : filteredPeople.length === 0 ? (
                <p className="p-8 text-center text-slate-500">
                  No {type.toLowerCase()} records found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="p-4">Name</th>
                        <th className="p-4">ID</th>
                        <th className="p-4">Department</th>
                        <th className="p-4">Attendance Status</th>
                        <th className="p-4">Remarks</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {filteredPeople.map((person) => (
                        <tr key={person._id} className="hover:bg-slate-50">
                          <td className="p-4">
                            <p className="font-semibold">{person.name}</p>
                            <p className="text-xs text-slate-500">
                              {person.email}
                            </p>
                          </td>

                          <td className="p-4">
                            {type === "Student"
                              ? person.rollNumber || "-"
                              : person.employeeId || "-"}
                          </td>

                          <td className="p-4">
                            {person.department || "-"}
                          </td>

                          <td className="p-4">
                            <div className="flex flex-wrap gap-1.5">
                              {(
                                ["Present", "Absent", "Late", "Leave"] as Status[]
                              ).map((status) => (
                                <button
                                  key={status}
                                  onClick={() =>
                                    markStatus(person._id, status)
                                  }
                                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${statusClass(
                                    status,
                                    statuses[person._id] === status
                                  )}`}
                                >
                                  {status}
                                </button>
                              ))}
                            </div>
                          </td>

                          <td className="p-4">
                            <input
                              value={remarks[person._id] || ""}
                              onChange={(e) =>
                                setRemarks((previous) => ({
                                  ...previous,
                                  [person._id]: e.target.value,
                                }))
                              }
                              placeholder="Optional remarks"
                              className="w-40 rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Date-wise records */}
            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
              <div className="border-b p-5">
                <h2 className="font-semibold">Date-wise Attendance Records</h2>
                <p className="text-sm text-slate-500">{date}</p>
              </div>

              {records.length === 0 ? (
                <p className="p-6 text-center text-slate-500">
                  No saved attendance records for this date.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="p-4">Name</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {records.map((record) => (
                        <tr key={record._id}>
                          <td className="p-4 font-medium">
                            {record.person?.name || "Person unavailable"}
                          </td>
                          <td className="p-4">
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">
                              {record.status}
                            </span>
                          </td>
                          <td className="p-4">
                            {record.remarks || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Attendance Report */}
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <div className="mb-5">
                <h2 className="text-lg font-semibold">
                  Attendance Percentage & Reports
                </h2>
                <p className="text-sm text-slate-500">
                  Select a person and date range to calculate attendance.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <select
                  value={reportPerson}
                  onChange={(e) => {
                    setReportPerson(e.target.value);
                    setReport(null);
                  }}
                  className={inputClass}
                >
                  <option value="">Select {type}</option>
                  {people.map((person) => (
                    <option key={person._id} value={person._id}>
                      {person.name}
                    </option>
                  ))}
                </select>

                <input
                  type="date"
                  value={from}
                  max={to}
                  onChange={(e) => setFrom(e.target.value)}
                  className={inputClass}
                />

                <input
                  type="date"
                  value={to}
                  min={from}
                  onChange={(e) => setTo(e.target.value)}
                  className={inputClass}
                />

                <button
                  onClick={loadReport}
                  disabled={reportLoading}
                  className="rounded-lg bg-slate-900 px-4 py-2.5 font-medium text-white disabled:opacity-50"
                >
                  {reportLoading ? "Loading..." : "Generate Report"}
                </button>
              </div>

              {report && (
                <div className="mt-6 space-y-4">
                  <div className="rounded-xl bg-blue-50 p-5">
                    <p className="text-sm text-blue-700">
                      Attendance Percentage
                    </p>
                    <h3 className="mt-2 text-4xl font-bold text-blue-700">
                      {report.percentage}%
                    </h3>
                    <p className="mt-1 text-xs text-blue-700">
                      Based on {report.workingDays} working-day records.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      ["Present", report.present],
                      ["Absent", report.absent],
                      ["Late", report.late],
                      ["Leave", report.leave],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg border p-4"
                      >
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="mt-1 text-2xl font-bold">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[400px] text-left text-sm">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="p-3">Date</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {reportRecords.map((record) => (
                          <tr key={record._id}>
                            <td className="p-3">{record.date}</td>
                            <td className="p-3">{record.status}</td>
                            <td className="p-3">
                              {record.remarks || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

