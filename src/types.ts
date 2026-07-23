export type UserRole = 'Volunteer' | 'Organizer' | 'Admin';
export type UserStatus = 'active' | 'suspended' | 'pending_verification';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  skills: string[];
  location: string;
  languages: string[];
  bio?: string;
  avatar?: string;
  organizationName?: string;
  isVerified?: boolean;
  isBanned?: boolean;
  status?: UserStatus;
  totalHours?: number;
  completedTasksCount?: number;
  badges?: string[];
  lastLoginAt?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  location: string;
  isRemote: boolean;
  requiredSkills: string[];
  estimatedHours: number;
  posterId: string;
  posterName: string;
  posterOrg?: string;
  posterAvatar?: string;
  status: 'open' | 'in_progress' | 'completed' | 'flagged' | 'rejected';
  isFeatured?: boolean;
  isFlagged?: boolean;
  flaggedReason?: string;
  applicantsCount?: number;
  createdAt: string;
}

export type TaskCategory =
  | 'Tutoring & Education'
  | 'Translation & Languages'
  | 'Data Entry & Admin'
  | 'Tech & Web Dev'
  | 'Graphic Design & Media'
  | 'Environment & Sustainability'
  | 'Healthcare & Relief'
  | 'Community Outreach';

export interface Application {
  id: string;
  taskId: string;
  taskTitle: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  applicantSkills: string[];
  coverNote: string;
  status: 'pending' | 'accepted' | 'declined';
  appliedAt: string;
}

export interface Message {
  id: string;
  taskId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'application' | 'status_change' | 'message' | 'system' | 'payment';
  isRead: boolean;
  taskId?: string;
  createdAt: string;
}

export interface ServicePlan {
  id: string;
  title?: string;
  name?: string;
  subtitle?: string;
  price: number;
  currency?: string;
  billingCycle: 'one-time' | 'one_time' | 'monthly' | 'yearly';
  features: string[];
  description?: string;
  badge?: string;
  popular?: boolean;
  recommended?: boolean;
}

export interface PaymentOrder {
  id: string;
  orderNumber?: string;
  userId: string;
  userName?: string;
  userEmail: string;
  serviceId?: string;
  serviceTitle?: string;
  planId?: string;
  planName?: string;
  amount: number;
  currency: string;
  purpose?: string;
  paymentMethod: string;
  gatewayTransactionId?: string;
  status: 'succeeded' | 'processing' | 'refunded' | 'failed';
  receiptUrl?: string;
  createdAt: string;
}

export interface SystemConfig {
  appTitle?: string;
  stripeMode: 'live' | 'test';
  stripePublishableKey?: string;
  publishableKey?: string;
  platformFeePercent?: number;
  platformFeePercentage?: number;
  maintenanceMode: boolean;
  enableAiAutoMatch?: boolean;
  aiAutoAssist?: boolean;
  sendEmailNotifications?: boolean;
  emailNotifications?: boolean;
  requireVolunteerVerification?: boolean;
  supportEmail: string;
}

export interface AnalyticsSummary {
  totalUsers: number;
  volunteersCount: number;
  organizersCount: number;
  totalTasks: number;
  openTasks: number;
  completedTasks: number;
  totalHoursDonated: number;
  totalApplications: number;
  totalDonationsUSD: number;
  totalRevenueUSD: number;
  categoryBreakdown: Record<string, number>;
  monthlyGrowth: { month: string; tasks: number; volunteers: number; revenue: number }[];
}

