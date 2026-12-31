
import { LucideIcon, ArrowUpRight } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: string;
  description: string;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description
}: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition">

      <div className="flex items-center justify-between">

        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={23} />
        </div>

        <ArrowUpRight size={18} className="text-slate-400" />

      </div>

      <h2 className="text-3xl font-bold text-slate-800 mt-5">
        {value}
      </h2>

      <p className="text-sm font-medium text-slate-600 mt-1">
        {title}
      </p>

      <p className="text-xs text-slate-400 mt-2">
        {description}
      </p>

    </div>
  );
}
