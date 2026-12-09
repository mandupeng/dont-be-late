import { Box, Container, Heading, Stack, Text } from '@chakra-ui/react';

export function TermsPage() {
  return (
    <Container maxW="760px" py={{ base: 10, md: 16 }} px={{ base: 4, md: 8 }}>
      <Heading fontSize={{ base: '26px', md: '34px' }} fontWeight="700" mb={2}>
        서비스 이용약관 및 정기결제 안내
      </Heading>
      <Text fontSize="13px" color="var(--dbl-muted)" mb={8}>
        시행일: 2026년 12월 9일 · Don&apos;t Be Late Inc.
      </Text>

      <Stack gap={6} fontSize="14px" color="var(--dbl-secondary)" lineHeight="1.75">
        <Box>
          <Heading fontSize="16px" fontWeight="600" color="var(--dbl-text)" mb={2}>
            1. 서비스 내용
          </Heading>
          <Text>
            Don&apos;t Be Late는 시간 관리(게임 모드, 고스트 택시 모드, 엔터프라이즈 회의 타이머) 기능을 제공합니다.
          </Text>
        </Box>

        <Box>
          <Heading fontSize="16px" fontWeight="600" color="var(--dbl-text)" mb={2}>
            2. 정기결제 및 자동갱신(Auto-Renewal) 조건
          </Heading>
          <Text>
            유료 구독(1개월·3개월·1년 및 Enterprise 시트)은 선택한 주기마다 등록된 결제 수단으로 자동 갱신됩니다. 다음 결제일 전까지 계정 설정 또는 고객센터를 통해 언제든 해지할 수 있으며, 해지 후에는 다음 주기부터 청구되지 않습니다.
          </Text>
        </Box>

        <Box>
          <Heading fontSize="16px" fontWeight="600" color="var(--dbl-text)" mb={2}>
            3. 친구 쿠폰 (선물 이용권)
          </Heading>
          <Text>
            발급된 기프트 코드는 수신자가 리딤(등록)한 시점부터 해당 기간 동안 유효합니다.
          </Text>
        </Box>
      </Stack>
    </Container>
  );
}
