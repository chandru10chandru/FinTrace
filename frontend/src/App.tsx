import { useState, useEffect } from 'react';
import { useUser, useClerk } from '@clerk/clerk-react';
import { ShaderLandingPage } from './components/fintrace/ShaderLandingPage';
import { ClerkAuthModal } from './components/auth/ClerkAuthModal';
import { ResearchWorkspace } from './components/workspace/ResearchWorkspace';
import { UserSession } from './types';

const SESSION_STORAGE_KEY = 'fintrace_user_session_v1';
const HAS_CLERK = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);

export default function App() {
  const [view, setView] = useState<'landing' | 'workspace'>('landing');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [userSession, setUserSession] = useState<UserSession | null>(null);

  // Clerk hooks (active when ClerkProvider is present)
  let clerkUser: any = null;
  let isClerkSignedIn = false;
  let clerkSignOut: (() => Promise<void>) | null = null;

  try {
    if (HAS_CLERK) {
      const userHook = useUser();
      const clerkHook = useClerk();
      clerkUser = userHook.user;
      isClerkSignedIn = Boolean(userHook.isSignedIn);
      clerkSignOut = clerkHook.signOut;
    }
  } catch {
    // Graceful fallback if outside Clerk context
  }

  // Synchronize Clerk user state with FinTrace session
  useEffect(() => {
    if (isClerkSignedIn && clerkUser) {
      const liveSession: UserSession = {
        name: clerkUser.fullName || clerkUser.firstName || 'Verified Analyst',
        email: clerkUser.primaryEmailAddress?.emailAddress || 'analyst@fintrace.in',
        role: 'Verified Institutional Analyst',
        institution: 'Institutional Research Desk',
        clerkUserId: clerkUser.id,
        avatar: clerkUser.imageUrl,
      };
      setUserSession(liveSession);
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(liveSession));
      } catch {}
      setView('workspace');
      window.location.hash = 'workspace';
      setAuthModalOpen(false);
    }
  }, [isClerkSignedIn, clerkUser]);

  // Restore session from localStorage if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (saved && !userSession) {
        const session: UserSession = JSON.parse(saved);
        setUserSession(session);
      }
    } catch {}

    // Check URL query or hash
    if (window.location.hash === '#workspace' || window.location.search.includes('view=workspace')) {
      setView('workspace');
    }
  }, []);

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (session: UserSession) => {
    setUserSession(session);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {}
    setView('workspace');
    window.location.hash = 'workspace';
  };

  const handleEnterWorkspaceDirectly = () => {
    if (!userSession) {
      const defaultSession: UserSession = {
        name: 'Anand Sharma',
        email: 'anand.sharma@research.institution.in',
        role: 'Research Analyst',
        institution: 'Institutional Research Desk',
      };
      setUserSession(defaultSession);
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(defaultSession));
      } catch {}
    }
    setView('workspace');
    window.location.hash = 'workspace';
  };

  const handleSignOut = async () => {
    setUserSession(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}
    if (clerkSignOut) {
      try {
        await clerkSignOut();
      } catch {}
    }
    setView('landing');
    window.location.hash = '';
  };

  const handleReturnToLanding = () => {
    setView('landing');
    window.location.hash = '';
  };

  return (
    <>
      {view === 'landing' ? (
        <ShaderLandingPage
          onOpenAuth={handleOpenAuth}
          onEnterWorkspace={handleEnterWorkspaceDirectly}
        />
      ) : (
        <ResearchWorkspace
          session={
            userSession || {
              name: 'Anand Sharma',
              email: 'anand.sharma@research.institution.in',
              role: 'Research Analyst',
              institution: 'Institutional Research Desk',
            }
          }
          onSignOut={handleSignOut}
          onReturnToLanding={handleReturnToLanding}
        />
      )}

      {/* Two-Column Clerk Authentication Modal */}
      <ClerkAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        initialMode={authModalMode}
      />
    </>
  );
}
