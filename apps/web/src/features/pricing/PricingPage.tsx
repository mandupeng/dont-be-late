import {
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
import { Check, Gift } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { trackEvent } from '../../lib/analytics';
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
  const [senderName, setSenderName] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [redeemInput, setRedeemInput] = useState('');

  const handleSubscribe = async (planId: string) => {
    setStatusMsg('');
    try {
      if (!token) {
        const auth = await apiRequest<{ token: string; user: any }>('/auth/google', {
          method: 'POST',
          body: JSON.stringify({ email: 'adhd.hero@gmail.com', name: t('auth.defaultName') })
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
      setStatusMsg(t('pricing.paidMsg', { planId, price: formatPrice(res.amount, currency) }));
      trackEvent('purchase', { currency, value: res.amount, items: [{ item_id: planId, item_category: 'personal' }] });
    } catch {
      setStatusMsg(t('pricing.demoPaidMsg', { planId }));
      trackEvent('purchase', { currency, value: 0, items: [{ item_id: planId, item_category: 'personal' }] });
      if (user) setAuth(token || 'demo', { ...user, plan: planId });
    }
  };

  const handleGenerateGift = async () => {
    const resolvedSender = senderName.trim() || t('pricing.giftDefaultSender');
    const resolvedMsg = giftMessage.trim() || t('pricing.giftDefaultMsg');
    try {
      const res = await apiRequest<{ code: string }>('/gifts/create', {
        method: 'POST',
        body: JSON.stringify({ planId: giftPlanId, senderName: resolvedSender, message: resolvedMsg })
      });
      setGeneratedCode(res.code);
      setRedeemInput(res.code);
      trackEvent('share', { method: 'friend_coupon', content_type: giftPlanId });
    } catch {
      const fallback = `DBL-${Math.random().toString(16).slice(2, 6).toUpperCase()}-GIFT`;
      setGeneratedCode(fallback);
      setRedeemInput(fallback);
      trackEvent('share', { method: 'friend_coupon', content_type: giftPlanId });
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
      setStatusMsg(t('pricing.redeemMsg', { months: res.durationMonths }));
      trackEvent('redeem_gift', { duration_months: res.durationMonths });
    } catch {
      setStatusMsg(t('pricing.redeemDemoMsg', { code: redeemInput.trim() }));
      trackEvent('redeem_gift', { code: redeemInput.trim() });
    }
  };

  return (
    <Container maxW="1120px" py={{ base: 10, md: 16 }} px={{ base: 4, md: 8 }}>
      <Flex justify="space-between" align={{ md: 'flex-end' }} direction={{ base: 'column', md: 'row' }} gap={4} mb={10}>
        <Box>
          <Heading fontSize={{ base: '28px', md: '40px' }} fontWeight="700" letterSpacing="-0.02em" mb={2}>
            {t('pricing.title')}
          </Heading>
          <Text fontSize="16px" color="var(--dbl-muted)">
            {t('pricing.subtitle')}
          </Text>
        </Box>

        <HStack gap={2}>
          <Text fontSize="13px" color="var(--dbl-muted)">
            {t('pricing.currencyLabel')}
          </Text>
          {(['KRW', 'USD', 'JPY'] as Currency[]).map((c) => (
            <Button
              key={c}
              size="xs"
              borderRadius="8px"
              variant={currency === c ? 'solid' : 'outline'}
              bg={currency === c ? 'var(--dbl-accent)' : 'transparent'}
              color={currency === c ? 'var(--dbl-accent-fg)' : 'var(--dbl-secondary)'}
              borderColor="var(--dbl-border)"
              onClick={() => setCurrency(c)}
            >
              {c}
            </Button>
          ))}
        </HStack>
      </Flex>

      <Box
        mb={6}
        p={3.5}
        minH="48px"
        display="flex"
        alignItems="center"
        borderRadius="12px"
        bg="var(--dbl-surface)"
        border="1px solid"
        borderColor={statusMsg ? 'var(--dbl-accent)' : 'transparent'}
        visibility={statusMsg ? 'visible' : 'hidden'}
        fontSize="14px"
        fontWeight="500"
      >
        {statusMsg || '\u00A0'}
      </Box>

      <SimpleGrid columns={{ base: 1, md: 3 }} gap={6} mb={12}>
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
              p={6}
              borderRadius="16px"
              bg="var(--dbl-surface)"
              border={plan.popular ? '1px solid var(--dbl-accent)' : '1px solid var(--dbl-border)'}
              display="flex"
              flexDirection="column"
              justifyContent="space-between"
            >
              <Box>
                <Flex justify="space-between" align="center" mb={2}>
                  <Text fontSize="14px" fontWeight="600" color="var(--dbl-secondary)">
                    {title}
                  </Text>
                  {plan.popular && (
                    <Text fontSize="12px" fontWeight="600" color="var(--dbl-accent)">
                      {t('pricing.recommended')}
                    </Text>
                  )}
                </Flex>

                <Heading fontSize="32px" fontWeight="700" letterSpacing="-0.02em" mb={6} className="tabular-nums">
                  {formatPrice(plan.prices[currency], currency)}
                </Heading>

                <Stack gap={2.5} mb={8} fontSize="14px" color="var(--dbl-secondary)">
                  <HStack gap={2.5}>
                    <Check size={16} strokeWidth={1.5} color="var(--dbl-muted)" />
                    <Text>{t('pricing.featureGame')}</Text>
                  </HStack>
                  <HStack gap={2.5}>
                    <Check size={16} strokeWidth={1.5} color="var(--dbl-muted)" />
                    <Text>{t('pricing.featureTaxi')}</Text>
                  </HStack>
                  <HStack gap={2.5}>
                    <Check size={16} strokeWidth={1.5} color="var(--dbl-muted)" />
                    <Text>{t('pricing.featureI18n')}</Text>
                  </HStack>
                </Stack>
              </Box>

              <Box>
                <Button
                  w="full"
                  h="42px"
                  borderRadius="10px"
                  bg={plan.popular ? 'var(--dbl-accent)' : 'var(--dbl-surface-2)'}
                  color={plan.popular ? 'var(--dbl-accent-fg)' : 'var(--dbl-text)'}
                  _hover={{ opacity: 0.92 }}
                  fontWeight="500"
                  onClick={() => handleSubscribe(plan.id)}
                >
                  {t('pricing.subscribe')}
                </Button>
                <Text fontSize="11px" color="var(--dbl-muted)" mt={2.5} lineHeight="1.5">
                  {t('pricing.autoRenewNote', {
                    months: plan.months,
                    price: formatPrice(plan.prices[currency], currency)
                  })}
                </Text>
              </Box>
            </Box>
          );
        })}
      </SimpleGrid>

      <Box p={{ base: 6, md: 8 }} borderRadius="16px" bg="var(--dbl-surface)" border="1px solid var(--dbl-border)">
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={8}>
          <Stack gap={4}>
            <HStack gap={2} color="var(--dbl-secondary)">
              <Gift size={18} strokeWidth={1.5} />
              <Text fontWeight="600" fontSize="14px">
                {t('pricing.giftTag')}
              </Text>
            </HStack>
            <Heading fontSize="22px" fontWeight="600">
              {t('pricing.giftTitle')}
            </Heading>
            <Text fontSize="14px" color="var(--dbl-muted)" lineHeight="1.6">
              {t('pricing.giftSubtitle')}
            </Text>

            <HStack gap={2} wrap="wrap">
              {PERSONAL_PLANS.map((p) => (
                <Button
                  key={p.id}
                  size="sm"
                  borderRadius="8px"
                  variant={giftPlanId === p.id ? 'solid' : 'outline'}
                  bg={giftPlanId === p.id ? 'var(--dbl-accent)' : 'transparent'}
                  color={giftPlanId === p.id ? 'var(--dbl-accent-fg)' : 'var(--dbl-secondary)'}
                  borderColor="var(--dbl-border)"
                  onClick={() => setGiftPlanId(p.id)}
                >
                  {p.months}
                  {t('pricing.giftMonthsSuffix')}
                </Button>
              ))}
            </HStack>

            <Input
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder={t('pricing.giftSender')}
              borderRadius="10px"
              borderColor="var(--dbl-border)"
            />
            <Input
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
              placeholder={t('pricing.giftMsg')}
              borderRadius="10px"
              borderColor="var(--dbl-border)"
            />
            <Button
              bg="var(--dbl-accent)"
              color="var(--dbl-accent-fg)"
              _hover={{ opacity: 0.92 }}
              borderRadius="10px"
              h="42px"
              fontWeight="500"
              onClick={handleGenerateGift}
            >
              {t('pricing.giftBtn')}
            </Button>

            <Box
              p={4}
              minH="74px"
              borderRadius="10px"
              bg="var(--dbl-surface-2)"
              border="1px solid"
              borderColor={generatedCode ? 'var(--dbl-border)' : 'transparent'}
              visibility={generatedCode ? 'visible' : 'hidden'}
            >
              <Text fontSize="12px" color="var(--dbl-muted)">
                {t('pricing.giftCodeLabel')}
              </Text>
              <Text fontSize="18px" fontWeight="600" fontFamily="mono" mt={1} wordBreak="break-all" className="tabular-nums">
                {generatedCode || 'DBL-0000-0000'}
              </Text>
            </Box>
          </Stack>

          <Flex direction="column" justify="center" gap={4} p={6} borderRadius="12px" bg="var(--dbl-surface-2)">
            <Heading fontSize="18px" fontWeight="600">
              {t('pricing.redeemTitle')}
            </Heading>
            <Text fontSize="14px" color="var(--dbl-muted)">
              {t('pricing.redeemDesc')}
            </Text>
            <Input
              value={redeemInput}
              onChange={(e) => setRedeemInput(e.target.value)}
              placeholder={t('pricing.redeemPlaceholder')}
              borderRadius="10px"
              borderColor="var(--dbl-border)"
              fontFamily="mono"
            />
            <Button
              variant="outline"
              borderRadius="10px"
              h="42px"
              borderColor="var(--dbl-border)"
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
