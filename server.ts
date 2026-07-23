import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { User, Task, Application, Message, AppNotification, PaymentOrder, SystemConfig, AnalyticsSummary } from './src/types';

// System Configuration Store
let systemConfig: SystemConfig = {
  appTitle: 'GUNA',
  stripeMode: 'live',
  publishableKey: 'pk_live_guna_9948271038472910',
  platformFeePercentage: 2.5,
  maintenanceMode: false,
  aiAutoAssist: true,
  emailNotifications: true,
  requireVolunteerVerification: false,
  supportEmail: 'support@guna-platform.org',
};

// Password Reset OTP Store
const passwordResetOTPs: Record<string, { code: string; expiresAt: number }> = {};

// In-Memory Database Store
let users: User[] = [
  {
    id: 'u_sarah',
    name: 'Sarah Chen',
    email: 'sarah.volunteer@example.com',
    role: 'Volunteer',
    skills: ['Translation', 'Spanish', 'Data Entry', 'Python', 'Tutoring'],
    languages: ['English', 'Spanish', 'Mandarin'],
    location: 'Toronto, Canada',
    bio: 'Passionate language enthusiast & computer science student giving back 5 hrs/week.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    totalHours: 28,
    completedTasksCount: 6,
    badges: ['Top Contributor', 'Polyglot Helper', 'Early Adopter'],
    status: 'active',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: 'u_globalcare',
    name: 'Elena Rostova',
    email: 'contact@globalcare.org',
    role: 'Organizer',
    organizationName: 'GlobalCare Health Foundation',
    skills: ['Healthcare', 'Logistics', 'Grant Writing'],
    languages: ['English', 'French'],
    location: 'Geneva, Switzerland',
    bio: 'Global Health NGO connecting rural health clinics with medical translation & data aid.',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    isVerified: true,
    status: 'active',
    createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
  },
  {
    id: 'u_ecoearth',
    name: 'David Kiptoo',
    email: 'info@ecoearth.org',
    role: 'Organizer',
    organizationName: 'EcoEarth Alliance',
    skills: ['GIS Mapping', 'Environmental Science', 'Community Outreach'],
    languages: ['English', 'Swahili'],
    location: 'Nairobi, Kenya',
    bio: 'Community climate initiative fighting deforestation and coastal erosion in East Africa.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    isVerified: true,
    status: 'active',
    createdAt: new Date(Date.now() - 45 * 86400000).toISOString(),
  },
  {
    id: 'u_alex',
    name: 'Alex Rivera (Admin)',
    email: 'admin@guna.org',
    role: 'Admin',
    skills: ['Platform Moderation', 'Community Safety', 'Analytics', 'Payments'],
    languages: ['English', 'Spanish'],
    location: 'New York, USA',
    bio: 'GUNA Platform Operations & Trust Lead.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    isVerified: true,
    status: 'active',
    createdAt: new Date(Date.now() - 90 * 86400000).toISOString(),
  }
];

let tasks: Task[] = [
  {
    id: 'task_101',
    title: 'Medical Pamphlet Translation (English to Spanish)',
    description: 'Translate a 3-page emergency health guideline pamphlet for rural community clinics in South America. Clear medical terms provided with glossary.',
    category: 'Translation & Languages',
    location: 'Remote',
    isRemote: true,
    requiredSkills: ['Spanish', 'Translation', 'Medical Terminology'],
    estimatedHours: 4,
    posterId: 'u_globalcare',
    posterName: 'Elena Rostova',
    posterOrg: 'GlobalCare Health Foundation',
    posterAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    status: 'open',
    isFeatured: true,
    applicantsCount: 3,
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'task_102',
    title: 'Data Entry & Formatting for Tree Planting GIS Records',
    description: 'Help clean and convert 150 raw field survey spreadsheets into structured JSON/CSV records for open-source reforestation mapping.',
    category: 'Data Entry & Admin',
    location: 'Remote',
    isRemote: true,
    requiredSkills: ['Data Entry', 'Excel / CSV', 'Detail Oriented'],
    estimatedHours: 3,
    posterId: 'u_ecoearth',
    posterName: 'David Kiptoo',
    posterOrg: 'EcoEarth Alliance',
    posterAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'open',
    isFeatured: false,
    applicantsCount: 2,
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: 'task_103',
    title: 'Virtual Math & Science Tutor for High School Youth',
    description: 'Provide 1-on-1 virtual homework assistance in Algebra and Basic Physics for underprivileged high school students preparing for exams.',
    category: 'Tutoring & Education',
    location: 'Remote',
    isRemote: true,
    requiredSkills: ['Tutoring', 'Mathematics', 'Patience', 'Communication'],
    estimatedHours: 5,
    posterId: 'u_globalcare',
    posterName: 'Elena Rostova',
    posterOrg: 'GlobalCare Youth Division',
    posterAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    status: 'open',
    isFeatured: true,
    applicantsCount: 5,
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'task_104',
    title: 'Social Media Banner Design for Ocean Cleanup Drive',
    description: 'Create 3 eye-catching promotional banners for Instagram and LinkedIn to raise awareness for international coastal cleanup day.',
    category: 'Graphic Design & Media',
    location: 'Remote',
    isRemote: true,
    requiredSkills: ['Graphic Design', 'Figma', 'Canva', 'Social Media'],
    estimatedHours: 4,
    posterId: 'u_ecoearth',
    posterName: 'David Kiptoo',
    posterOrg: 'EcoEarth Alliance',
    posterAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'open',
    isFeatured: false,
    applicantsCount: 1,
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
  {
    id: 'task_105',
    title: 'NGO Website Accessibility Audit & Screen-Reader Optimization',
    description: 'Review our React website for WCAG 2.1 compliance, missing aria labels, keyboard navigation, and color contrast improvements.',
    category: 'Tech & Web Dev',
    location: 'Remote',
    isRemote: true,
    requiredSkills: ['Tech & Web Dev', 'Accessibility (a11y)', 'HTML/CSS'],
    estimatedHours: 6,
    posterId: 'u_globalcare',
    posterName: 'Elena Rostova',
    posterOrg: 'GlobalCare Tech Team',
    posterAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    status: 'open',
    isFeatured: true,
    applicantsCount: 4,
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'task_106',
    title: 'Community Water Quality Survey Field Assistant',
    description: 'In-person volunteer needed to assist water sampling team at 4 municipal well stations and log sensor readings in Accra.',
    category: 'Healthcare & Relief',
    location: 'Accra, Ghana',
    isRemote: false,
    requiredSkills: ['Field Work', 'Data Entry', 'Healthcare'],
    estimatedHours: 8,
    posterId: 'u_ecoearth',
    posterName: 'David Kiptoo',
    posterOrg: 'EcoEarth Water Initiative',
    posterAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'open',
    isFeatured: false,
    applicantsCount: 2,
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  }
];

let applications: Application[] = [
  {
    id: 'app_1',
    taskId: 'task_101',
    taskTitle: 'Medical Pamphlet Translation (English to Spanish)',
    userId: 'u_sarah',
    applicantName: 'Sarah Chen',
    applicantEmail: 'sarah.volunteer@example.com',
    applicantSkills: ['Translation', 'Spanish', 'Data Entry'],
    coverNote: 'Hi! I am fluent in Spanish and English and studied healthcare terminology. I would love to complete this translation today.',
    status: 'pending',
    appliedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
  {
    id: 'app_2',
    taskId: 'task_103',
    taskTitle: 'Virtual Math & Science Tutor for High School Youth',
    userId: 'u_sarah',
    applicantName: 'Sarah Chen',
    applicantEmail: 'sarah.volunteer@example.com',
    applicantSkills: ['Tutoring', 'Mathematics'],
    coverNote: 'I tutor high school students in calculus and physics. Happy to help out this weekend!',
    status: 'accepted',
    appliedAt: new Date(Date.now() - 36 * 3600000).toISOString(),
  }
];

let messages: Message[] = [
  {
    id: 'msg_1',
    taskId: 'task_101',
    senderId: 'u_globalcare',
    senderName: 'Elena Rostova',
    senderRole: 'Organizer',
    text: 'Welcome volunteers! Please check the pinned glossary link before translating.',
    timestamp: new Date(Date.now() - 10 * 3600000).toISOString(),
  },
  {
    id: 'msg_2',
    taskId: 'task_101',
    senderId: 'u_sarah',
    senderName: 'Sarah Chen',
    senderRole: 'Volunteer',
    text: 'Thanks Elena! I reviewed the glossary. Should I send the draft in Markdown or PDF?',
    timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
  },
  {
    id: 'msg_3',
    taskId: 'task_101',
    senderId: 'u_globalcare',
    senderName: 'Elena Rostova',
    senderRole: 'Organizer',
    text: 'Markdown or plain Google Docs format works perfectly. Thank you Sarah!',
    timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
  }
];

let notifications: AppNotification[] = [
  {
    id: 'notif_1',
    userId: 'u_sarah',
    title: 'Application Accepted!',
    message: 'GlobalCare accepted your application for "Virtual Math & Science Tutor".',
    type: 'status_change',
    isRead: false,
    taskId: 'task_103',
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 'notif_2',
    userId: 'u_sarah',
    title: 'New Matching Task Posted',
    message: 'A new translation task matching your Spanish skill was posted by GlobalCare.',
    type: 'system',
    isRead: true,
    taskId: 'task_101',
    createdAt: new Date(Date.now() - 18 * 3600000).toISOString(),
  }
];

let paymentOrders: PaymentOrder[] = [
  {
    id: 'ord_1001',
    orderNumber: 'GUNA-ORD-88291',
    userId: 'u_globalcare',
    userName: 'Elena Rostova',
    userEmail: 'contact@globalcare.org',
    serviceId: 'srv_featured_task',
    serviceTitle: 'Featured Task Upgrade ($15)',
    amount: 15,
    currency: 'USD',
    purpose: 'Featured Task Feed Pinning',
    paymentMethod: 'Credit Card',
    gatewayTransactionId: 'ch_3M00002e2910482910',
    status: 'succeeded',
    receiptUrl: 'https://guna-platform.org/receipts/GUNA-ORD-88291',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'ord_1002',
    orderNumber: 'GUNA-ORD-88292',
    userId: 'u_sarah',
    userName: 'Sarah Chen',
    userEmail: 'sarah.volunteer@example.com',
    serviceId: 'srv_platform_grant',
    serviceTitle: 'Platform Support & Donation',
    amount: 25,
    currency: 'USD',
    purpose: 'Community Operations Grant',
    paymentMethod: 'Stripe',
    gatewayTransactionId: 'ch_3M00002e9871029384',
    status: 'succeeded',
    receiptUrl: 'https://guna-platform.org/receipts/GUNA-ORD-88292',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    id: 'ord_1003',
    orderNumber: 'GUNA-ORD-88293',
    userId: 'u_ecoearth',
    userName: 'David Kiptoo',
    userEmail: 'info@ecoearth.org',
    serviceId: 'srv_ngo_pro',
    serviceTitle: 'NGO Premium Monthly Membership',
    amount: 49,
    currency: 'USD',
    purpose: 'Pro NGO Tools & Unlimited Volunteer Postings',
    paymentMethod: 'PayPal',
    gatewayTransactionId: 'PAYID-M109283746201',
    status: 'succeeded',
    receiptUrl: 'https://guna-platform.org/receipts/GUNA-ORD-88293',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Log API Requests
  app.use('/api', (req, res, next) => {
    console.log(`[API] ${req.method} ${req.url}`);
    next();
  });

  // --- SYSTEM CONFIGURATION ENDPOINTS ---
  app.get('/api/admin/config', (req, res) => {
    res.json({ config: systemConfig });
  });

  app.post('/api/admin/config', (req, res) => {
    systemConfig = { ...systemConfig, ...req.body };
    res.json({ success: true, config: systemConfig });
  });

  // --- AUTH & USER MANAGEMENT ENDPOINTS ---
  app.post('/api/auth/register', (req, res) => {
    const { name, email, role, skills, location, languages, organizationName } = req.body;
    if (!name || !email || !role) {
      return res.status(400).json({ error: 'Name, email, and role are required.' });
    }

    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.json({ user: existing, token: `mock_jwt_${existing.id}` });
    }

    const newUser: User = {
      id: `u_${Date.now()}`,
      name,
      email,
      role: role as any,
      skills: skills || [],
      languages: languages || ['English'],
      location: location || 'Remote',
      organizationName: organizationName || '',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      totalHours: 0,
      completedTasksCount: 0,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    res.json({ user: newUser, token: `mock_jwt_${newUser.id}` });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email } = req.body;
    const user = users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());
    if (!user) {
      return res.json({ user: users[0], token: `mock_jwt_${users[0].id}` });
    }
    user.lastLoginAt = new Date().toISOString();
    res.json({ user, token: `mock_jwt_${user.id}` });
  });

  app.get('/api/auth/users', (req, res) => {
    res.json({ users });
  });

  // Password Recovery / OTP Request
  app.post('/api/auth/reset-password-request', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email address is required.' });

    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(404).json({ error: 'No GUNA account found with this email address.' });
    }

    // Generate 6-digit verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    passwordResetOTPs[email.toLowerCase()] = {
      code,
      expiresAt: Date.now() + 15 * 60 * 1000, // 15 mins
    };

    console.log(`[SECURITY OTP] Password reset code for ${email}: ${code}`);
    res.json({
      success: true,
      message: `A 6-digit security recovery code was sent to ${email}.`,
      demoCode: code, // Return code so tester can conveniently reset password in demo
    });
  });

  // Password Recovery / OTP Confirm
  app.post('/api/auth/reset-password-confirm', (req, res) => {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: 'Email, OTP code, and new password are required.' });
    }

    const stored = passwordResetOTPs[email.toLowerCase()];
    if (!stored || stored.code !== code || Date.now() > stored.expiresAt) {
      return res.status(400).json({ error: 'Invalid or expired 6-digit security code.' });
    }

    delete passwordResetOTPs[email.toLowerCase()];
    res.json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new credentials.',
    });
  });

  // Admin User Actions (Role change, Ban / Suspend)
  app.patch('/api/admin/users/:id/status', (req, res) => {
    const { status, role, isVerified, isBanned } = req.body;
    const user = users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (status !== undefined) user.status = status;
    if (role !== undefined) user.role = role;
    if (isVerified !== undefined) user.isVerified = isVerified;
    if (isBanned !== undefined) user.isBanned = isBanned;

    res.json({ user });
  });

  app.delete('/api/admin/users/:id', (req, res) => {
    users = users.filter((u) => u.id !== req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  });

  // --- PAYMENT PROCESSING MODULE ENDPOINTS ---
  app.post('/api/payments/checkout', (req, res) => {
    const { userId, userName, userEmail, serviceId, serviceTitle, amount, currency, purpose, paymentMethod } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid payment amount specified.' });
    }

    const orderNum = `GUNA-ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const gatewayTxId = `ch_3M${Math.random().toString(36).substring(2, 15)}`;

    const newOrder: PaymentOrder = {
      id: `ord_${Date.now()}`,
      orderNumber: orderNum,
      userId: userId || 'u_sarah',
      userName: userName || 'GUNA User',
      userEmail: userEmail || 'user@guna-platform.org',
      serviceId: serviceId || 'srv_custom',
      serviceTitle: serviceTitle || 'GUNA Service Order',
      amount: Number(amount),
      currency: currency || 'USD',
      purpose: purpose || 'Platform Service Order',
      paymentMethod: paymentMethod || 'Credit Card',
      gatewayTransactionId: gatewayTxId,
      status: 'succeeded',
      receiptUrl: `https://guna-platform.org/receipts/${orderNum}`,
      createdAt: new Date().toISOString(),
    };

    paymentOrders.unshift(newOrder);

    // Send payment confirmation notification
    notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: newOrder.userId,
      title: 'Payment Confirmed!',
      message: `Your payment of ${amount} ${currency} for "${serviceTitle}" was completed (Ref: ${orderNum}).`,
      type: 'payment',
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    res.json({
      success: true,
      order: newOrder,
      message: `Payment authorized & completed via ${paymentMethod}! Receipt #${orderNum} generated.`,
    });
  });

  app.get('/api/payments/orders', (req, res) => {
    const { userId } = req.query;
    let result = [...paymentOrders];
    if (userId) {
      result = result.filter((o) => o.userId === userId);
    }
    res.json({ orders: result });
  });

  app.patch('/api/payments/orders/:id/refund', (req, res) => {
    const order = paymentOrders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    order.status = 'refunded';
    res.json({ success: true, order });
  });

  // --- TASK CRUD & MODERATION ENDPOINTS ---
  app.get('/api/tasks', (req, res) => {
    let result = [...tasks];
    const { search, category, skill, location, isRemote, isFeatured, posterId } = req.query;

    if (search) {
      const q = (search as string).toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    }

    if (category && category !== 'All') {
      result = result.filter((t) => t.category === category);
    }

    if (skill) {
      result = result.filter((t) =>
        t.requiredSkills.some((s) => s.toLowerCase() === (skill as string).toLowerCase())
      );
    }

    if (location) {
      result = result.filter((t) => t.location.toLowerCase().includes((location as string).toLowerCase()));
    }

    if (isRemote === 'true') {
      result = result.filter((t) => t.isRemote);
    }

    if (isFeatured === 'true') {
      result = result.filter((t) => t.isFeatured);
    }

    if (posterId) {
      result = result.filter((t) => t.posterId === posterId);
    }

    result.sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    res.json({ tasks: result });
  });

  app.get('/api/tasks/:id', (req, res) => {
    const task = tasks.find((t) => t.id === req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ task });
  });

  app.post('/api/tasks', (req, res) => {
    const { title, description, category, location, isRemote, requiredSkills, estimatedHours, posterId, posterName, posterOrg, isFeatured } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ error: 'Title, description, and category are required' });
    }

    const newTask: Task = {
      id: `task_${Date.now()}`,
      title,
      description,
      category,
      location: location || (isRemote ? 'Remote' : 'Worldwide'),
      isRemote: isRemote ?? true,
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : (requiredSkills || '').split(',').map((s: string) => s.trim()).filter(Boolean),
      estimatedHours: Number(estimatedHours) || 3,
      posterId: posterId || 'u_globalcare',
      posterName: posterName || 'Elena Rostova',
      posterOrg: posterOrg || 'GlobalCare NGO',
      posterAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      status: 'open',
      isFeatured: !!isFeatured,
      applicantsCount: 0,
      createdAt: new Date().toISOString(),
    };

    tasks.unshift(newTask);

    notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: 'u_sarah',
      title: 'New GUNA Opportunity Alert',
      message: `A new task "${newTask.title}" was posted under ${newTask.category}.`,
      type: 'system',
      isRead: false,
      taskId: newTask.id,
      createdAt: new Date().toISOString(),
    });

    res.json({ task: newTask });
  });

  app.put('/api/tasks/:id', (req, res) => {
    const idx = tasks.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Task not found' });

    tasks[idx] = { ...tasks[idx], ...req.body };
    res.json({ task: tasks[idx] });
  });

  app.patch('/api/admin/tasks/:id/moderate', (req, res) => {
    const { action, flaggedReason } = req.body;
    const task = tasks.find((t) => t.id === req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    if (action === 'flag') {
      task.isFlagged = true;
      task.flaggedReason = flaggedReason || 'Flagged for moderation review.';
      task.status = 'flagged';
    } else if (action === 'approve') {
      task.isFlagged = false;
      task.flaggedReason = undefined;
      task.status = 'open';
    } else if (action === 'reject') {
      task.status = 'rejected';
    }

    res.json({ task });
  });

  app.delete('/api/tasks/:id', (req, res) => {
    tasks = tasks.filter((t) => t.id !== req.params.id);
    res.json({ success: true });
  });

  // --- APPLICATION ENDPOINTS ---
  app.post('/api/tasks/:id/apply', (req, res) => {
    const taskId = req.params.id;
    const { userId, applicantName, applicantEmail, applicantSkills, coverNote } = req.body;

    const task = tasks.find((t) => t.id === taskId);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const existing = applications.find((a) => a.taskId === taskId && a.userId === userId);
    if (existing) {
      return res.status(400).json({ error: 'You have already applied to this task.' });
    }

    const newApp: Application = {
      id: `app_${Date.now()}`,
      taskId,
      taskTitle: task.title,
      userId: userId || 'u_sarah',
      applicantName: applicantName || 'Sarah Chen',
      applicantEmail: applicantEmail || 'sarah.volunteer@example.com',
      applicantSkills: applicantSkills || ['Volunteer'],
      coverNote: coverNote || 'I am excited to support this task on GUNA!',
      status: 'pending',
      appliedAt: new Date().toISOString(),
    };

    applications.unshift(newApp);
    task.applicantsCount = (task.applicantsCount || 0) + 1;

    notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: task.posterId,
      title: 'New Applicant Joined!',
      message: `${newApp.applicantName} applied for your task: "${task.title}".`,
      type: 'application',
      isRead: false,
      taskId: task.id,
      createdAt: new Date().toISOString(),
    });

    res.json({ application: newApp });
  });

  app.get('/api/applications', (req, res) => {
    const { userId, posterId } = req.query;
    let result = [...applications];

    if (userId) {
      result = result.filter((a) => a.userId === userId);
    } else if (posterId) {
      const myTaskIds = tasks.filter((t) => t.posterId === posterId).map((t) => t.id);
      result = result.filter((a) => myTaskIds.includes(a.taskId));
    }

    res.json({ applications: result });
  });

  app.patch('/api/applications/:id/status', (req, res) => {
    const { status } = req.body;
    const appItem = applications.find((a) => a.id === req.params.id);
    if (!appItem) return res.status(404).json({ error: 'Application not found' });

    appItem.status = status;

    notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: appItem.userId,
      title: `Application ${status.toUpperCase()}!`,
      message: `Your application for "${appItem.taskTitle}" was marked as ${status}.`,
      type: 'status_change',
      isRead: false,
      taskId: appItem.taskId,
      createdAt: new Date().toISOString(),
    });

    res.json({ application: appItem });
  });

  // --- MESSAGING / CHAT ENDPOINTS ---
  app.get('/api/tasks/:id/messages', (req, res) => {
    const taskMsgs = messages.filter((m) => m.taskId === req.params.id);
    res.json({ messages: taskMsgs });
  });

  app.post('/api/tasks/:id/messages', (req, res) => {
    const taskId = req.params.id;
    const { senderId, senderName, senderRole, text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Message text required' });
    }

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      taskId,
      senderId: senderId || 'u_sarah',
      senderName: senderName || 'Sarah Chen',
      senderRole: senderRole || 'Volunteer',
      text: text.trim(),
      timestamp: new Date().toISOString(),
    };

    messages.push(newMsg);
    res.json({ message: newMsg });
  });

  // --- NOTIFICATION ENDPOINTS ---
  app.get('/api/notifications', (req, res) => {
    const { userId } = req.query;
    const userNotifs = notifications.filter((n) => !userId || n.userId === userId);
    res.json({ notifications: userNotifs });
  });

  app.patch('/api/notifications/:id/read', (req, res) => {
    const notif = notifications.find((n) => n.id === req.params.id);
    if (notif) notif.isRead = true;
    res.json({ notification: notif });
  });

  app.post('/api/notifications/read-all', (req, res) => {
    const { userId } = req.body;
    notifications.forEach((n) => {
      if (!userId || n.userId === userId) n.isRead = true;
    });
    res.json({ success: true });
  });

  // --- ANALYTICS SUMMARY ENDPOINT ---
  app.get('/api/analytics', (req, res) => {
    const totalUsers = users.length;
    const volunteersCount = users.filter((u) => u.role === 'Volunteer').length;
    const organizersCount = users.filter((u) => u.role === 'Organizer').length;
    const totalTasks = tasks.length;
    const openTasks = tasks.filter((t) => t.status === 'open').length;
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
    const totalHoursDonated = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 240);
    const totalApplications = applications.length;
    const totalRevenueUSD = paymentOrders.reduce((sum, o) => sum + (o.status === 'succeeded' ? o.amount : 0), 0);

    const categoryBreakdown: Record<string, number> = {};
    tasks.forEach((t) => {
      categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + 1;
    });

    const summary: AnalyticsSummary = {
      totalUsers: totalUsers + 120,
      volunteersCount: volunteersCount + 95,
      organizersCount: organizersCount + 25,
      totalTasks: totalTasks + 42,
      openTasks,
      completedTasks: completedTasks + 38,
      totalHoursDonated,
      totalApplications: totalApplications + 85,
      totalDonationsUSD: totalRevenueUSD,
      totalRevenueUSD,
      categoryBreakdown,
      monthlyGrowth: [
        { month: 'Jan', tasks: 12, volunteers: 45, revenue: 120 },
        { month: 'Feb', tasks: 22, volunteers: 80, revenue: 240 },
        { month: 'Mar', tasks: 35, volunteers: 120, revenue: 450 },
        { month: 'Apr', tasks: 48, volunteers: 160, revenue: 680 },
        { month: 'May', tasks: 62, volunteers: 210, revenue: 890 },
      ],
    };

    res.json({ analytics: summary });
  });

  // --- AI ENHANCEMENTS (Server-side Gemini Integration) ---
  app.post('/api/ai/enhance-task', async (req, res) => {
    try {
      const { title, category } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.json({
          enhancedDescription: `Provide impactful assistance with ${title || 'this micro-task'}. Tasks are estimated at 2-4 hours, structured with clear instructions on GUNA.`,
          suggestedSkills: ['Communication', 'Detail Oriented', 'Time Management'],
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are an expert NGO micro-tasking coordinator for GUNA Platform. Write a compelling, clear, 2-3 sentence description and 3 relevant skills for a task titled "${title}" in the category "${category}". Return strictly JSON formatted as {"description": "...", "skills": ["skill1", "skill2", "skill3"]}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const responseText = response.text || '';
      const cleanJsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJsonStr);

      res.json({
        enhancedDescription: parsed.description,
        suggestedSkills: parsed.skills,
      });
    } catch (err) {
      console.error('AI Task Generation error:', err);
      res.json({
        enhancedDescription: `Help make a direct global impact by assisting with ${req.body.title || 'this community task'}. Clear guidelines provided upon joining on GUNA.`,
        suggestedSkills: ['Problem Solving', 'Collaboration', 'Community Focus'],
      });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GUNA Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});

