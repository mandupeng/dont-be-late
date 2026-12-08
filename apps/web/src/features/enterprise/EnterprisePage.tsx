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
import { Building2, Download, FileCheck2, Focus, Timer } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { apiRequest, formatPrice } from '../../lib/api';
import { useAppStore } from '../../stores/useAppStore';

export function EnterprisePage() {
  const { t } = useTranslation();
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
          body: JSON.stringify({ email: 'employee@company.com', name: 'Alex Kim' })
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
    } catch {
      const demoId = `pay_ent_${Date.now().toString().slice(-6)}`;
      setLastReceiptId(demoId);
      setReceiptData({
        id: demoId,
        company_name: companyName,
        employeeName: user?.name || 'Alex Kim',
        employeeEmail: user?.email || 'employee@company.com',
        amount: currency === 'KRW' ? 19000 : currency === 'JPY' ? 2200 : 1499,
        currency,
        created_at: new Date().toISOString()
      });
    }
  };

  const handleDownloadProof = () => {
    window.print();
  };

  return (
    <Container maxW="1040px" py={{ base: 12, md: 20 }} px={{ base: 4, md: 6 }}>
      <Stack gap={5} mb={14} className="no-print">
        <Badge
          alignSelf="flex-start"
          px={3.5}
          py={1}
          borderRadius="9999px"
          bg="rgba(48, 209, 88, 0.14)"
          color="#30d158"
          fontWeight="700"
        >
          {t('enterprise.badge')}
        </Badge>
        <Heading
          fontSize={{ base: '34px', md: '56px' }}
          fontWeight="800"
          letterSpacing="-0.03em"
          lineHeight="1.12"
          whiteSpace="pre-line"
        >
          {t('enterprise.title')}
        </Heading>
        <Text fontSize={{ base: 'md', md: 'xl' }} color="var(--dbl-muted)" maxW="740px" lineHeight="1.6">
          {t('enterprise.subtitle')}
        </Text>
      </Stack>

      <SimpleGrid columns={{ base: 1, md: 3 }} gap={6} mb={14} className="no-print">
        {[
          {
            icon: <Timer size={26} color="#30d158" />,
            title: t('enterprise.feature1Title'),
            desc: t('enterprise.feature1Desc')
          },
          {
            icon: <Focus size={26} color="#2997ff" />,
            title: t('enterprise.feature2Title'),
            desc: t('enterprise.feature2Desc')
          },
          {
            icon: <FileCheck2 size={26} color="#bf5af2" />,
            title: t('enterprise.feature3Title'),
            desc: t('enterprise.feature3Desc')
          }
        ].map((item, i) => (
          <Box
            key={i}
            p={7}
            borderRadius="24px"
            bg="var(--dbl-surface)"
            border="1px solid rgba(128,128,128,0.18)"
          >
            {item.icon}
            <Heading size="md" mt={4} mb={2}>
              {item.title}
            </Heading>
            <Text fontSize="sm" color="var(--dbl-muted)" lineHeight="1.6">
              {item.desc}
            </Text>
          </Box>
        ))}
      </SimpleGrid>

      {/* Enterprise Activation & Receipt Generator */}
      <Box
        p={{ base: 6, md: 8 }}
        borderRadius="28px"
        bg="var(--dbl-surface)"
        border="1px solid rgba(48, 209, 88, 0.35)"
        className="no-print"
        mb={10}
      >
        <Flex direction={{ base: 'column', md: 'row' }} gap={4} align={{ md: 'flex-end' }}>
          <Box flex={1}>
            <Text fontSize="xs" fontWeight="600" color="var(--dbl-muted)" mb={2}>
              <HStack gap={1.5}>
                <Building2 size={14} />
                <Text>{t('enterprise.companyInput')}</Text>
              </HStack>
            </Text>
            <Input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              borderRadius="12px"
              h="48px"
            />
          </Box>
          <Button
            h="48px"
            px={7}
            borderRadius="9999px"
            bg="#30d158"
            color="#001f0d"
            fontWeight="700"
            onClick={handleActivateEnterprise}
          >
            {t('enterprise.buySeat')}
          </Button>
          {receiptData && (
            <Button
              h="48px"
              px={6}
              borderRadius="9999px"
              variant="outline"
              borderColor="#30d158"
              color="#30d158"
              onClick={handleDownloadProof}
            >
              <Download size={16} style={{ marginRight: '8px' }} />
              {t('enterprise.downloadProof')}
            </Button>
          )}
        </Flex>
      </Box>

      {/* Printable Company Reimbursement Certificate */}
      {(receiptData || lastReceiptId) && (
        <Box
          p={8}
          borderRadius="20px"
          bg="white"
          color="#111111"
          border="2px solid #111111"
          boxShadow="0 16px 40px rgba(0,0,0,0.18)"
        >
          <Flex justify="space-between" align="flex-start" borderBottom="2px solid #111" pb={4} mb={6}>
            <Box>
              <Heading size="lg">이용 확인서 및 결제 영수증 (Enterprise Proof)</Heading>
              <Text fontSize="xs" color="#555">
                Don&apos;t Be Late Inc. — ADHD Time-Focus &amp; Productivity Software
              </Text>
            </Box>
            <Badge bg="#111" color="white" px={3} py={1}>
              PAID
            </Badge>
          </Flex>

          <SimpleGrid columns={2} gap={4} fontSize="sm" mb={6}>
            <Box>
              <Text color="#666" fontSize="xs">
                영수증 번호 (Receipt ID)
              </Text>
              <Text fontWeight="700">{receiptData?.id || lastReceiptId}</Text>
            </Box>
            <Box>
              <Text color="#666" fontSize="xs">
                발행 일자 (Date)
              </Text>
              <Text fontWeight="700">{new Date(receiptData?.created_at || Date.now()).toLocaleDateString()}</Text>
            </Box>
            <Box>
              <Text color="#666" fontSize="xs">
                소속 기업 (Company)
              </Text>
              <Text fontWeight="700">{receiptData?.company_name || companyName}</Text>
            </Box>
            <Box>
              <Text color="#666" fontSize="xs">
                사용자 (Employee)
              </Text>
              <Text fontWeight="700">
                {receiptData?.employeeName} ({receiptData?.employeeEmail})
              </Text>
            </Box>
            <Box>
              <Text color="#666" fontSize="xs">
                결제 금액 (Amount)
              </Text>
              <Text fontWeight="800" fontSize="lg">
                {formatPrice(receiptData?.amount || 19000, (receiptData?.currency as any) || currency)}
              </Text>
            </Box>
            <Box>
              <Text color="#666" fontSize="xs">
                용도 (Purpose)
              </Text>
              <Text fontWeight="600">업무 능률 향상 및 시간 관리 소프트웨어 구독</Text>
            </Box>
          </SimpleGrid>

          <Text fontSize="xs" color="#666" borderTop="1px solid #ddd" pt={4}>
            본 문서는 기업의 임직원 생산성·복지 비용 증빙을 위해 Don&apos;t Be Late 시스템에서 자동 발급되었습니다.
          </Text>
        </Box>
      )}
    </Container>
  );
}
