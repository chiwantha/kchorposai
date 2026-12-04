import { CompanyProvider } from "@/context/CompanyContext";
import { getCompanyDisplay } from "@/features/settings/repository";
export const dynamic = "force-dynamic";
export default async function AuthLayout({children}) {
  return <CompanyProvider company={await getCompanyDisplay()}>{children}</CompanyProvider>;
}
