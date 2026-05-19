import { ClientList } from "@/components/clients/ClientList";
import { Briefcase } from "lucide-react";

export default function ClientsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-orange-100 flex items-center justify-center">
          <Briefcase className="h-5 w-5 text-orange-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Clients</h1>
          <p className="text-sm text-slate-500">Manage client profiles linked to projects and invoices</p>
        </div>
      </div>
      <ClientList />
    </div>
  );
}
