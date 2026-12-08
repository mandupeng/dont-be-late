import { useRef, useEffect } from 'react';
import { Box, Button, Flex, Heading, HStack, Input, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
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
  const [name, setName] = useState('Time Hero');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    setError('');
    try {
      const data = await apiRequest<{ token: string; user: UserProfile }>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ email, name })
      });
      setAuth(data.token, data.user);
      onClose();
    } catch {
      // Fallback for static/offline demo preview
      setAuth('demo-local-token', {
        id: 'usr_demo',
        email,
        name,
        plan: 'free'
      });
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
        border: '1px solid rgba(128,128,128,0.25)',
        borderRadius: '20px',
        padding: 0,
        maxWidth: '420px',
        width: '92vw',
        background: 'var(--dbl-surface)',
        color: 'var(--dbl-text)',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)'
      }}
    >
      <Box p={7}>
        <Flex justify="space-between" align="center" mb={4}>
          <Heading id="auth-dialog-title" size="lg" letterSpacing="-0.02em">
            Google로 시작하기
          </Heading>
          <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close dialog">
            ✕
          </Button>
        </Flex>
        <Text fontSize="sm" color="var(--dbl-muted)" mb={5}>
          Google OAuth 2.0 연동 계정으로 로그인하면 구독 상태, 집 환경 변수, 미팅 타이머가 동기화됩니다.
        </Text>

        <Stack gap={3} mb={5}>
          <Box>
            <Text fontSize="xs" fontWeight="600" mb={1} color="var(--dbl-muted)">
              Google Email
            </Text>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              size="md"
              borderRadius="12px"
            />
          </Box>
          <Box>
            <Text fontSize="xs" fontWeight="600" mb={1} color="var(--dbl-muted)">
              Display Name
            </Text>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              size="md"
              borderRadius="12px"
            />
          </Box>
        </Stack>

        {error && (
          <Text fontSize="xs" color="red.400" mb={3}>
            {error}
          </Text>
        )}

        <HStack gap={3}>
          <Button
            flex={1}
            bg="#0071e3"
            color="white"
            _hover={{ bg: '#0077ed' }}
            borderRadius="9999px"
            loading={loading}
            onClick={handleGoogleLogin}
          >
            Continue with Google
          </Button>
        </HStack>
      </Box>
    </dialog>
  );
}
