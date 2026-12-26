import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type CompanyDto = {
  id: string;
  name: string;
  domain?: string;
  industry?: string;
  size?: string;
  location?: string;
  description?: string;
  createdAt?: string;
};

export const companiesApi = {
  listCompanies: () => throwFeatureNotSupported("companies.list"),
  getCompanyById: (_companyId: string) => throwFeatureNotSupported("companies.getById"),
  createCompany: (_input: Partial<CompanyDto>) => throwFeatureNotSupported("companies.create"),
  updateCompany: (_companyId: string, _input: Partial<CompanyDto>) =>
    throwFeatureNotSupported("companies.update"),
  deleteCompany: (_companyId: string) => throwFeatureNotSupported("companies.delete"),
};
