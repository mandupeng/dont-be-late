import { Box, Button, Flex, HStack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { getAnalyticsConsent, setAnalyticsConsent } from '../lib/analytics';

export function CookieConsentBanner() {
  const [consent, setConsent] = useState<'granted' | 'denied' | null>(() => getAnalyticsConsent());

  if (consent !== null) return null;

  const choose = (val: 'granted' | 'denied') => {
    setAnalyticsConsent(val);
    setConsent(val);
  };

  return (
    <Box
      className="no-print"
      position="fixed"
      bottom={4}
      left={4}
      right={4}
      maxW="680px"
      mx="auto"
      zIndex={60}
      p={4}
      borderRadius="12px"
      bg="var(--dbl-surface)"
      border="1px solid var(--dbl-border)"
      boxShadow="0 12px 32px rgba(0, 0, 0, 0.28)"
    >
      <Flex direction={{ base: 'column', sm: 'row' }} justify="space-between" align={{ sm: 'center' }} gap={3}>
        <Text fontSize="13px" color="var(--dbl-secondary)" lineHeight="1.5">
          서비스 개선을 위해 세션 녹화 없는 익명 통계(GA4)만 사용합니다.{' '}
          <RouterLink to="/privacy" style={{ color: 'var(--dbl-accent)', textDecoration: 'underline' }}>
            개인정보 처리방침
          </RouterLink>
        </Text>
        <HStack gap={2} flexShrink={0}>
          <Button
            size="xs"
            variant="outline"
            borderRadius="8px"
            borderColor="var(--dbl-border)"
            onClick={() => choose('denied')}
          >
            거부
          </Button>
          <Button
            size="xs"
            bg="var(--dbl-accent)"
            color="var(--dbl-accent-fg)"
            borderRadius="8px"
            onClick={() => choose('granted')}
          >
            동의
          </Button>
        </HStack>
      </Flex>
    </Box>
  );
}
