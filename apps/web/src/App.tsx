import { BrowserRouter, Route, Routes } from "react-router";
import { CrmPage } from "./pages/CrmPage";
import { HomePage } from "./pages/HomePage";
import { WhatsappPage } from "./pages/WhatsappPage";

//rotas
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/whatsapp" element={<WhatsappPage />} />
        <Route path="/crm" element={<CrmPage />} />
      </Routes>
    </BrowserRouter>
  );
}
