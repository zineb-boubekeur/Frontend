/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import api from "../../api/axios";
import { useSelector } from "react-redux";
import "./home.css"
export default function Home() {
  const [apiError, setApiError] = useState("");
  const [users, setUsers] = useState<any[]>([]);

  const token = useSelector((state: any) => state.auth.token);
  console.log(token);

  useEffect(() => {
    const getUsers = async () => {
      try {
        const res = await api.get("/users", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUsers(res.data); // ✔ stockage
      } catch (err: any) {
        setApiError(err.response?.data?.message || "Erreur serveur");
      }
    };

    getUsers();
  }, [token]);

return (
  <div className="home-container">
    <div className="home-header">
      <h1>Users</h1>
      <p>Liste des utilisateurs enregistrés</p>
    </div>

    {apiError && <p className="error">{apiError}</p>}

    <div className="users-grid">
      {users.map((user: any) => (
        <div className="user-card" key={user.id}>
          <div className="avatar">
            {user.firstName?.charAt(0)}
            {user.lastName?.charAt(0)}
          </div>

          <div className="info">
            <h3>
              {user.firstName} {user.lastName}
            </h3>
            <p>{user.email}</p>
            <span>{user.age} ans</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);
  
}