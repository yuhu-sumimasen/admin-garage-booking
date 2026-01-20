import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft, Loader2, CheckCircle } from "lucide-react";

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
   Constants
======================= */

const STATUS_OPTIONS = ["NEW", "CONFIRMED", "IN_PROGRESS", "DONE", "CANCELLED"];

const statusColors = {
  NEW: "bg-slate-100 text-slate-800 border-slate-300",
  CONFIRMED: "bg-green-100 text-green-800 border-green-300",
  IN_PROGRESS: "bg-orange-100 text-orange-800 border-orange-300",
  DONE: "bg-emerald-100 text-emerald-800 border-emerald-300",
  CANCELLED: "bg-red-100 text-red-800 border-red-300",
};

export default function BookingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>("NEW");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  /* =======================
     Fetch booking
  ======================= */

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const tableId = import.meta.env.VITE_BASEROW_TABLE_ID;
        const token = import.meta.env.VITE_BASEROW_ADMIN_TOKEN;

        if (!tableId || !token) {
          throw new Error("Missing Baserow configuration.");
        }

        const response = await fetch(
          `https://api.baserow.io/api/database/rows/table/${tableId}/${id}/`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch booking`);
        }

        const data = await response.json();
        setBooking(data);
        setSelectedStatus(data.field_6865458?.value || "NEW");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch booking details"
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchBooking();
  }, [id]);

  /* =======================
     Update status
  ======================= */

  const handleSaveStatus = async () => {
    if (!booking) return;

    try {
      setIsSaving(true);
      setError(null);
      setSuccessMessage("");

      const tableId = import.meta.env.VITE_BASEROW_TABLE_ID;
      const token = import.meta.env.VITE_BASEROW_ADMIN_TOKEN;

      const response = await fetch(
        `https://api.baserow.io/api/database/rows/table/${tableId}/${booking.id}/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            field_6865458: selectedStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update booking");
      }

      const updated = await response.json();
      setBooking(updated);
      setSuccessMessage("Booking status updated successfully!");

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update booking"
      );
    } finally {
      setIsSaving(false);
    }
  };

  /* =======================
     Helpers
  ======================= */

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const formatTime = (timeStr: string) =>
    timeStr ? timeStr.substring(0, 5) : "-";

  const statusValue = booking?.field_6865458?.value;

  /* =======================
     Render
  ======================= */

  return (
    <AdminLayout>
      <div className="max-w-3xl">
        <button
          onClick={() => navigate("/admin/bookings")}
          className="flex items-center gap-2 text-blue-600 mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Bookings
        </button>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 p-6 rounded-lg">
            <div className="flex gap-3">
              <AlertCircle className="text-red-600" />
              <p className="text-red-800">{error}</p>
            </div>
          </div>
        ) : booking ? (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-3xl font-bold">
                  {booking.field_6865064}
                </h2>
                <p className="text-slate-600">Booking ID #{booking.id}</p>
              </div>
              <span
                className={`px-4 py-2 rounded-full text-sm font-semibold border ${
                  statusColors[
                    statusValue as keyof typeof statusColors
                  ] || "bg-slate-100 text-slate-800"
                }`}
              >
                {statusValue ?? "—"}
              </span>
            </div>

            {successMessage && (
              <div className="bg-green-50 border border-green-200 p-4 rounded-lg flex gap-3">
                <CheckCircle className="text-green-600" />
                <p className="text-green-800 font-medium">{successMessage}</p>
              </div>
            )}

            {/* Info */}
            <div className="bg-white border rounded-lg p-6 grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm text-slate-600">Phone</label>
                <p className="font-medium">{booking.field_6865065}</p>
              </div>
              <div>
                <label className="text-sm text-slate-600">Service</label>
                <p className="font-medium">{booking.field_6865136}</p>
              </div>
              <div>
                <label className="text-sm text-slate-600">Date</label>
                <p className="font-medium">
                  {formatDate(booking.field_6865138)}
                </p>
              </div>
              <div>
                <label className="text-sm text-slate-600">Time</label>
                <p className="font-medium">
                  {formatTime(booking.field_6865452)}
                </p>
              </div>
            </div>

            {/* Status Update */}
            <div className="bg-white border rounded-lg p-6 space-y-4">
              <label className="block text-sm text-slate-600">
                Update Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full border rounded-lg px-4 py-2"
                disabled={isSaving}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <Button
                onClick={handleSaveStatus}
                disabled={isSaving || selectedStatus === statusValue}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {isSaving ? "Saving..." : "Save Status"}
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-center text-slate-600">Booking not found</p>
        )}
      </div>
    </AdminLayout>
  );
}
