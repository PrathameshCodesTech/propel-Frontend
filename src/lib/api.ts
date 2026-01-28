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
} from '@/types/api';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
const DEFAULT_ORG_CODE = import.meta.env.VITE_DEFAULT_ORG_CODE || 'PROPEL';

/**
 * API Client for fetching executive overview data
 */
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Build query string with org_code parameter
   */
  private buildQueryString(params: Record<string, string | number | undefined> = {}): string {
    const queryParams = new URLSearchParams({
      org_code: DEFAULT_ORG_CODE,
    });
    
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
    const response = await fetch(`${this.baseUrl}/api/analytics/executive-overview/?${queryString}`);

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
      `${this.baseUrl}/api/analytics/executive-overview/projects/${projectId}/?${queryString}`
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
      `${this.baseUrl}/api/analytics/project-comparison/?${queryString}`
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
      `${this.baseUrl}/api/crm/customers/?${queryString}`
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
      `${this.baseUrl}/api/analytics/sales-performance/?${queryString}`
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
      `${this.baseUrl}/api/analytics/investor-dashboard/?${queryString}`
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
      `${this.baseUrl}/api/analytics/marketing-roi/?${queryString}`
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
      `${this.baseUrl}/api/analytics/inventory/?${queryString}`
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
      `${this.baseUrl}/api/analytics/construction/?${queryString}`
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
      `${this.baseUrl}/api/analytics/finance/?${queryString}`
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
      `${this.baseUrl}/api/analytics/customer-experience/?${queryString}`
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
      `${this.baseUrl}/api/analytics/people-performance/?${queryString}`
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
      `${this.baseUrl}/api/analytics/legal-compliance/?${queryString}`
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
