
import ClientGuard from "../components/ClientGuard";

export default function ClientLayout({ children }) {
  return (
    <ClientGuard>
      {children}
    </ClientGuard>
  );
}
