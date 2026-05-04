/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import api from "../../api/axios";
import { useSelector } from "react-redux";
import "./profile.css";


export default function Profile() {
  const [apiError, setApiError] = useState("");
  const [user_, setUser] = useState<any>(null);

  const token = useSelector((state: any) => state.auth.token);
  const user = useSelector((state: any) => state.auth.user);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [editField, setEditField] = useState<string | null>(null);
const [formData, setFormData] = useState<any>({});

  const id = user?.id;

  useEffect(() => {
    const getUser = async () => {
      if (!id) return;

      try {
        const res = await api.get(`/users/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(res.data);
      } catch (err: any) {
        setApiError(err.response?.data?.message || "Erreur serveur");
      }
    };

    getUser();
  }, [token, id]);

  useEffect(() => {
  if (user_) {
    setFormData(user_);
  }
}, [user_]);

const onSubmit = async (champ: string, value: any) => {
  setApiError("");

  if (champ === "age")
  {
    const parsed =Number(value);
    value=parsed;
  }

  try {
    const res = await api.put(
      `/users/${id}`,
      {
        [champ]: value,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log(res.data);
  } catch (err: any) {
    console.log(err.response);
    setApiError(err.response?.data?.message || "Erreur serveur");
  }
};


return (
  <div className="profile-container">
    <div className="profile-card">
      <h1>Mon profil</h1>
      <p className="subtitle">Modifie tes informations</p>

      {apiError && <p className="error">{apiError}</p>}

      {user_ && (
        <div className="form">
          <label>Prénom</label>
          <input
            value={formData.firstName || ""}
            onChange={(e) =>
              setFormData({ ...formData, firstName: e.target.value })
            }
            onBlur={() => onSubmit("firstName", formData.firstName)}
          />

          <label>Nom</label>
          <input
            value={formData.lastName || ""}
            onChange={(e) =>
              setFormData({ ...formData, lastName: e.target.value })
            }
            onBlur={() => onSubmit("lastName", formData.lastName)}
          />

          <label>Email</label>
          <input
            value={formData.email || ""}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            onBlur={() => onSubmit("email", formData.email)}
          />

          <label>Âge</label>
          <input
            type="number"
            value={formData.age || ""}
            onChange={(e) =>
              setFormData({ ...formData, age: Number(e.target.value) })
            }
            onBlur={() => onSubmit("age", formData.age)}
          />
        </div>
      )}
    </div>
  </div>
);
}