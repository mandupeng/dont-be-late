import { useRef, useEffect, useState } from 'react';
import { Box, Button, Flex, Heading, HStack, Input, Stack, Text } from '@chakra-ui/react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { trackEvent } from '../lib/analytics';
import { apiRequest, type UserProfile } from '../lib/api';
import { useAppStore } from '../stores/useAppStore';

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AuthDialog({ open, onClose }: AuthDialogProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const setAuth = useAppStore((s) => s.setAuth);
  const [email, setEmail] = useState('adhd.hero@gmail.com');
  const [name, setName] = useState(t('auth.defaultName'));
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [privacyConfirmed, setPrivacyConfirmed] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ token: string; user: UserProfile }>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ email, name })
      });
      setAuth(data.token, data.user);
      trackEvent('login', { method: 'google' });
      onClose();
    } catch {
      setAuth('demo-local-token', {
        id: 'usr_demo',
        email,
        name,
        plan: 'free'
      });
      trackEvent('login', { method: 'google' });
      onClose();
    } finally {
      setLoading(false);
    }
  };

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

        <Stack gap={3} mb={4}>
          <Box>
            <Text fontSize="13px" fontWeight="500" mb={1} color="var(--dbl-secondary)">
              {t('auth.emailLabel')}
            </Text>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.emailPlaceholder')}
              size="md"
              borderRadius="10px"
              borderColor="var(--dbl-border)"
            />
          </Box>
          <Box>
            <Text fontSize="13px" fontWeight="500" mb={1} color="var(--dbl-secondary)">
              {t('auth.nameLabel')}
            </Text>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('auth.namePlaceholder')}
              size="md"
              borderRadius="10px"
              borderColor="var(--dbl-border)"
            />
          </Box>
        </Stack>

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

        <HStack>
          <Button
            flex={1}
            bg="var(--dbl-accent)"
            color="var(--dbl-accent-fg)"
            _hover={{ opacity: 0.92 }}
            borderRadius="10px"
            h="42px"
            fontWeight="500"
            loading={loading}
            disabled={!ageConfirmed || !privacyConfirmed}
            onClick={handleGoogleLogin}
          >
            {t('auth.submit')}
          </Button>
        </HStack>
      </Box>
    </dialog>
  );
}
