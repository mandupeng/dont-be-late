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
import { Building2, Download, FileCheck2, Focus, Timer } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { trackEvent } from '../../lib/analytics';
import { apiRequest, formatPrice } from '../../lib/api';
import { useAppStore } from '../../stores/useAppStore';

export function EnterprisePage() {
  const { t, i18n } = useTranslation();
  const { currency, token, user, setAuth, lastReceiptId, setLastReceiptId } = useAppStore();
  const [companyName, setCompanyName] = useState('Google Korea LLC');
  const [receiptData, setReceiptData] = useState<{
    id: string;
    company_name: string;
    employeeName: string;
    employeeEmail: string;
    amount: number;
    currency: string;
    created_at: string;
  } | null>(null);

  const handleActivateEnterprise = async () => {
    try {
      let activeToken = token;
      if (!activeToken) {
        const auth = await apiRequest<{ token: string; user: any }>('/auth/google', {
          method: 'POST',
          body: JSON.stringify({ email: 'employee@company.com', name: t('auth.defaultName') })
        });
        setAuth(auth.token, auth.user);
        activeToken = auth.token;
      }
      const checkout = await apiRequest<{ paymentId: string; amount: number }>(
        '/checkout/session',
        {
          method: 'POST',
          body: JSON.stringify({ planId: 'enterprise_seat', currency, companyName })
        },
        activeToken
      );
      setLastReceiptId(checkout.paymentId);
      const receiptRes = await apiRequest<{ receipt: any }>(`/enterprise/receipt/${checkout.paymentId}`);
      setReceiptData(receiptRes.receipt);
      trackEvent('purchase', {
        currency,
        value: checkout.amount,
        items: [{ item_id: 'enterprise_seat', item_category: 'enterprise' }]
      });
    } catch {
      const demoId = `pay_ent_${Date.now().toString().slice(-6)}`;
      setLastReceiptId(demoId);
      setReceiptData({
        id: demoId,
        company_name: companyName,
        employeeName: user?.name || t('auth.defaultName'),
        employeeEmail: user?.email || 'employee@company.com',
        amount: currency === 'KRW' ? 19000 : currency === 'JPY' ? 2200 : 1499,
        currency,
        created_at: new Date().toISOString()
      });
      trackEvent('generate_lead', { company_name: companyName });
    }
  };

  return (
    <Container maxW="1040px" py={{ base: 10, md: 16 }} px={{ base: 4, md: 8 }}>
      <Stack gap={4} mb={12} className="no-print">
        <Text fontSize="13px" fontWeight="600" color="var(--dbl-accent)">
          {t('enterprise.eyebrow')}
        </Text>
        <Heading
          fontSize={{ base: '30px', md: '44px' }}
          fontWeight="700"
          letterSpacing="-0.02em"
          lineHeight="1.2"
          whiteSpace="pre-line"
        >
          {t('enterprise.title')}
        </Heading>
        <Text fontSize="16px" color="var(--dbl-secondary)" maxW="680px" lineHeight="1.65">
          {t('enterprise.subtitle')}
        </Text>
      </Stack>

      <SimpleGrid columns={{ base: 1, md: 3 }} gap={6} mb={12} className="no-print">
        {[
          {
            icon: <Timer size={18} strokeWidth={1.5} />,
            title: t('enterprise.feature1Title'),
            desc: t('enterprise.feature1Desc')
          },
          {
            icon: <Focus size={18} strokeWidth={1.5} />,
            title: t('enterprise.feature2Title'),
            desc: t('enterprise.feature2Desc')
          },
          {
            icon: <FileCheck2 size={18} strokeWidth={1.5} />,
            title: t('enterprise.feature3Title'),
            desc: t('enterprise.feature3Desc')
          }
        ].map((item, i) => (
          <Box
            key={i}
            p={6}
            borderRadius="16px"
            bg="var(--dbl-surface)"
            border="1px solid var(--dbl-border)"
          >
            <Box color="var(--dbl-secondary)" mb={3}>
              {item.icon}
            </Box>
            <Heading fontSize="17px" fontWeight="600" mb={2}>
              {item.title}
            </Heading>
            <Text fontSize="14px" color="var(--dbl-secondary)" lineHeight="1.65">
              {item.desc}
            </Text>
          </Box>
        ))}
      </SimpleGrid>

      <Box
        p={{ base: 6, md: 8 }}
        borderRadius="16px"
        bg="var(--dbl-surface)"
        border="1px solid var(--dbl-border)"
        className="no-print"
        mb={10}
      >
        <Flex direction={{ base: 'column', md: 'row' }} gap={4} align={{ md: 'flex-end' }}>
          <Box flex={1}>
            <HStack gap={1.5} mb={2} color="var(--dbl-secondary)">
              <Building2 size={15} strokeWidth={1.5} />
              <Text fontSize="13px" fontWeight="500">
                {t('enterprise.companyInput')}
              </Text>
            </HStack>
            <Input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              borderRadius="10px"
              borderColor="var(--dbl-border)"
              h="42px"
            />
          </Box>
          <Button
            h="42px"
            px={6}
            w={{ base: 'full', md: 'auto' }}
            borderRadius="10px"
            bg="var(--dbl-accent)"
            color="var(--dbl-accent-fg)"
            fontWeight="500"
            onClick={handleActivateEnterprise}
          >
            {t('enterprise.buySeat')}
          </Button>
          {receiptData && (
            <Button
              h="42px"
              px={5}
              w={{ base: 'full', md: 'auto' }}
              borderRadius="10px"
              variant="outline"
              borderColor="var(--dbl-border)"
              onClick={() => {
                trackEvent('file_download', { file_name: 'enterprise_proof.pdf' });
                window.print();
              }}
            >
              <Download size={15} strokeWidth={1.5} style={{ marginRight: '8px' }} />
              {t('enterprise.downloadProof')}
            </Button>
          )}
        </Flex>
        <Text fontSize="12px" color="var(--dbl-muted)" mt={3}>
          {t('enterprise.autoRenewNote')}
        </Text>
      </Box>

      {(receiptData || lastReceiptId) && (
        <Box p={8} borderRadius="16px" bg="white" color="#141417" border="1px solid #d4d4dc">
          <Flex justify="space-between" align="flex-start" borderBottom="1px solid #e4e4ea" pb={4} mb={6}>
            <Box>
              <Heading fontSize="20px" fontWeight="700">
                {t('enterprise.receiptTitle')}
              </Heading>
              <Text fontSize="13px" color="#6e6e78" mt={1}>
                {t('enterprise.receiptSubtitle')}
              </Text>
            </Box>
            <Text fontSize="12px" fontWeight="600" px={2.5} py={1} borderRadius="6px" bg="#f1f1f4">
              {t('enterprise.receiptPaid')}
            </Text>
          </Flex>

          <SimpleGrid columns={{ base: 1, sm: 2 }} gap={4} fontSize="14px" mb={6}>
            <Box>
              <Text color="#6e6e78" fontSize="12px">
                {t('enterprise.receiptId')}
              </Text>
              <Text fontWeight="600" className="tabular-nums">
                {receiptData?.id || lastReceiptId}
              </Text>
            </Box>
            <Box>
              <Text color="#6e6e78" fontSize="12px">
                {t('enterprise.receiptDate')}
              </Text>
              <Text fontWeight="600" className="tabular-nums">
                {new Intl.DateTimeFormat(i18n.language).format(new Date(receiptData?.created_at || Date.now()))}
              </Text>
            </Box>
            <Box>
              <Text color="#6e6e78" fontSize="12px">
                {t('enterprise.receiptCompany')}
              </Text>
              <Text fontWeight="600">{receiptData?.company_name || companyName}</Text>
            </Box>
            <Box>
              <Text color="#6e6e78" fontSize="12px">
                {t('enterprise.receiptEmployee')}
              </Text>
              <Text fontWeight="600">
                {receiptData?.employeeName} ({receiptData?.employeeEmail})
              </Text>
            </Box>
            <Box>
              <Text color="#6e6e78" fontSize="12px">
                {t('enterprise.receiptAmount')}
              </Text>
              <Text fontWeight="700" fontSize="18px" className="tabular-nums">
                {formatPrice(receiptData?.amount || 19000, (receiptData?.currency as any) || currency)}
              </Text>
            </Box>
            <Box>
              <Text color="#6e6e78" fontSize="12px">
                {t('enterprise.receiptPurposeLabel')}
              </Text>
              <Text fontWeight="500">{t('enterprise.receiptPurposeVal')}</Text>
            </Box>
          </SimpleGrid>

          <Text fontSize="12px" color="#6e6e78" borderTop="1px solid #e4e4ea" pt={4}>
            {t('enterprise.receiptFooter')}
          </Text>
        </Box>
      )}
    </Container>
  );
}
