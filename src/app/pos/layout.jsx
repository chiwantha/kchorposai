import { CompanyProvider } from "@/context/CompanyContext";
import { getCompanyDisplay } from "@/features/settings/repository";
import Sidebar from "@/components/layout/possidebar/Sidebar";
import { SidebarProvider } from "@/context/SidebarContext";
import { auth } from "@/lib/auth";

import { redirect } from "next/navigation";
import Navbar from "@/components/layout/posnavbar/Navbar";

// Authenticated database pages must render per request, not at build time.
export const dynamic = "force-dynamic";

const ShopUserLayout = async ({ children }) => {
  const session = await auth();
  // console.log(session);
  if (!session || ![0, 1, "0", "1"].includes(session?.user?.role)) {
    redirect("/auth/usr-login");
  }

  const company = await getCompanyDisplay();
  return (
    <CompanyProvider company={company}>
    <SidebarProvider>
      <div className="h-screen flex">
        <aside>
          <Sidebar />
        </aside>

        {/* Right Side */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <Navbar />
          {/* Content */}
          <main className="flex-1 bg-gray-100 overflow-y-auto p-4">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
    </CompanyProvider>
  );
};

export default ShopUserLayout;
