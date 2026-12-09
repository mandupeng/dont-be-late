import { useRef, useEffect, useState } from 'react';
import { Box, Button, Flex, Heading, HStack, Input, Stack, Text } from '@chakra-ui/react';
import { X } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { trackEvent } from '../lib/analytics';
import { apiRequest, type UserProfile } from '../lib/api';
import { useAppStore } from '../stores/useAppStore';

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AuthDialog({ open, onClose }: AuthDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const setAuth = useAppStore((s) => s.setAuth);
  const [email, setEmail] = useState('adhd.hero@gmail.com');
  const [name, setName] = useState('김태희');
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
            Google 계정으로 로그인
          </Heading>
          <Button size="xs" variant="ghost" onClick={onClose} aria-label="Close dialog" borderRadius="8px">
            <X size={16} strokeWidth={1.5} />
          </Button>
        </Flex>
        <Text fontSize="14px" color="var(--dbl-muted)" mb={5}>
          구독 정보, 집 환경 변수, 회의 타이머가 계정에 동기화됩니다.
        </Text>

        <Stack gap={3} mb={4}>
          <Box>
            <Text fontSize="13px" fontWeight="500" mb={1} color="var(--dbl-secondary)">
              이메일
            </Text>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              size="md"
              borderRadius="10px"
              borderColor="var(--dbl-border)"
            />
          </Box>
          <Box>
            <Text fontSize="13px" fontWeight="500" mb={1} color="var(--dbl-secondary)">
              이름
            </Text>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="이름 입력"
              size="md"
              borderRadius="10px"
              borderColor="var(--dbl-border)"
            />
          </Box>
        </Stack>

        {/* VibeLegal #1 (Age Gate) & #7 (Separated Required/Optional Consent) */}
        <Stack gap={2} mb={5} fontSize="12px" color="var(--dbl-secondary)">
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={ageConfirmed}
              onChange={(e) => setAgeConfirmed(e.target.checked)}
            />
            <span>[필수] 만 14세 이상(미국 기준 만 13세 이상)입니다.</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={privacyConfirmed}
              onChange={(e) => setPrivacyConfirmed(e.target.checked)}
            />
            <span>
              [필수]{' '}
              <RouterLink to="/privacy" onClick={onClose} style={{ color: 'var(--dbl-accent)', textDecoration: 'underline' }}>
                개인정보 처리방침
              </RouterLink>{' '}
              및{' '}
              <RouterLink to="/terms" onClick={onClose} style={{ color: 'var(--dbl-accent)', textDecoration: 'underline' }}>
                이용약관
              </RouterLink>
              에 동의합니다.
            </span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
            />
            <span>[선택] 출시 소식 및 이벤트 안내 수신에 동의합니다.</span>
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
            Continue with Google
          </Button>
        </HStack>
      </Box>
    </dialog>
  );
}
