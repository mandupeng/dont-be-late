import { useEffect, useRef, useState } from 'react';
import { Box, Button, Flex, Heading, Stack, Text } from '@chakra-ui/react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { trackEvent } from '../lib/analytics';
import { apiRequest, type UserProfile } from '../lib/api';
import { useAppStore } from '../stores/useAppStore';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (res: { credential: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

export function AuthDialog({ open, onClose }: AuthDialogProps) {
  const { t, i18n } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const setAuth = useAppStore((s) => s.setAuth);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [privacyConfirmed, setPrivacyConfirmed] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setErrorMsg('');
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open || !GOOGLE_CLIENT_ID || !ageConfirmed || !privacyConfirmed) return;

    const renderGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          setErrorMsg('');
          try {
            const data = await apiRequest<{ token: string; user: UserProfile }>('/auth/google', {
              method: 'POST',
              body: JSON.stringify({ idToken: response.credential })
            });
            setAuth(data.token, data.user);
            trackEvent('login', { method: 'google' });
            onClose();
          } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed');
          }
        }
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        locale: i18n.language
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return;
    }

    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = renderGoogleButton;
      document.head.appendChild(script);
    }
  }, [open, ageConfirmed, privacyConfirmed, i18n.language, setAuth, onClose]);

  const canSignIn = ageConfirmed && privacyConfirmed;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="auth-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        const rect = dialogRef.current?.getBoundingClientRect();
        if (!rect) return;
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        ) {
          onClose();
        }
      }}
      style={{
        border: '1px solid var(--dbl-border)',
        borderRadius: '16px',
        padding: 0,
        maxWidth: '400px',
        width: '92vw',
        background: 'var(--dbl-surface)',
        color: 'var(--dbl-text)',
        boxShadow: '0 20px 48px rgba(0, 0, 0, 0.28)'
      }}
    >
      <Box p={6}>
        <Flex justify="space-between" align="center" mb={3}>
          <Heading id="auth-dialog-title" fontSize="18px" fontWeight="600">
            {t('auth.title')}
          </Heading>
          <Button size="xs" variant="ghost" onClick={onClose} aria-label={t('auth.closeLabel')} borderRadius="8px">
            <X size={16} strokeWidth={1.5} />
          </Button>
        </Flex>
        <Text fontSize="14px" color="var(--dbl-muted)" mb={5}>
          {t('auth.subtitle')}
        </Text>

        <Stack gap={2} mb={5} fontSize="12px" color="var(--dbl-secondary)">
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={ageConfirmed}
              onChange={(e) => setAgeConfirmed(e.target.checked)}
            />
            <span>{t('auth.ageCheck')}</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={privacyConfirmed}
              onChange={(e) => setPrivacyConfirmed(e.target.checked)}
            />
            <span>
              {t('auth.termsPrefix')}{' '}
              <RouterLink to="/privacy" onClick={onClose} style={{ color: 'var(--dbl-accent)', textDecoration: 'underline' }}>
                {t('auth.privacyLink')}
              </RouterLink>{' '}
              {t('auth.termsAnd')}{' '}
              <RouterLink to="/terms" onClick={onClose} style={{ color: 'var(--dbl-accent)', textDecoration: 'underline' }}>
                {t('auth.termsLink')}
              </RouterLink>
              {t('auth.termsSuffix')}
            </span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
            />
            <span>{t('auth.marketingCheck')}</span>
          </label>
        </Stack>

        {errorMsg && (
          <Text fontSize="12px" color="#e5484d" mb={3}>
            {errorMsg}
          </Text>
        )}

        {!GOOGLE_CLIENT_ID ? (
          <Box p={3} borderRadius="10px" bg="var(--dbl-surface-2)" fontSize="12px" color="var(--dbl-muted)">
            Google OAuth setup required: set <code>VITE_GOOGLE_CLIENT_ID</code> and <code>VITE_API_URL</code>.
          </Box>
        ) : !canSignIn ? (
          <Button
            w="full"
            h="42px"
            borderRadius="10px"
            bg="var(--dbl-surface-2)"
            color="var(--dbl-muted)"
            disabled
          >
            {t('auth.submit')}
          </Button>
        ) : (
          <Flex justify="center" minH="44px">
            <div ref={googleBtnRef} />
          </Flex>
        )}
      </Box>
    </dialog>
  );
}
