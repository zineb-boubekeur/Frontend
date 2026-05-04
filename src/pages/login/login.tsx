import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import api from "../../api/axios";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import "./login.css"

const schema = z.object({
  email: z.email("Email invalide"),
  password: z.string().min(6, "Minimum 6 caractères"),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [apiError, setApiError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setApiError("");

    try {
      const res = await api.post("auth/login", data);

      dispatch(
        loginSuccess({
          user: res.data.user,
          token: res.data.accessToken,
        })
      );
      navigate("/home");
      console.log("LOGIN RESPONSE:", res.data);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.log(err.response);
      setApiError(err.response?.data?.message || "Erreur serveur");
    }
  };

  return (
  <div className="login-container">
    <div className="login-card">
      <h1>Welcome back</h1>
      <p className="subtitle">Connecte-toi à ton compte</p>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="input-group">
          <input placeholder="Email" {...register("email")} />
          {errors.email && <p className="error">{errors.email.message}</p>}
        </div>

        <div className="input-group">
          <input
            type="password"
            placeholder="Mot de passe"
            {...register("password")}
          />
          {errors.password && (
            <p className="error">{errors.password.message}</p>
          )}
        </div>

        {apiError && <p className="error global-error">{apiError}</p>}

        <button className="login-btn" disabled={isSubmitting}>
          {isSubmitting ? "Chargement..." : "Se connecter"}
        </button>
      </form>

      <p className="switch">
        Pas de compte ?{" "}
        <span onClick={() => navigate("/register")}>
          Créer un compte
        </span>
      </p>
    </div>
  </div>
);
}