// Realistic dummy data for Real Estate CEO Dashboard

export interface Project {
  id: string;
  name: string;
  location: string;
  totalUnits: number;
  soldUnits: number;
  bookedUnits: number;
  blockedUnits: number;
  constructionProgress: number;
  plannedProgress: number;
  startDate: string;
  expectedCompletion: string;
  revenueBooked: number;
  revenueCollected: number;
  budgetTotal: number;
  costIncurred: number;
  satisfactionScore: number;
  status: 'on-track' | 'at-risk' | 'delayed';
}

export interface Customer {
  id: string;
  name: string;
  projectId: string;
  unitNumber: string;
  unitType: '1BHK' | '2BHK' | '3BHK' | '4BHK';
  walkInDate: string;
  bookingStatus: 'Walk-in' | 'Applied' | 'Booked' | 'Cancelled' | 'Possession';
  bookingValue: number;
  amountPaid: number;
  outstandingAmount: number;
  salesChannel: 'Digital' | 'Broker' | 'Direct';
  possessionStatus: 'Pending' | 'Ready' | 'Delivered';
  satisfactionScore: number;
  email: string;
  phone: string;
}

export interface ConstructionMilestone {
  id: string;
  projectId: string;
  name: string;
  plannedStart: string;
  plannedEnd: string;
  actualStart: string;
  actualEnd: string | null;
  progress: number;
  status: 'completed' | 'in-progress' | 'delayed' | 'upcoming';
  contractor: string;
  contractorScore: number;
}

export interface FinancialData {
  month: string;
  revenueBooked: number;
  revenueCollected: number;
  cashInflow: number;
  cashOutflow: number;
  vendorPayables: number;
  customerReceivables: number;
}

export interface SalesData {
  date: string;
  bookings: number;
  walkins: number;
  revenue: number;
  channel: string;
  salesPerson: string;
  project: string;
}

export interface MarketingData {
  campaign: string;
  spend: number;
  leads: number;
  bookings: number;
  channel: string;
  roi: number;
}

export interface Complaint {
  id: string;
  customerId: string;
  projectId: string;
  category: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Escalated';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  createdAt: string;
  resolvedAt: string | null;
}

export interface Employee {
  id: string;
  name: string;
  department: string;
  role: string;
  target: number;
  achieved: number;
  projectAssigned: string;
}

export interface LegalCase {
  id: string;
  projectId: string;
  caseType: string;
  status: 'Active' | 'Pending' | 'Resolved';
  severity: 'Low' | 'Medium' | 'High';
  filingDate: string;
  description: string;
}

export interface ComplianceItem {
  id: string;
  projectId: string;
  type: string;
  status: 'Compliant' | 'Pending' | 'Non-Compliant';
  dueDate: string;
  description: string;
}

// Projects Data
export const projects: Project[] = [
  {
    id: 'PRJ001',
    name: 'Skyline Heights',
    location: 'Mumbai',
    totalUnits: 248,
    soldUnits: 189,
    bookedUnits: 32,
    blockedUnits: 8,
    constructionProgress: 78,
    plannedProgress: 82,
    startDate: '2022-03-15',
    expectedCompletion: '2025-06-30',
    revenueBooked: 425000000,
    revenueCollected: 312000000,
    budgetTotal: 280000000,
    costIncurred: 218000000,
    satisfactionScore: 4.2,
    status: 'at-risk',
  },
  {
    id: 'PRJ002',
    name: 'Green Valley Residency',
    location: 'Pune',
    totalUnits: 220,
    soldUnits: 198,
    bookedUnits: 15,
    blockedUnits: 3,
    constructionProgress: 92,
    plannedProgress: 90,
    startDate: '2021-08-20',
    expectedCompletion: '2024-12-15',
    revenueBooked: 352000000,
    revenueCollected: 298000000,
    budgetTotal: 195000000,
    costIncurred: 178000000,
    satisfactionScore: 4.6,
    status: 'on-track',
  },
  {
    id: 'PRJ003',
    name: 'Urban Oasis',
    location: 'Bangalore',
    totalUnits: 235,
    soldUnits: 156,
    bookedUnits: 45,
    blockedUnits: 12,
    constructionProgress: 45,
    plannedProgress: 52,
    startDate: '2023-01-10',
    expectedCompletion: '2026-03-20',
    revenueBooked: 512000000,
    revenueCollected: 285000000,
    budgetTotal: 320000000,
    costIncurred: 144000000,
    satisfactionScore: 4.0,
    status: 'delayed',
  },
  {
    id: 'PRJ004',
    name: 'Sunrise Towers',
    location: 'Hyderabad',
    totalUnits: 212,
    soldUnits: 178,
    bookedUnits: 22,
    blockedUnits: 5,
    constructionProgress: 65,
    plannedProgress: 68,
    startDate: '2022-06-01',
    expectedCompletion: '2025-09-30',
    revenueBooked: 298000000,
    revenueCollected: 215000000,
    budgetTotal: 175000000,
    costIncurred: 114000000,
    satisfactionScore: 4.4,
    status: 'on-track',
  },
  {
    id: 'PRJ005',
    name: 'Coastal Paradise',
    location: 'Chennai',
    totalUnits: 205,
    soldUnits: 142,
    bookedUnits: 38,
    blockedUnits: 10,
    constructionProgress: 35,
    plannedProgress: 40,
    startDate: '2023-04-15',
    expectedCompletion: '2026-08-30',
    revenueBooked: 385000000,
    revenueCollected: 178000000,
    budgetTotal: 245000000,
    costIncurred: 86000000,
    satisfactionScore: 4.1,
    status: 'at-risk',
  },
];

// Generate realistic customer names
const firstNames = ['Rajesh', 'Priya', 'Amit', 'Sunita', 'Vikram', 'Neha', 'Arun', 'Kavita', 'Sanjay', 'Meera', 'Rahul', 'Anita', 'Deepak', 'Pooja', 'Suresh', 'Rekha', 'Ashok', 'Shweta', 'Manoj', 'Ritu', 'Vinod', 'Geeta', 'Prakash', 'Seema', 'Nitin', 'Jaya', 'Ramesh', 'Lakshmi', 'Kiran', 'Uma'];
const lastNames = ['Sharma', 'Patel', 'Mehta', 'Gupta', 'Kumar', 'Singh', 'Reddy', 'Nair', 'Iyer', 'Joshi', 'Verma', 'Shah', 'Rao', 'Menon', 'Pillai', 'Agarwal', 'Bose', 'Das', 'Kapoor', 'Malhotra'];

// Generate customers for all projects
export const generateCustomers = (): Customer[] => {
  const customers: Customer[] = [];
  let customerId = 1;

  projects.forEach((project) => {
    const customerCount = Math.floor(Math.random() * 20) + 100; // 100-120 customers per project
    
    for (let i = 0; i < customerCount; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const unitTypes: Customer['unitType'][] = ['1BHK', '2BHK', '3BHK', '4BHK'];
      const unitType = unitTypes[Math.floor(Math.random() * unitTypes.length)];
      const channels: Customer['salesChannel'][] = ['Digital', 'Broker', 'Direct'];
      const channel = channels[Math.floor(Math.random() * channels.length)];
      
      const bookingStatuses: Customer['bookingStatus'][] = ['Walk-in', 'Applied', 'Booked', 'Cancelled', 'Possession'];
      const statusWeights = [0.1, 0.15, 0.5, 0.1, 0.15];
      let statusRand = Math.random();
      let bookingStatus: Customer['bookingStatus'] = 'Walk-in';
      let cumulative = 0;
      for (let j = 0; j < statusWeights.length; j++) {
        cumulative += statusWeights[j];
        if (statusRand <= cumulative) {
          bookingStatus = bookingStatuses[j];
          break;
        }
      }

      const basePrice = unitType === '1BHK' ? 4500000 : unitType === '2BHK' ? 7500000 : unitType === '3BHK' ? 11000000 : 16000000;
      const bookingValue = basePrice + Math.floor(Math.random() * 2000000);
      const amountPaid = bookingStatus === 'Possession' ? bookingValue : 
                         bookingStatus === 'Booked' ? Math.floor(bookingValue * (0.3 + Math.random() * 0.5)) :
                         bookingStatus === 'Applied' ? Math.floor(bookingValue * 0.1) : 0;
      
      const tower = String.fromCharCode(65 + Math.floor(Math.random() * 4)); // A, B, C, D
      const floor = Math.floor(Math.random() * 25) + 1;
      const unit = Math.floor(Math.random() * 4) + 1;

      customers.push({
        id: `CUST${String(customerId).padStart(5, '0')}`,
        name: `${firstName} ${lastName}`,
        projectId: project.id,
        unitNumber: `${tower}-${floor}${String(unit).padStart(2, '0')}`,
        unitType,
        walkInDate: `2023-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
        bookingStatus,
        bookingValue,
        amountPaid,
        outstandingAmount: bookingValue - amountPaid,
        salesChannel: channel,
        possessionStatus: bookingStatus === 'Possession' ? 'Delivered' : project.constructionProgress > 90 ? 'Ready' : 'Pending',
        satisfactionScore: Math.floor(Math.random() * 20 + 30) / 10, // 3.0 - 5.0
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`,
        phone: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      });
      customerId++;
    }
  });

  return customers;
};

export const customers = generateCustomers();

// Construction Milestones
export const constructionMilestones: ConstructionMilestone[] = [
  // Skyline Heights milestones
  { id: 'MS001', projectId: 'PRJ001', name: 'Foundation & Excavation', plannedStart: '2022-03-15', plannedEnd: '2022-07-30', actualStart: '2022-03-20', actualEnd: '2022-08-15', progress: 100, status: 'completed', contractor: 'BuildMax Construction', contractorScore: 4.2 },
  { id: 'MS002', projectId: 'PRJ001', name: 'Structural Work - Tower A', plannedStart: '2022-08-01', plannedEnd: '2023-06-30', actualStart: '2022-08-20', actualEnd: '2023-08-10', progress: 100, status: 'completed', contractor: 'SteelCore Structures', contractorScore: 3.8 },
  { id: 'MS003', projectId: 'PRJ001', name: 'Structural Work - Tower B', plannedStart: '2023-01-01', plannedEnd: '2023-12-31', actualStart: '2023-02-15', actualEnd: '2024-02-28', progress: 100, status: 'completed', contractor: 'SteelCore Structures', contractorScore: 3.5 },
  { id: 'MS004', projectId: 'PRJ001', name: 'MEP Installation', plannedStart: '2023-09-01', plannedEnd: '2024-06-30', actualStart: '2023-10-15', actualEnd: null, progress: 72, status: 'in-progress', contractor: 'ElectraTech Systems', contractorScore: 4.0 },
  { id: 'MS005', projectId: 'PRJ001', name: 'Interior Finishing', plannedStart: '2024-04-01', plannedEnd: '2025-03-31', actualStart: '2024-06-01', actualEnd: null, progress: 45, status: 'in-progress', contractor: 'PremiumFinish Interiors', contractorScore: 4.3 },
  { id: 'MS006', projectId: 'PRJ001', name: 'External Development', plannedStart: '2024-10-01', plannedEnd: '2025-05-30', actualStart: '2024-11-15', actualEnd: null, progress: 20, status: 'delayed', contractor: 'LandscapePro', contractorScore: 3.9 },
  
  // Green Valley milestones
  { id: 'MS007', projectId: 'PRJ002', name: 'Foundation & Excavation', plannedStart: '2021-08-20', plannedEnd: '2021-12-15', actualStart: '2021-08-20', actualEnd: '2021-12-10', progress: 100, status: 'completed', contractor: 'FoundationFirst Ltd', contractorScore: 4.5 },
  { id: 'MS008', projectId: 'PRJ002', name: 'Structural Work', plannedStart: '2021-12-20', plannedEnd: '2023-03-31', actualStart: '2021-12-15', actualEnd: '2023-02-28', progress: 100, status: 'completed', contractor: 'StructureMax', contractorScore: 4.6 },
  { id: 'MS009', projectId: 'PRJ002', name: 'MEP Installation', plannedStart: '2023-01-01', plannedEnd: '2023-09-30', actualStart: '2023-01-10', actualEnd: '2023-10-15', progress: 100, status: 'completed', contractor: 'PowerGrid Solutions', contractorScore: 4.4 },
  { id: 'MS010', projectId: 'PRJ002', name: 'Interior Finishing', plannedStart: '2023-06-01', plannedEnd: '2024-06-30', actualStart: '2023-06-15', actualEnd: '2024-07-20', progress: 100, status: 'completed', contractor: 'InteriorCraft', contractorScore: 4.7 },
  { id: 'MS011', projectId: 'PRJ002', name: 'External Development', plannedStart: '2024-03-01', plannedEnd: '2024-10-31', actualStart: '2024-03-10', actualEnd: null, progress: 85, status: 'in-progress', contractor: 'GreenSpace Developers', contractorScore: 4.3 },
  
  // Urban Oasis milestones
  { id: 'MS012', projectId: 'PRJ003', name: 'Foundation & Excavation', plannedStart: '2023-01-10', plannedEnd: '2023-06-30', actualStart: '2023-01-25', actualEnd: '2023-08-15', progress: 100, status: 'completed', contractor: 'DeepFoundation Corp', contractorScore: 3.6 },
  { id: 'MS013', projectId: 'PRJ003', name: 'Structural Work - Phase 1', plannedStart: '2023-07-01', plannedEnd: '2024-06-30', actualStart: '2023-08-20', actualEnd: null, progress: 68, status: 'delayed', contractor: 'MetroStructures', contractorScore: 3.4 },
  { id: 'MS014', projectId: 'PRJ003', name: 'MEP Installation - Phase 1', plannedStart: '2024-03-01', plannedEnd: '2024-12-31', actualStart: '2024-05-15', actualEnd: null, progress: 35, status: 'in-progress', contractor: 'UrbanElectric', contractorScore: 3.8 },
  { id: 'MS015', projectId: 'PRJ003', name: 'Interior Finishing - Phase 1', plannedStart: '2024-10-01', plannedEnd: '2025-09-30', actualStart: null, actualEnd: null, progress: 0, status: 'upcoming', contractor: 'TBD', contractorScore: 0 },
  
  // Sunrise Towers milestones
  { id: 'MS016', projectId: 'PRJ004', name: 'Foundation & Excavation', plannedStart: '2022-06-01', plannedEnd: '2022-10-31', actualStart: '2022-06-05', actualEnd: '2022-11-10', progress: 100, status: 'completed', contractor: 'RockSolid Foundations', contractorScore: 4.1 },
  { id: 'MS017', projectId: 'PRJ004', name: 'Structural Work', plannedStart: '2022-11-01', plannedEnd: '2024-02-28', actualStart: '2022-11-15', actualEnd: '2024-04-15', progress: 100, status: 'completed', contractor: 'HyderabadBuilders', contractorScore: 4.0 },
  { id: 'MS018', projectId: 'PRJ004', name: 'MEP Installation', plannedStart: '2023-10-01', plannedEnd: '2024-08-31', actualStart: '2023-11-01', actualEnd: null, progress: 58, status: 'in-progress', contractor: 'SouthElectric', contractorScore: 4.2 },
  { id: 'MS019', projectId: 'PRJ004', name: 'Interior Finishing', plannedStart: '2024-06-01', plannedEnd: '2025-06-30', actualStart: '2024-08-01', actualEnd: null, progress: 25, status: 'in-progress', contractor: 'LuxuryInteriors Hyd', contractorScore: 4.4 },
  
  // Coastal Paradise milestones
  { id: 'MS020', projectId: 'PRJ005', name: 'Foundation & Excavation', plannedStart: '2023-04-15', plannedEnd: '2023-09-30', actualStart: '2023-05-01', actualEnd: '2023-11-20', progress: 100, status: 'completed', contractor: 'CoastalFoundations', contractorScore: 3.7 },
  { id: 'MS021', projectId: 'PRJ005', name: 'Structural Work - Phase 1', plannedStart: '2023-10-01', plannedEnd: '2024-12-31', actualStart: '2023-12-01', actualEnd: null, progress: 42, status: 'delayed', contractor: 'ChennaiStructures', contractorScore: 3.5 },
  { id: 'MS022', projectId: 'PRJ005', name: 'MEP Installation', plannedStart: '2024-08-01', plannedEnd: '2025-08-31', actualStart: null, actualEnd: null, progress: 0, status: 'upcoming', contractor: 'TBD', contractorScore: 0 },
];

// Financial Data (Monthly)
export const financialData: FinancialData[] = [
  { month: 'Jan 2024', revenueBooked: 128000000, revenueCollected: 95000000, cashInflow: 102000000, cashOutflow: 78000000, vendorPayables: 45000000, customerReceivables: 312000000 },
  { month: 'Feb 2024', revenueBooked: 142000000, revenueCollected: 108000000, cashInflow: 115000000, cashOutflow: 82000000, vendorPayables: 52000000, customerReceivables: 346000000 },
  { month: 'Mar 2024', revenueBooked: 156000000, revenueCollected: 118000000, cashInflow: 125000000, cashOutflow: 95000000, vendorPayables: 48000000, customerReceivables: 384000000 },
  { month: 'Apr 2024', revenueBooked: 135000000, revenueCollected: 102000000, cashInflow: 108000000, cashOutflow: 88000000, vendorPayables: 56000000, customerReceivables: 417000000 },
  { month: 'May 2024', revenueBooked: 168000000, revenueCollected: 125000000, cashInflow: 132000000, cashOutflow: 92000000, vendorPayables: 62000000, customerReceivables: 460000000 },
  { month: 'Jun 2024', revenueBooked: 175000000, revenueCollected: 138000000, cashInflow: 145000000, cashOutflow: 105000000, vendorPayables: 58000000, customerReceivables: 497000000 },
  { month: 'Jul 2024', revenueBooked: 148000000, revenueCollected: 112000000, cashInflow: 118000000, cashOutflow: 98000000, vendorPayables: 65000000, customerReceivables: 533000000 },
  { month: 'Aug 2024', revenueBooked: 162000000, revenueCollected: 128000000, cashInflow: 135000000, cashOutflow: 102000000, vendorPayables: 72000000, customerReceivables: 567000000 },
  { month: 'Sep 2024', revenueBooked: 178000000, revenueCollected: 142000000, cashInflow: 148000000, cashOutflow: 112000000, vendorPayables: 68000000, customerReceivables: 603000000 },
  { month: 'Oct 2024', revenueBooked: 185000000, revenueCollected: 152000000, cashInflow: 158000000, cashOutflow: 118000000, vendorPayables: 75000000, customerReceivables: 636000000 },
  { month: 'Nov 2024', revenueBooked: 192000000, revenueCollected: 165000000, cashInflow: 172000000, cashOutflow: 125000000, vendorPayables: 82000000, customerReceivables: 663000000 },
  { month: 'Dec 2024', revenueBooked: 205000000, revenueCollected: 178000000, cashInflow: 185000000, cashOutflow: 138000000, vendorPayables: 78000000, customerReceivables: 690000000 },
];

// Sales Data
export const salesData: SalesData[] = [];
const salesPeople = ['Arjun Verma', 'Priya Patel', 'Rohit Kumar', 'Sneha Gupta', 'Vivek Sharma', 'Ananya Singh'];

for (let i = 0; i < 365; i++) {
  const date = new Date(2024, 0, 1);
  date.setDate(date.getDate() + i);
  const dateStr = date.toISOString().split('T')[0];
  
  projects.forEach(project => {
    if (Math.random() > 0.3) {
      salesData.push({
        date: dateStr,
        bookings: Math.floor(Math.random() * 3),
        walkins: Math.floor(Math.random() * 8) + 2,
        revenue: Math.floor(Math.random() * 50000000) + 10000000,
        channel: ['Digital', 'Broker', 'Direct'][Math.floor(Math.random() * 3)],
        salesPerson: salesPeople[Math.floor(Math.random() * salesPeople.length)],
        project: project.name,
      });
    }
  });
}

// Marketing Data
export const marketingData: MarketingData[] = [
  { campaign: 'Google Ads - Mumbai', spend: 2500000, leads: 850, bookings: 42, channel: 'Digital', roi: 3.2 },
  { campaign: 'Facebook Campaign Q1', spend: 1800000, leads: 620, bookings: 28, channel: 'Digital', roi: 2.8 },
  { campaign: 'Broker Network Program', spend: 4500000, leads: 1200, bookings: 95, channel: 'Broker', roi: 4.1 },
  { campaign: 'Property Expo 2024', spend: 3200000, leads: 480, bookings: 35, channel: 'Direct', roi: 2.2 },
  { campaign: 'LinkedIn B2B Campaign', spend: 1200000, leads: 180, bookings: 12, channel: 'Digital', roi: 1.9 },
  { campaign: 'Referral Program', spend: 800000, leads: 320, bookings: 48, channel: 'Direct', roi: 5.8 },
  { campaign: 'YouTube Video Ads', spend: 1500000, leads: 420, bookings: 22, channel: 'Digital', roi: 2.5 },
  { campaign: 'Email Marketing', spend: 350000, leads: 280, bookings: 18, channel: 'Digital', roi: 4.2 },
  { campaign: 'Print Media - TOI', spend: 2800000, leads: 380, bookings: 24, channel: 'Direct', roi: 1.6 },
  { campaign: 'Radio Campaign', spend: 900000, leads: 150, bookings: 8, channel: 'Direct', roi: 1.4 },
];

// Complaints Data
export const complaints: Complaint[] = [];
const complaintCategories = ['Construction Quality', 'Payment Issues', 'Documentation', 'Amenities', 'Parking', 'Delay Compensation', 'Modification Request', 'Customer Service'];

customers.slice(0, 150).forEach((customer, index) => {
  if (Math.random() > 0.6) {
    const statuses: Complaint['status'][] = ['Open', 'In Progress', 'Resolved', 'Escalated'];
    const priorities: Complaint['priority'][] = ['Low', 'Medium', 'High', 'Critical'];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    complaints.push({
      id: `CMP${String(index + 1).padStart(4, '0')}`,
      customerId: customer.id,
      projectId: customer.projectId,
      category: complaintCategories[Math.floor(Math.random() * complaintCategories.length)],
      description: `Customer complaint regarding ${complaintCategories[Math.floor(Math.random() * complaintCategories.length)].toLowerCase()}`,
      status,
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      createdAt: `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      resolvedAt: status === 'Resolved' ? `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}` : null,
    });
  }
});

// Employees Data
export const employees: Employee[] = [
  { id: 'EMP001', name: 'Arjun Verma', department: 'Sales', role: 'Senior Sales Manager', target: 85000000, achieved: 92000000, projectAssigned: 'PRJ001' },
  { id: 'EMP002', name: 'Priya Patel', department: 'Sales', role: 'Sales Executive', target: 45000000, achieved: 38000000, projectAssigned: 'PRJ001' },
  { id: 'EMP003', name: 'Rohit Kumar', department: 'Sales', role: 'Sales Executive', target: 50000000, achieved: 55000000, projectAssigned: 'PRJ002' },
  { id: 'EMP004', name: 'Sneha Gupta', department: 'Sales', role: 'Regional Head', target: 120000000, achieved: 115000000, projectAssigned: 'PRJ002' },
  { id: 'EMP005', name: 'Vivek Sharma', department: 'Sales', role: 'Sales Executive', target: 40000000, achieved: 42000000, projectAssigned: 'PRJ003' },
  { id: 'EMP006', name: 'Ananya Singh', department: 'Sales', role: 'Sales Manager', target: 75000000, achieved: 68000000, projectAssigned: 'PRJ003' },
  { id: 'EMP007', name: 'Rajesh Menon', department: 'Construction', role: 'Project Manager', target: 95, achieved: 78, projectAssigned: 'PRJ001' },
  { id: 'EMP008', name: 'Sunil Nair', department: 'Construction', role: 'Site Engineer', target: 90, achieved: 88, projectAssigned: 'PRJ002' },
  { id: 'EMP009', name: 'Kavitha Rao', department: 'Construction', role: 'Project Manager', target: 85, achieved: 72, projectAssigned: 'PRJ003' },
  { id: 'EMP010', name: 'Arun Pillai', department: 'Construction', role: 'Site Engineer', target: 88, achieved: 85, projectAssigned: 'PRJ004' },
  { id: 'EMP011', name: 'Deepa Iyer', department: 'Finance', role: 'Finance Manager', target: 100, achieved: 95, projectAssigned: 'All' },
  { id: 'EMP012', name: 'Karthik Reddy', department: 'Marketing', role: 'Marketing Head', target: 500, achieved: 480, projectAssigned: 'All' },
  { id: 'EMP013', name: 'Lakshmi Das', department: 'Customer Service', role: 'CX Manager', target: 4.5, achieved: 4.2, projectAssigned: 'All' },
  { id: 'EMP014', name: 'Mohan Joshi', department: 'Legal', role: 'Legal Head', target: 100, achieved: 92, projectAssigned: 'All' },
];

// Legal Cases
export const legalCases: LegalCase[] = [
  { id: 'LC001', projectId: 'PRJ001', caseType: 'Consumer Complaint', status: 'Active', severity: 'Medium', filingDate: '2024-03-15', description: 'Delay in possession - Customer seeking compensation' },
  { id: 'LC002', projectId: 'PRJ001', caseType: 'Land Dispute', status: 'Pending', severity: 'High', filingDate: '2023-11-20', description: 'Adjacent land owner claims boundary encroachment' },
  { id: 'LC003', projectId: 'PRJ003', caseType: 'Labor Dispute', status: 'Active', severity: 'Medium', filingDate: '2024-06-10', description: 'Contractor wage dispute - Union involvement' },
  { id: 'LC004', projectId: 'PRJ003', caseType: 'Consumer Complaint', status: 'Active', severity: 'Low', filingDate: '2024-08-05', description: 'Modification request denial appeal' },
  { id: 'LC005', projectId: 'PRJ005', caseType: 'Environmental Clearance', status: 'Pending', severity: 'High', filingDate: '2024-02-28', description: 'Coastal regulation zone compliance review' },
];

// Compliance Items
export const complianceItems: ComplianceItem[] = [
  { id: 'CMP001', projectId: 'PRJ001', type: 'RERA Registration', status: 'Compliant', dueDate: '2025-06-30', description: 'RERA registration renewed - Valid until project completion' },
  { id: 'CMP002', projectId: 'PRJ001', type: 'Environmental Clearance', status: 'Compliant', dueDate: '2025-03-15', description: 'EC obtained and valid' },
  { id: 'CMP003', projectId: 'PRJ001', type: 'Fire NOC', status: 'Pending', dueDate: '2024-12-31', description: 'Final fire NOC pending - Application submitted' },
  { id: 'CMP004', projectId: 'PRJ002', type: 'RERA Registration', status: 'Compliant', dueDate: '2024-12-15', description: 'RERA compliant - Final extension filed' },
  { id: 'CMP005', projectId: 'PRJ002', type: 'Occupancy Certificate', status: 'Pending', dueDate: '2024-11-30', description: 'OC application in process - Expected within 30 days' },
  { id: 'CMP006', projectId: 'PRJ003', type: 'RERA Registration', status: 'Compliant', dueDate: '2026-03-20', description: 'RERA registered and compliant' },
  { id: 'CMP007', projectId: 'PRJ003', type: 'Building Plan Approval', status: 'Compliant', dueDate: '2026-01-01', description: 'All building plans approved' },
  { id: 'CMP008', projectId: 'PRJ004', type: 'RERA Registration', status: 'Compliant', dueDate: '2025-09-30', description: 'RERA compliant' },
  { id: 'CMP009', projectId: 'PRJ005', type: 'RERA Registration', status: 'Compliant', dueDate: '2026-08-30', description: 'RERA registered' },
  { id: 'CMP010', projectId: 'PRJ005', type: 'CRZ Clearance', status: 'Non-Compliant', dueDate: '2024-10-15', description: 'CRZ clearance under review - Urgent action needed' },
];

// Utility functions
export const formatCurrency = (value: number): string => {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(2)} Cr`;
  } else if (value >= 100000) {
    return `₹${(value / 100000).toFixed(2)} L`;
  }
  return `₹${value.toLocaleString('en-IN')}`;
};

export const formatNumber = (value: number): string => {
  return value.toLocaleString('en-IN');
};

export const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'on-track':
    case 'completed':
    case 'compliant':
    case 'resolved':
    case 'delivered':
      return 'green';
    case 'at-risk':
    case 'in-progress':
    case 'pending':
      return 'amber';
    case 'delayed':
    case 'non-compliant':
    case 'escalated':
    case 'cancelled':
      return 'red';
    default:
      return 'blue';
  }
};

// Calculate summary statistics
export const getPortfolioSummary = () => {
  const totalUnits = projects.reduce((sum, p) => sum + p.totalUnits, 0);
  const soldUnits = projects.reduce((sum, p) => sum + p.soldUnits, 0);
  const bookedUnits = projects.reduce((sum, p) => sum + p.bookedUnits, 0);
  const blockedUnits = projects.reduce((sum, p) => sum + p.blockedUnits, 0);
  const unsoldUnits = totalUnits - soldUnits - bookedUnits - blockedUnits;
  
  const revenueBooked = projects.reduce((sum, p) => sum + p.revenueBooked, 0);
  const revenueCollected = projects.reduce((sum, p) => sum + p.revenueCollected, 0);
  const outstanding = revenueBooked - revenueCollected;
  
  const avgProgress = projects.reduce((sum, p) => sum + p.constructionProgress, 0) / projects.length;
  const avgSatisfaction = projects.reduce((sum, p) => sum + p.satisfactionScore, 0) / projects.length;
  
  return {
    totalUnits,
    soldUnits,
    bookedUnits,
    blockedUnits,
    unsoldUnits,
    revenueBooked,
    revenueCollected,
    outstanding,
    avgProgress,
    avgSatisfaction,
    totalProjects: projects.length,
    onTrackProjects: projects.filter(p => p.status === 'on-track').length,
    atRiskProjects: projects.filter(p => p.status === 'at-risk').length,
    delayedProjects: projects.filter(p => p.status === 'delayed').length,
  };
};

export const getCustomerFunnel = () => {
  const walkIns = customers.filter(c => c.bookingStatus === 'Walk-in').length;
  const applied = customers.filter(c => c.bookingStatus === 'Applied').length;
  const booked = customers.filter(c => c.bookingStatus === 'Booked').length;
  const possession = customers.filter(c => c.bookingStatus === 'Possession').length;
  const cancelled = customers.filter(c => c.bookingStatus === 'Cancelled').length;
  
  return { walkIns, applied, booked, possession, cancelled, total: customers.length };
};
