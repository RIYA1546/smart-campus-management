
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface DashboardStats {
  totalStudents: number;
  totalFaculty: number;
  totalAdmins: number;
  totalUsers: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/dashboard/stats`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      },
      cache: "no-store"
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to load dashboard");
  }

  return result.stats;
}
