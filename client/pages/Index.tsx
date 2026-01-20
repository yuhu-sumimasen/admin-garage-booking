import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { isAdminLoggedIn } from "@/lib/auth";

export default function Index() {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to admin bookings if logged in, otherwise to login
    if (isAdminLoggedIn()) {
      navigate("/admin/bookings");
    } else {
      navigate("/admin/login");
    }
  }, [navigate]);

  return null;
}
