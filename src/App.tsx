import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "./components/ui/toaster";
import { TooltipProvider } from "./components/ui/tooltip";
import { AuthProvider } from "./hooks/use-auth";
import { ProtectedRoute } from "./components/auth/protected-route";
import NotFound from "./pages/not-found";
import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import Courses from "./pages/courses";
import CourseDetail from "./pages/course-detail";

import Notes from "./pages/notes";
import NoteDetail from "./pages/note-detail";
import Forum from "./pages/forum";
import ForumTopic from "./pages/forum-topic";
import Profile from "./pages/profile";
import Reports from "./pages/reports";
import UserManagement from "./pages/user-management";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/login" component={Login} />

      {/* Protected routes */}
      <Route path="/" component={() => <Dashboard />} />
      <Route path="/dashboard" component={() => <Dashboard />} />
      <Route path="/courses" component={() => <Courses />} />
      <Route path="/courses/:id" component={() => <CourseDetail />} />
      <Route path="/notes" component={() => <Notes />} />
      <Route path="/notes/:id" component={() => <NoteDetail />} />
      <Route path="/forum" component={() => <Forum />} />
      <Route path="/forum/topics/:id" component={() => <ForumTopic />} />
      <Route path="/profile" component={() => <Profile />} />
      <Route path="/reports" component={() => <Reports />} />
      <Route path="/users" component={() => <UserManagement />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
