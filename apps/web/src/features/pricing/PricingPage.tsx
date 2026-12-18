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
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { AuthDialog } from '../../components/AuthDialog';
import { trackEvent } from '../../lib/analytics';
import { apiRequest, formatPrice, getCurrencyForLanguage, type Currency } from '../../lib/api';
import { useAppStore } from '../../stores/useAppStore';

const PERSONAL_PLANS: Array<{
  id: string;
  months: number;
  prices: Record<Currency, number>;
  popular: boolean;
}> = [
  {
    id: 'personal_1m',
    months: 1,
    prices: { KRW: 12900, USD: 999, JPY: 1500, EUR: 899, CNY: 6800, TWD: 30000, BRL: 4990 },
    popular: false
  },
  {
    id: 'personal_3m',
    months: 3,
    prices: { KRW: 33000, USD: 2499, JPY: 3800, EUR: 2299, CNY: 17800, TWD: 78000, BRL: 12900 },
    popular: true
  },
  {
    id: 'personal_12m',
    months: 12,
    prices: { KRW: 99000, USD: 7999, JPY: 11800, EUR: 7499, CNY: 56800, TWD: 249000, BRL: 39900 },
    popular: false
  }
];

export function PricingPage() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const { token } = useAppStore();
  const currency = getCurrencyForLanguage(i18n.language);

  const [authOpen, setAuthOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [giftPlanId, setGiftPlanId] = useState('personal_1m');
  const [senderName, setSenderName] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [redeemInput, setRedeemInput] = useState('');

  useEffect(() => {
    const checkoutStatus = searchParams.get('checkout');
    const giftStatus = searchParams.get('gift');
    const sessionId = searchParams.get('session_id');
    if (checkoutStatus === 'success' && sessionId) {
      setStatusMsg(t('pricing.paidMsg', { planId: sessionId.slice(0, 12), price: currency }));
    } else if (giftStatus === 'success' && sessionId) {
      setStatusMsg(t('pricing.paidMsg', { planId: 'friend_coupon', price: currency }));
    }
  }, [searchParams, currency, t]);

  const handleSubscribe = async (planId: string) => {
    setStatusMsg('');
    setErrorMsg('');
    if (!token) {
      setAuthOpen(true);
      return;
    }

    setSubmittingId(planId);
    try {
      const res = await apiRequest<{ sessionId: string; url: string | null }>(
        '/checkout/session',
        {
          method: 'POST',
          body: JSON.stringify({ planId, currency, returnPath: '/#/pricing' })
        },
        token
      );
      trackEvent('begin_checkout', { currency, items: [{ item_id: planId, item_category: 'personal' }] });
      if (res.url) {
        window.location.href = res.url;
      } else {
        throw new Error('Stripe Checkout URL was not returned');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleGiftCheckout = async () => {
    setStatusMsg('');
    setErrorMsg('');
    const resolvedSender = senderName.trim() || t('pricing.giftDefaultSender');
    const resolvedMsg = giftMessage.trim() || t('pricing.giftDefaultMsg');
    setSubmittingId('gift');
    try {
      const res = await apiRequest<{ sessionId: string; url: string | null }>('/gifts/checkout', {
        method: 'POST',
        body: JSON.stringify({
          planId: giftPlanId,
          currency,
          senderName: resolvedSender,
          message: resolvedMsg
        })
      });
      trackEvent('share', { method: 'friend_coupon', content_type: giftPlanId });
      if (res.url) {
        window.location.href = res.url;
      } else {
        throw new Error('Stripe Checkout URL was not returned');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gift checkout failed');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleRedeem = async () => {
    if (!redeemInput.trim()) return;
    setStatusMsg('');
    setErrorMsg('');
    if (!token) {
      setAuthOpen(true);
      return;
    }
    try {
      const res = await apiRequest<{ durationMonths: number }>(
        '/gifts/redeem',
        {
          method: 'POST',
          body: JSON.stringify({ code: redeemInput.trim() })
        },
        token
      );
      setStatusMsg(t('pricing.redeemMsg', { months: res.durationMonths }));
      trackEvent('redeem_gift', { duration_months: res.durationMonths });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid gift code');
    }
  };

  const activeBanner = errorMsg || statusMsg;

  return (
    <>
      <Container maxW="1120px" py={{ base: 10, md: 16 }} px={{ base: 4, md: 8 }}>
        <Box mb={6}>
          <Heading fontSize={{ base: '28px', md: '40px' }} fontWeight="700" letterSpacing="-0.02em" mb={2}>
            {t('pricing.title')}
          </Heading>
          <Text fontSize="16px" color="var(--dbl-muted)">
            {t('pricing.subtitle')}
          </Text>
        </Box>

        <Box
          mb={6}
          p={3.5}
          minH="48px"
          display="flex"
          alignItems="center"
          borderRadius="12px"
          bg="var(--dbl-surface)"
          border="1px solid"
          borderColor={errorMsg ? '#e5484d' : statusMsg ? 'var(--dbl-accent)' : 'transparent'}
          color={errorMsg ? '#e5484d' : 'var(--dbl-text)'}
          visibility={activeBanner ? 'visible' : 'hidden'}
          fontSize="14px"
          fontWeight="500"
        >
          {activeBanner || '\u00A0'}
        </Box>

        <SimpleGrid columns={{ base: 1, md: 3 }} gap={6} mb={12}>
          {PERSONAL_PLANS.map((plan) => {
            const title =
              plan.months === 1
                ? t('pricing.months1')
                : plan.months === 3
                  ? t('pricing.months3')
                  : t('pricing.months12');
            const formatted = formatPrice(plan.prices[currency], currency, i18n.language);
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
                    {formatted}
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
                    loading={submittingId === plan.id}
                    onClick={() => handleSubscribe(plan.id)}
                  >
                    {t('pricing.subscribe')}
                  </Button>
                  <Text fontSize="11px" color="var(--dbl-muted)" mt={2.5} lineHeight="1.5">
                    {t('pricing.autoRenewNote', {
                      months: plan.months,
                      price: formatted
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
                loading={submittingId === 'gift'}
                onClick={handleGiftCheckout}
              >
                {t('pricing.giftBtn')}
              </Button>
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
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
