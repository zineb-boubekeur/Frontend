import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import api from "../../api/axios";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import "./register.css"



// eslint-disable-next-line react-refresh/only-export-components
export const schema = z.object({
  firstName: z.string().min(1, "Le prénom est obligatoire"),
  lastName: z.string().min(1, "Le nom est obligatoire"),

  email: z.email("Email invalide"),

  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
age: z.coerce.number().positive("L’âge doit être positif"),
});

type FormData = z.infer<typeof schema>;

export default function Register() {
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
      const res = await api.post("auth/register", data);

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
  <div className="auth-container">
    <div className="auth-card">
      <h1>Create account</h1>
      <p className="subtitle">Rejoins la plateforme</p>

      <form onSubmit={handleSubmit(onSubmit)} className="form">

        <div className="row">
          <input
            type="text"
            placeholder="First name"
            {...register("firstName")}
          />
          {errors.firstName && <p className="error">{errors.firstName.message}</p>}
        </div>

        <div className="row">
          <input
            type="text"
            placeholder="Last name"
            {...register("lastName")}
          />
          {errors.lastName && <p className="error">{errors.lastName.message}</p>}
        </div>

        <div className="row">
          <input
            type="number"
            placeholder="Age"
            {...register("age")}
          />
          {errors.age && <p className="error">{errors.age.message}</p>}
        </div>

        <div className="row">
          <input
            placeholder="Email"
            {...register("email")}
          />
          {errors.email && <p className="error">{errors.email.message}</p>}
        </div>

        <div className="row">
          <input
            type="password"
            placeholder="Password"
            {...register("password")}
          />
          {errors.password && <p className="error">{errors.password.message}</p>}
        </div>

        {apiError && <p className="error global">{apiError}</p>}

        <button disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create account"}
        </button>
      </form>

      <p className="switch">
        Already have an account?{" "}
        <span onClick={() => navigate("/")}>Login</span>
      </p>
    </div>
  </div>
);
}