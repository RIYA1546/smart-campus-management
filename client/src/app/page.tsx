
import {  LayoutDashboard,  Users,  GraduationCap,  CalendarCheck,  BookOpen,  ClipboardList,  Wallet,  Bell,  Search,  Menu,  ArrowUpRight,  Clock,  UserRound} from "lucide-react";
import { redirect } from "next/navigation";

const stats = [
  {
    title: "Total Students",
    value: "2,450",
    change: "+12%",
    icon: Users,
    color: "bg-blue-100 text-blue-600"
  },
  {
    title: "Faculty Members",
    value: "125",
    change: "+5%",
    icon: GraduationCap,
    color: "bg-purple-100 text-purple-600"
  },
  {
    title: "Attendance",
    value: "94.5%",
    change: "+2.5%",
    icon: CalendarCheck,
    color: "bg-green-100 text-green-600"
  },
  {
    title: "Courses",
    value: "48",
    change: "+4",
    icon: BookOpen,
    color: "bg-orange-100 text-orange-600"
  }
];

const activities = [
  {
    title: "New student registration",
    description: "A new student registration was received.",
    time: "10 minutes ago"
  },
  {
    title: "Attendance updated",
    description: "Today's attendance has been updated.",
    time: "30 minutes ago"
  },
  {
    title: "New assignment",
    description: "A new assignment was published.",
    time: "1 hour ago"
  }
];

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Students", icon: Users },
  { name: "Faculty", icon: GraduationCap },
  { name: "Attendance", icon: CalendarCheck },
  { name: "Courses", icon: BookOpen },
  { name: "Assignments", icon: ClipboardList },
  { name: "Fees", icon: Wallet }
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 md:flex">

      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-white border-r border-slate-200 p-5 md:block">

        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 text-white p-3 rounded-xl">
            <GraduationCap size={25} />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-800">
              Smart Campus
            </h1>
            <p className="text-xs text-slate-500">
              Management System
            </p>
          </div>
        </div>

        <p className="text-xs font-semibold text-slate-400 mb-4">
          MAIN MENU
        </p>

        <nav className="space-y-2">
          {navigation.map((item, index) => {
            const Icon = item.icon;

            return (
              <a
                key={item.name}
                href={index === 0 ? "/" : `/${item.name.toLowerCase()}`}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
                  index === 0
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </a>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <section className="flex-1 min-w-0">

        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex items-center justify-between gap-3">

          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-2 rounded-lg hover:bg-slate-100"
              aria-label="Menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="font-bold text-lg text-slate-800">
                Dashboard
              </h2>
              <p className="text-xs text-slate-500">
                Welcome to Smart Campus
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-lg">
              <Search size={17} className="text-slate-400" />
              <input
                placeholder="Search..."
                className="bg-transparent outline-none text-sm w-32"
              />
            </div>

            <button
              className="p-2 rounded-full bg-slate-100 relative"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
            </button>

            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
              <UserRound size={20} />
            </div>
          </div>
        </header>

        {/* Dashboard */}
        <div className="p-4 md:p-8">

          <div className="mb-7">
            <h2 className="text-2xl font-bold text-slate-800">
              Good Morning, Admin!
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Here is an overview of your campus.
            </p>
          </div>
          {redirect("/dashboard")}
          

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl border border-slate-200 p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-xl ${item.color}`}>
                      <Icon size={23} />
                    </div>
                    <span className="text-xs text-green-600 font-semibold">
                      {item.change}
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold text-slate-800 mt-5">
                    {item.value}
                  </h3>

                  <p className="text-sm text-slate-500 mt-1">
                    {item.title}
                  </p>
                </div>
              );
            })}

          </div>

          {/* Dashboard sections */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-7">

            <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">

              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Campus Overview
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Academic information
                  </p>
                </div>

                <ArrowUpRight className="text-blue-600" />
              </div>

              <div className="grid grid-cols-2 gap-4">

                <div className="bg-blue-50 rounded-xl p-5">
                  <Users className="text-blue-600 mb-3" />
                  <h3 className="font-bold text-xl text-slate-800">
                    2,450
                  </h3>
                  <p className="text-xs text-slate-500">
                    Registered Students
                  </p>
                </div>

                <div className="bg-purple-50 rounded-xl p-5">
                  <BookOpen className="text-purple-600 mb-3" />
                  <h3 className="font-bold text-xl text-slate-800">
                    48
                  </h3>
                  <p className="text-xs text-slate-500">
                    Active Courses
                  </p>
                </div>

                <div className="bg-green-50 rounded-xl p-5">
                  <CalendarCheck className="text-green-600 mb-3" />
                  <h3 className="font-bold text-xl text-slate-800">
                    94.5%
                  </h3>
                  <p className="text-xs text-slate-500">
                    Attendance Rate
                  </p>
                </div>

                <div className="bg-orange-50 rounded-xl p-5">
                  <GraduationCap className="text-orange-600 mb-3" />
                  <h3 className="font-bold text-xl text-slate-800">
                    125
                  </h3>
                  <p className="text-xs text-slate-500">
                    Faculty Members
                  </p>
                </div>

              </div>
            </div>

            {/* Recent activity */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5">

              <h3 className="font-bold text-slate-800 mb-5">
                Recent Activities
              </h3>

              <div className="space-y-6">
                {activities.map((activity) => (
                  <div key={activity.title} className="flex gap-3">

                    <div className="w-9 h-9 shrink-0 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                      <Clock size={17} />
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-700">
                        {activity.title}
                      </h4>

                      <p className="text-xs text-slate-500 mt-1">
                        {activity.description}
                      </p>

                      <p className="text-xs text-blue-600 mt-2">
                        {activity.time}
                      </p>
                    </div>

                  </div>
                ))}
              </div>

            </div>

          </div>

          <p className="text-center text-xs text-slate-400 mt-10">
            © 2026 Smart Campus Management System
          </p>

        </div>
      </section>
    </main>
  );
}
