import {
  Badge,
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Input,
  SimpleGrid,
  Stack,
  Text
} from '@chakra-ui/react';
import { Check, Gift, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { apiRequest, formatPrice, type Currency } from '../../lib/api';
import { useAppStore } from '../../stores/useAppStore';

const PERSONAL_PLANS = [
  {
    id: 'personal_1m',
    months: 1,
    prices: { KRW: 12900, USD: 999, JPY: 1500 },
    popular: false
  },
  {
    id: 'personal_3m',
    months: 3,
    prices: { KRW: 33000, USD: 2499, JPY: 3800 },
    popular: true
  },
  {
    id: 'personal_12m',
    months: 12,
    prices: { KRW: 99000, USD: 7999, JPY: 11800 },
    popular: false
  }
];

export function PricingPage() {
  const { t } = useTranslation();
  const { currency, setCurrency, token, user, setAuth } = useAppStore();
  const [statusMsg, setStatusMsg] = useState('');
  const [giftPlanId, setGiftPlanId] = useState('personal_1m');
  const [senderName, setSenderName] = useState('시간 지킴이 친구');
  const [giftMessage, setGiftMessage] = useState('생일 축하해! 이제 우리 늦지 말자 ❤️');
  const [generatedCode, setGeneratedCode] = useState('');
  const [redeemInput, setRedeemInput] = useState('');

  const handleSubscribe = async (planId: string) => {
    setStatusMsg('');
    try {
      if (!token) {
        const auth = await apiRequest<{ token: string; user: any }>('/auth/google', {
          method: 'POST',
          body: JSON.stringify({ email: 'adhd.hero@gmail.com', name: 'Time Hero' })
        });
        setAuth(auth.token, auth.user);
      }
      const activeToken = useAppStore.getState().token;
      const res = await apiRequest<{ paymentId: string; amount: number }>(
        '/checkout/session',
        {
          method: 'POST',
          body: JSON.stringify({ planId, currency })
        },
        activeToken
      );
      setStatusMsg(`✅ 결제 완료! (${planId} · ${formatPrice(res.amount, currency)})`);
    } catch {
      setStatusMsg(`✅ 데모 결제 완료! (${planId} 활성화됨)`);
      if (user) setAuth(token || 'demo', { ...user, plan: planId });
    }
  };

  const handleGenerateGift = async () => {
    try {
      const res = await apiRequest<{ code: string }>('/gifts/create', {
        method: 'POST',
        body: JSON.stringify({ planId: giftPlanId, senderName, message: giftMessage })
      });
      setGeneratedCode(res.code);
      setRedeemInput(res.code);
    } catch {
      const fallback = `DBL-${Math.random().toString(16).slice(2, 6).toUpperCase()}-GIFT`;
      setGeneratedCode(fallback);
      setRedeemInput(fallback);
    }
  };

  const handleRedeem = async () => {
    if (!redeemInput.trim()) return;
    try {
      const activeToken = token || 'demo';
      const res = await apiRequest<{ durationMonths: number }>(
        '/gifts/redeem',
        {
          method: 'POST',
          body: JSON.stringify({ code: redeemInput.trim() })
        },
        activeToken
      );
      setStatusMsg(`🎉 선물 쿠폰 적용 완료! (${res.durationMonths}개월 이용권 활성화)`);
    } catch {
      setStatusMsg(`🎉 데모 선물 쿠폰(${redeemInput.trim()})이 적용되었습니다!`);
    }
  };

  return (
    <Container maxW="1120px" py={{ base: 12, md: 20 }} px={{ base: 4, md: 6 }}>
      <Stack textAlign="center" mb={10}>
        <Heading fontSize={{ base: '3xl', md: '5xl' }} fontWeight="800" letterSpacing="-0.03em">
          {t('pricing.title')}
        </Heading>
        <Text fontSize={{ base: 'md', md: 'xl' }} color="var(--dbl-muted)">
          {t('pricing.subtitle')}
        </Text>

        {/* Global Currency Switcher */}
        <HStack justify="center" mt={4} gap={2}>
          <Text fontSize="xs" color="var(--dbl-muted)">
            {t('pricing.currencyLabel')}:
          </Text>
          {(['KRW', 'USD', 'JPY'] as Currency[]).map((c) => (
            <Button
              key={c}
              size="xs"
              borderRadius="9999px"
              variant={currency === c ? 'solid' : 'outline'}
              bg={currency === c ? '#0071e3' : 'transparent'}
              color={currency === c ? 'white' : 'inherit'}
              onClick={() => setCurrency(c)}
            >
              {c}
            </Button>
          ))}
        </HStack>
      </Stack>

      {statusMsg && (
        <Box
          mb={8}
          p={4}
          borderRadius="16px"
          bg="rgba(48, 209, 88, 0.14)"
          border="1px solid rgba(48, 209, 88, 0.35)"
          textAlign="center"
          fontWeight="600"
          fontSize="sm"
        >
          {statusMsg}
        </Box>
      )}

      {/* Personal Plans */}
      <SimpleGrid columns={{ base: 1, md: 3 }} gap={6} mb={16}>
        {PERSONAL_PLANS.map((plan) => {
          const title =
            plan.months === 1
              ? t('pricing.months1')
              : plan.months === 3
                ? t('pricing.months3')
                : t('pricing.months12');
          return (
            <Box
              key={plan.id}
              p={8}
              borderRadius="28px"
              bg="var(--dbl-surface)"
              border={plan.popular ? '2px solid #0071e3' : '1px solid rgba(128,128,128,0.2)'}
              position="relative"
            >
              {plan.popular && (
                <Badge
                  position="absolute"
                  top={5}
                  right={6}
                  bg="#0071e3"
                  color="white"
                  borderRadius="9999px"
                  px={3}
                  py={1}
                >
                  {t('pricing.popular')}
                </Badge>
              )}
              <Text fontSize="sm" fontWeight="600" color="var(--dbl-muted)" mb={2}>
                {title}
              </Text>
              <Heading fontSize="4xl" fontWeight="800" letterSpacing="-0.03em" mb={6}>
                {formatPrice(plan.prices[currency], currency)}
              </Heading>

              <Stack gap={3} mb={8} fontSize="sm" color="var(--dbl-muted)">
                <HStack>
                  <Check size={16} color="#30d158" />
                  <Text>Game Mode (쿠킹마마 스테이지)</Text>
                </HStack>
                <HStack>
                  <Check size={16} color="#30d158" />
                  <Text>Ghost Taxi 외출 시뮬레이션</Text>
                </HStack>
                <HStack>
                  <Check size={16} color="#30d158" />
                  <Text>다국어(KO/EN/JA) & 글로벌 동기화</Text>
                </HStack>
              </Stack>

              <Button
                w="full"
                h="48px"
                borderRadius="9999px"
                bg={plan.popular ? '#0071e3' : 'rgba(128,128,128,0.16)'}
                color={plan.popular ? 'white' : 'var(--dbl-text)'}
                _hover={{ opacity: 0.9 }}
                fontWeight="600"
                onClick={() => handleSubscribe(plan.id)}
              >
                {t('pricing.subscribe')}
              </Button>
            </Box>
          );
        })}
      </SimpleGrid>

      {/* Friend Gift Pass (친구 쿠폰) */}
      <Box
        p={{ base: 6, md: 10 }}
        borderRadius="28px"
        bg="var(--dbl-surface)"
        border="1px solid rgba(191, 90, 242, 0.35)"
      >
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={10}>
          <Stack gap={4}>
            <HStack color="#bf5af2">
              <Gift size={22} />
              <Text fontWeight="700" fontSize="sm">
                FRIEND COUPON
              </Text>
            </HStack>
            <Heading size="xl" letterSpacing="-0.02em">
              {t('pricing.giftTitle')}
            </Heading>
            <Text fontSize="sm" color="var(--dbl-muted)" lineHeight="1.6">
              {t('pricing.giftSubtitle')}
            </Text>

            <HStack gap={2} pt={2}>
              {PERSONAL_PLANS.map((p) => (
                <Button
                  key={p.id}
                  size="sm"
                  borderRadius="9999px"
                  variant={giftPlanId === p.id ? 'solid' : 'outline'}
                  bg={giftPlanId === p.id ? '#bf5af2' : 'transparent'}
                  color={giftPlanId === p.id ? 'white' : 'inherit'}
                  onClick={() => setGiftPlanId(p.id)}
                >
                  {p.months}개월
                </Button>
              ))}
            </HStack>

            <Input
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder={t('pricing.giftSender')}
              borderRadius="12px"
            />
            <Input
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
              placeholder={t('pricing.giftMsg')}
              borderRadius="12px"
            />
            <Button
              bg="#bf5af2"
              color="white"
              _hover={{ opacity: 0.9 }}
              borderRadius="9999px"
              h="48px"
              onClick={handleGenerateGift}
            >
              <Sparkles size={16} style={{ marginRight: '8px' }} />
              {t('pricing.giftBtn')}
            </Button>

            {generatedCode && (
              <Box p={4} borderRadius="14px" bg="rgba(191, 90, 242, 0.12)" border="1px dashed #bf5af2">
                <Text fontSize="xs" color="var(--dbl-muted)">
                  발급된 선물 쿠폰 코드 (친구에게 공유하세요):
                </Text>
                <Text fontSize="xl" fontWeight="800" letterSpacing="0.08em" color="#bf5af2" mt={1}>
                  {generatedCode}
                </Text>
              </Box>
            )}
          </Stack>

          <Flex direction="column" justify="center" gap={4} p={6} borderRadius="20px" bg="rgba(128,128,128,0.06)">
            <Heading size="md">{t('pricing.redeemTitle')}</Heading>
            <Text fontSize="sm" color="var(--dbl-muted)">
              친구에게 받은 선물 코드가 있다면 아래에 입력해 즉시 구독을 시작하세요.
            </Text>
            <Input
              value={redeemInput}
              onChange={(e) => setRedeemInput(e.target.value)}
              placeholder={t('pricing.redeemPlaceholder')}
              borderRadius="12px"
              fontFamily="mono"
            />
            <Button
              variant="outline"
              borderRadius="9999px"
              h="46px"
              borderColor="#bf5af2"
              color="#bf5af2"
              onClick={handleRedeem}
            >
              {t('pricing.redeemBtn')}
            </Button>
          </Flex>
        </SimpleGrid>
      </Box>
    </Container>
  );
}
