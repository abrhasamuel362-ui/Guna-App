import React, { useState, useEffect } from 'react';
import { User, Task, Application, Message, AppNotification } from './types';
import { Language } from './lib/i18n';
import { Navbar } from './components/Navbar';
import { TaskFeed } from './components/TaskFeed';
import { TaskDetailModal } from './components/TaskDetailModal';
import { CreateTaskModal } from './components/CreateTaskModal';
import { MyApplicationsView } from './components/MyApplicationsView';
import { ProfileView } from './components/ProfileView';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { AdminPanel } from './components/AdminPanel';
import { PaymentsView } from './components/PaymentsView';
import { DonateModal } from './components/DonateModal';
import { AuthModal } from './components/AuthModal';
import { PwaOfflineBanner } from './components/PwaOfflineBanner';
import { SettingsModal } from './components/SettingsModal';
import { Footer } from './components/Footer';
import { GoogleDriveView } from './components/GoogleDriveView';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [currentLang, setCurrentLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<string>('feed');

  // Data Collections
  const [tasks, setTasks] = useState<Task[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Modals & Drawers
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const isDark = theme === 'dark';

  // Initial Data Fetch
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksRes, usersRes, notifsRes] = await Promise.all([
        fetch('/api/tasks').then((r) => r.json()),
        fetch('/api/auth/users').then((r) => r.json()),
        fetch('/api/notifications').then((r) => r.json()),
      ]);

      if (tasksRes.tasks) setTasks(tasksRes.tasks);
      if (usersRes.users) {
        setAllUsers(usersRes.users);
        // Default to Sarah Chen (Volunteer) for immediate interactive experience
        if (!currentUser) {
          setCurrentUser(usersRes.users[0]);
        }
      }
      if (notifsRes.notifications) setNotifications(notifsRes.notifications);
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  };

  // Fetch applications whenever current user changes
  useEffect(() => {
    if (!currentUser) return;

    const url =
      currentUser.role === 'Organizer'
        ? `/api/applications?posterId=${currentUser.id}`
        : `/api/applications?userId=${currentUser.id}`;

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.applications) setApplications(data.applications);
      })
      .catch((err) => console.error('Failed to load applications:', err));
  }, [currentUser]);

  // Fetch messages when a task is selected
  useEffect(() => {
    if (!selectedTask) return;
    fetch(`/api/tasks/${selectedTask.id}/messages`)
      .then((r) => r.json())
      .then((data) => {
        if (data.messages) setMessages(data.messages);
      })
      .catch((err) => console.error('Failed to load messages:', err));
  }, [selectedTask]);

  // Handlers
  const handleSelectDemoUser = (userId: string) => {
    const found = allUsers.find((u) => u.id === userId);
    if (found) {
      setCurrentUser(found);
    }
  };

  const handleApplyToTask = async (taskId: string, coverNote: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id,
          applicantName: currentUser?.name,
          applicantEmail: currentUser?.email,
          applicantSkills: currentUser?.skills,
          coverNote,
        }),
      });
      const data = await res.json();
      if (data.application) {
        setApplications((prev) => [data.application, ...prev]);
        // Refresh tasks to update count
        fetchData();
      }
    } catch (err) {
      console.error('Application failed:', err);
    }
  };

  const handleSendMessage = async (taskId: string, text: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser?.id,
          senderName: currentUser?.name,
          senderRole: currentUser?.role,
          text,
        }),
      });
      const data = await res.json();
      if (data.message) {
        setMessages((prev) => [...prev, data.message]);
      }
    } catch (err) {
      console.error('Send message failed:', err);
    }
  };

  const handleCreateTask = async (taskData: any) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      });
      const data = await res.json();
      if (data.task) {
        setTasks((prev) => [data.task, ...prev]);
        setActiveTab('feed');
      }
    } catch (err) {
      console.error('Create task failed:', err);
    }
  };

  const handleUpdateAppStatus = async (appId: string, status: 'accepted' | 'declined') => {
    try {
      const res = await fetch(`/api/applications/${appId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.application) {
        setApplications((prev) =>
          prev.map((a) => (a.id === appId ? data.application : a))
        );
      }
    } catch (err) {
      console.error('Update status failed:', err);
    }
  };

  const handleVerifyUser = (userId: string) => {
    setAllUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isVerified: true } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, isVerified: true } : null));
    }
  };

  const handleToggleFeatureTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, isFeatured: !t.isFeatured } : t))
    );
  };

  const handleDeleteTask = (taskId: string) => {
    fetch(`/api/tasks/${taskId}`, { method: 'DELETE' }).then(() => {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    });
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 selection:bg-indigo-500 selection:text-white flex flex-col justify-between relative overflow-x-hidden ${
      isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      {/* Background Mesh Gradients for Frosted Glass Aesthetic */}
      {isDark ? (
        <>
          <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 blur-[140px] rounded-full pointer-events-none z-0" />
          <div className="fixed bottom-[10%] right-[-10%] w-[45%] h-[45%] bg-emerald-600/15 blur-[140px] rounded-full pointer-events-none z-0" />
          <div className="fixed top-[40%] left-[30%] w-[35%] h-[35%] bg-purple-600/15 blur-[150px] rounded-full pointer-events-none z-0" />
        </>
      ) : (
        <>
          <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-300/30 blur-[140px] rounded-full pointer-events-none z-0" />
          <div className="fixed bottom-[10%] right-[-10%] w-[45%] h-[45%] bg-emerald-300/25 blur-[140px] rounded-full pointer-events-none z-0" />
          <div className="fixed top-[40%] left-[30%] w-[35%] h-[35%] bg-purple-300/25 blur-[150px] rounded-full pointer-events-none z-0" />
        </>
      )}

      <div className="relative z-10 flex flex-col min-h-screen justify-between">
        <div>
          {/* PWA Offline Indicator */}
          <PwaOfflineBanner />

          {/* Main Navbar */}
          <Navbar
            currentUser={currentUser}
            currentLang={currentLang}
            notifications={notifications}
            activeTab={activeTab}
            theme={theme}
            setActiveTab={setActiveTab}
            setLanguage={setCurrentLang}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            onOpenAuth={() => setIsAuthOpen(true)}
            onOpenCreateTask={() => setIsCreateTaskOpen(true)}
            onOpenDonate={() => setIsDonateOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSelectDemoUser={handleSelectDemoUser}
          />

          {/* Primary Main Content View Container */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
            {activeTab === 'feed' && (
              <TaskFeed
                tasks={tasks}
                currentLang={currentLang}
                onSelectTask={(task) => setSelectedTask(task)}
                onOpenCreateTask={() => setIsCreateTaskOpen(true)}
              />
            )}

            {activeTab === 'applications' && (
              <MyApplicationsView
                currentUser={currentUser}
                currentLang={currentLang}
                applications={applications}
                tasks={tasks}
                onUpdateAppStatus={handleUpdateAppStatus}
                onSelectTask={(task) => setSelectedTask(task)}
              />
            )}

            {activeTab === 'payments' && (
              <PaymentsView
                currentUser={currentUser}
                theme={theme}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsDashboard currentLang={currentLang} />
            )}

            {activeTab === 'drive' && (
              <GoogleDriveView theme={theme} />
            )}

            {activeTab === 'admin' && (
              <AdminPanel
                currentUser={currentUser}
                users={allUsers}
                tasks={tasks}
                theme={theme}
                onVerifyUser={handleVerifyUser}
                onToggleFeatureTask={handleToggleFeatureTask}
                onDeleteTask={handleDeleteTask}
                onSelectDemoUser={handleSelectDemoUser}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                currentUser={currentUser}
                currentLang={currentLang}
                onUpdateUser={(updated) => {
                  if (currentUser) {
                    const newUser = { ...currentUser, ...updated };
                    setCurrentUser(newUser);
                    setAllUsers((prev) =>
                      prev.map((u) => (u.id === newUser.id ? newUser : u))
                    );
                  }
                }}
              />
            )}
          </main>
        </div>

        {/* Footer */}
        <Footer
          theme={theme}
          setActiveTab={setActiveTab}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      </div>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentTheme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        currentLang={currentLang}
        setLanguage={setCurrentLang}
      />
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          currentUser={currentUser}
          currentLang={currentLang}
          applications={applications}
          messages={messages}
          onClose={() => setSelectedTask(null)}
          onApply={handleApplyToTask}
          onSendMessage={handleSendMessage}
          onOpenDonate={() => {
            setSelectedTask(null);
            setIsDonateOpen(true);
          }}
        />
      )}

      {isCreateTaskOpen && (
        <CreateTaskModal
          currentUser={currentUser}
          currentLang={currentLang}
          onClose={() => setIsCreateTaskOpen(false)}
          onCreateTask={handleCreateTask}
        />
      )}

      {isDonateOpen && (
        <DonateModal
          currentUser={currentUser}
          currentLang={currentLang}
          onClose={() => setIsDonateOpen(false)}
        />
      )}

      {isAuthOpen && (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
          onLogin={(email) => {
            const found = allUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
            if (found) setCurrentUser(found);
          }}
          onRegister={(data) => {
            fetch('/api/auth/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(data),
            })
              .then((r) => r.json())
              .then((res) => {
                if (res.user) {
                  setCurrentUser(res.user);
                  setAllUsers((prev) => [...prev, res.user]);
                }
              });
          }}
          onSelectDemoUser={handleSelectDemoUser}
        />
      )}
    </div>
  );
}

