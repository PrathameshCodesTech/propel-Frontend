import type {
  ExecutiveOverviewResponse,
  ProjectDetailResponse,
  ProjectComparisonResponse,
  CRMCustomersResponse,
  SalesPerformanceResponse,
  InvestorDashboardResponse,
  MarketingROIResponse,
  InventoryResponse,
  ConstructionTrackerResponse,
  FinanceCashflowResponse,
  CustomerExperienceResponse,
  PeoplePerformanceResponse,
  LegalComplianceResponse,
  AIChatResponse,
} from '@/types/api';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

/** Current org for multi-tenant; set from login or /api/me - no default */
let currentOrgCode = '';

/** Token-based auth (DRF TokenAuthentication) */
let authToken: string | null = typeof window !== 'undefined'
  ? window.localStorage.getItem('authToken')
  : null;

function withAuthHeaders(init: RequestInit = {}): RequestInit {
  const headers = new Headers(init.headers || {});
  if (authToken) {
    headers.set('Authorization', `Token ${authToken}`);
  }
  return { ...init, headers };
}

export function getCurrentOrgCode(): string {
  return currentOrgCode;
}

export function setCurrentOrgCode(code: string): void {
  currentOrgCode = code || '';
}

export function getAuthToken(): string | null {
  return authToken;
}

export function setAuthToken(token: string | null): void {
  authToken = token;
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem('authToken', token);
  } else {
    window.localStorage.removeItem('authToken');
  }
}

/** Call once on app load if a token already exists; sets org from /api/me */
export async function initOrgFromMe(): Promise<{ org_code: string | null; is_staff: boolean }> {
  if (!authToken) {
    return { org_code: null, is_staff: false };
  }
  try {
    const res = await fetch(`${API_BASE_URL}/api/me/`, withAuthHeaders());
    if (res.ok) {
      const data = await res.json();
      if (data.org_code) {
        currentOrgCode = data.org_code;
        return { org_code: data.org_code, is_staff: !!data.is_staff };
      }
      return { org_code: null, is_staff: !!data.is_staff };
    }
  } catch {
    // ignore
  }
  return { org_code: null, is_staff: false };
}

export interface MeResponse {
  username: string | null;
  org_code: string | null;
  is_staff: boolean;
}

export async function fetchMe(): Promise<MeResponse> {
  const res = await fetch(`${API_BASE_URL}/api/me/`, withAuthHeaders());
  if (!res.ok) throw new Error('Not authenticated');
  return res.json();
}

export interface LoginResponse {
  token: string;
  username: string;
  org_code: string | null;
  is_staff: boolean;
  role: string | null;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Login failed');
  }
  if (!data.token) {
    throw new Error('No token returned from login');
  }
  setAuthToken(data.token);
  if (data.org_code) {
    setCurrentOrgCode(data.org_code);
  }
  return data;
}

export async function logout(): Promise<void> {
  try {
    if (!authToken) {
      setAuthToken(null);
      return;
    }
    await fetch(`${API_BASE_URL}/api/auth/logout/`, withAuthHeaders({ method: 'POST' }));
  } finally {
    setAuthToken(null);
  }
}

export interface ExcelUploadResponse {
  message: string;
  created: Record<string, number>;
  errors: string[];
}

export async function uploadExcel(file: File, orgCode: string): Promise<ExcelUploadResponse> {
  const form = new FormData();
  form.append('file', file);
  if (orgCode) form.append('org_code', orgCode);
  const res = await fetch(`${API_BASE_URL}/api/admin/upload-excel/`, {
    method: 'POST',
    ...withAuthHeaders(),
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Upload failed: ${res.status}`);
  return data;
}

/**
 * API Client for fetching executive overview data
 */
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Build query string with org_code parameter (uses current org from login/me)
   */
  private buildQueryString(params: Record<string, string | number | undefined> = {}): string {
    const queryParams = new URLSearchParams();

    // Only include org_code if it's set (user is logged in)
    if (currentOrgCode) {
      queryParams.set('org_code', currentOrgCode);
    }

    // Only add non-undefined params
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, String(value));
      }
    });

    return queryParams.toString();
  }

  /**
   * Fetch executive overview data
   */
  async fetchExecutiveOverview(months: number = 12): Promise<ExecutiveOverviewResponse> {
    const queryString = this.buildQueryString({ months });
    const response = await fetch(
      `${this.baseUrl}/api/analytics/executive-overview/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Fetch project detail data
   */
  async fetchProjectDetails(projectId: number): Promise<ProjectDetailResponse> {
    const queryString = this.buildQueryString();
    const response = await fetch(
      `${this.baseUrl}/api/analytics/executive-overview/projects/${projectId}/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Fetch project comparison data
   */
  async fetchProjectComparison(): Promise<ProjectComparisonResponse> {
    const queryString = this.buildQueryString();
    const response = await fetch(
      `${this.baseUrl}/api/analytics/project-comparison/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Fetch CRM customers data
   */
  async fetchCRMCustomers(params?: {
    search?: string;
    project?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<CRMCustomersResponse> {
    const queryString = this.buildQueryString(params || {});
    const response = await fetch(
      `${this.baseUrl}/api/crm/customers/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        // If response is not JSON, try to get text
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Fetch sales performance data
   */
  async fetchSalesPerformance(): Promise<SalesPerformanceResponse> {
    const queryString = this.buildQueryString();
    const response = await fetch(
      `${this.baseUrl}/api/analytics/sales-performance/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        // If response is not JSON, try to get text
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Fetch investor dashboard data
   */
  async fetchInvestorDashboard(): Promise<InvestorDashboardResponse> {
    const queryString = this.buildQueryString();
    const response = await fetch(
      `${this.baseUrl}/api/analytics/investor-dashboard/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Fetch marketing ROI data
   */
  async fetchMarketingROI(): Promise<MarketingROIResponse> {
    const queryString = this.buildQueryString();
    const response = await fetch(
      `${this.baseUrl}/api/analytics/marketing-roi/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Fetch inventory data
   */
  async fetchInventory(params?: {
    project_id?: string | number;
  }): Promise<InventoryResponse> {
    const queryString = this.buildQueryString(params || {});
    const response = await fetch(
      `${this.baseUrl}/api/analytics/inventory/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        // If response is not JSON, try to get text
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Fetch construction tracker data
   */
  async fetchConstruction(params?: {
    project_id?: string | number;
  }): Promise<ConstructionTrackerResponse> {
    const queryString = this.buildQueryString(params || {});
    const response = await fetch(
      `${this.baseUrl}/api/analytics/construction/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        // If response is not JSON, try to get text
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Fetch finance & cashflow data
   */
  async fetchFinance(): Promise<FinanceCashflowResponse> {
    const queryString = this.buildQueryString();
    const response = await fetch(
      `${this.baseUrl}/api/analytics/finance/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        // If response is not JSON, try to get text
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Fetch customer experience data
   */
  async fetchCustomerExperience(): Promise<CustomerExperienceResponse> {
    const queryString = this.buildQueryString();
    const response = await fetch(
      `${this.baseUrl}/api/analytics/customer-experience/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        // If response is not JSON, try to get text
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Fetch people & performance data
   */
  async fetchPeoplePerformance(): Promise<PeoplePerformanceResponse> {
    const queryString = this.buildQueryString();
    const response = await fetch(
      `${this.baseUrl}/api/analytics/people-performance/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        // If response is not JSON, try to get text
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Fetch legal & compliance data
   */
  async fetchLegalCompliance(): Promise<LegalComplianceResponse> {
    const queryString = this.buildQueryString();
    const response = await fetch(
      `${this.baseUrl}/api/analytics/legal-compliance/?${queryString}`,
      withAuthHeaders()
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        // If response is not JSON, try to get text
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Ask AI a natural language question
   */
  async askAI(prompt: string): Promise<AIChatResponse> {
    const queryString = this.buildQueryString();
    const response = await fetch(
      `${this.baseUrl}/api/analytics/ask/?${queryString}`,
      withAuthHeaders({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      })
    );

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.error || errorMessage;
        console.error('Backend error:', errorData);
      } catch {
        try {
          const text = await response.text();
          if (text) errorMessage = text.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export convenience functions
export const fetchExecutiveOverview = (months: number = 12) =>
  apiClient.fetchExecutiveOverview(months);

export const fetchProjectDetails = (projectId: number) =>
  apiClient.fetchProjectDetails(projectId);

export const fetchProjectComparison = () =>
  apiClient.fetchProjectComparison();

export const fetchCRMCustomers = (params?: {
  search?: string;
  project?: string;
  status?: string;
  limit?: number;
  offset?: number;
}) => apiClient.fetchCRMCustomers(params);

export const fetchSalesPerformance = () =>
  apiClient.fetchSalesPerformance();

export const fetchInvestorDashboard = () =>
  apiClient.fetchInvestorDashboard();

export const fetchMarketingROI = () =>
  apiClient.fetchMarketingROI();

export const fetchInventory = (params?: {
  project_id?: string | number;
}) => apiClient.fetchInventory(params);

export const fetchConstruction = (params?: {
  project_id?: string | number;
}) => apiClient.fetchConstruction(params);

export const fetchFinance = () => apiClient.fetchFinance();

export const fetchCustomerExperience = () => apiClient.fetchCustomerExperience();

export const fetchPeoplePerformance = () => apiClient.fetchPeoplePerformance();

export const fetchLegalCompliance = () => apiClient.fetchLegalCompliance();

export const askAI = (prompt: string) => apiClient.askAI(prompt);
