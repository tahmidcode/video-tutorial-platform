
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute() {
  const token = sessionStorage.getItem("adminToken");

  return token ? <Outlet /> : <Navigate to="/admin" replace />;
}

export default ProtectedRoute;
