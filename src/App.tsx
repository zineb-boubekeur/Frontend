import { BrowserRouter } from "react-router-dom";
import Header from "./components/header";
import AppRouter from "./routes/AppRouteur";

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <AppRouter />
    </BrowserRouter>
  );
}