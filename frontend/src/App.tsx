import { useState, useEffect } from 'react';
import { ShaderLandingPage } from './components/fintrace/ShaderLandingPage';
import { ClerkAuthModal } from './components/auth/ClerkAuthModal';
import { ResearchWorkspace } from './components/workspace/ResearchWorkspace';
import { UserSession } from './types';

const SESSION_STORAGE_KEY = 'fintrace_user_session_v1';

export default function App() {
  const [view, setView] = useState<'landing' | 'workspace'>('landing');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [userSession, setUserSession] = useState<UserSession | null>(null);

  // Restore session from localStorage if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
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

  const handleSignOut = () => {
    setUserSession(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}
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
