import Sidebar from "@/components/dashboard/Sidebar";

export const metadata = { title: "Admin | MD CARS" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-obsidian lg:flex-row">
      <Sidebar />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="border-b border-steel bg-red/10 px-6 py-2 text-center text-[11px] tracking-widest text-silver">
          DEMO MODE: changes are not saved yet
        </div>
        <div className="p-6 lg:p-10">{children}</div>
      </div>
    </div>
  );
}
