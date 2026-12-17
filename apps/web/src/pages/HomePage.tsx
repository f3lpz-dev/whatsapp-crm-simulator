import { Link } from "react-router";

export function HomePage() {
    return (
        <nav className="flex gap-4 p-6 underline">
            <Link to="/crm">CRM</Link>
            <Link to="/whatsapp">WhatsApp</Link>
        </nav>
    );
}