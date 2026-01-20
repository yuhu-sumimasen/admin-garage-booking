import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { AlertCircle, Eye, Loader2 } from "lucide-react";

/* =======================
   Types
======================= */

interface BaserowSelect {
  id: number;
  value: string;
  color: string;
}

interface Booking {
  id: number;
  field_6865064: string; // name
  field_6865065: string; // phone
  field_6865136: string; // service
  field_6865138: string; // date
  field_6865452: string; // time
  field_6865458?: BaserowSelect | null; // status
}

/* =======================
   Status styles
======================= */

const statusColors = {
  NEW: "bg-slate-100 text-slate-800 border-slate-300",
  CONFIRMED: "bg-green-100 text-green-800 border-green-300",
  IN_PROGRESS: "bg-orange-100 text-orange-800 border-orange-300",
  DONE: "bg-emerald-100 text-emerald-800 border-emerald-300",
  CANCELLED: "bg-red-100 text-red-800 border-red-300",
};

export default function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const tableId = import.meta.env.VITE_BASEROW_TABLE_ID;
        const token = import.meta.env.VITE_BASEROW_ADMIN_TOKEN;

        if (!tableId || !token) {
          throw new Error(
            "Missing Baserow configuration. Check environment variables."
          );
        }

        const response = await fetch(
          `https://api.baserow.io/api/database/rows/table/${tableId}/`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }

        const data = await response.json();
        setBookings(data.results || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch bookings"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return "-";
    return timeStr.substring(0, 5);
  };

  if (error) {
    return (
      <AdminLayout>
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 max-w-2xl">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-red-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900 mb-1">
                Error Loading Bookings
              </h3>
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">All Bookings</h3>
          <p className="text-sm text-slate-600 mt-1">
            {isLoading ? "Loading..." : `${bookings.length} total bookings`}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50 border-b">
                <tr>
                  {[
                    "Name",
                    "Phone",
                    "Service",
                    "Date",
                    "Time",
                    "Status",
                    "Action",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-6 py-3 text-left text-sm font-semibold text-slate-900"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => {
                  const statusValue = booking.field_6865458?.value;

                  return (
                    <tr
                      key={booking.id}
                      className="border-b hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 font-medium">
                        {booking.field_6865064}
                      </td>
                      <td className="px-6 py-4">
                        {booking.field_6865065}
                      </td>
                      <td className="px-6 py-4">
                        {booking.field_6865136}
                      </td>
                      <td className="px-6 py-4">
                        {formatDate(booking.field_6865138)}
                      </td>
                      <td className="px-6 py-4">
                        {formatTime(booking.field_6865452)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${
                            statusColors[
                              statusValue as keyof typeof statusColors
                            ] ||
                            "bg-slate-100 text-slate-700 border-slate-300"
                          }`}
                        >
                          {statusValue ?? "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Link to={`/admin/bookings/${booking.id}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
