/* eslint-disable @typescript-eslint/no-explicit-any */
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const token = useSelector((state: any) => state.auth.token);

  if (!token) return null;

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <nav>
      {location.pathname !== "/home" && (
        <button onClick={() => navigate("/home")}>Home</button>
      )}
      {location.pathname !== "/profile" && (
        <button onClick={() => navigate("/profile")}>Profil</button>
      )}
      {location.pathname !== "/map" && (
        <button onClick={() => navigate("/map")}>🗺️ Carte</button>
      )}
      <button onClick={handleLogout}>Déconnexion</button>
    </nav>
  );
}