import { Box, Container, Heading, Stack, Text } from '@chakra-ui/react';

export function PrivacyPage() {
  return (
    <Container maxW="760px" py={{ base: 10, md: 16 }} px={{ base: 4, md: 8 }}>
      <Heading fontSize={{ base: '26px', md: '34px' }} fontWeight="700" mb={2}>
        개인정보 처리방침
      </Heading>
      <Text fontSize="13px" color="var(--dbl-muted)" mb={8}>
        시행일: 2026년 12월 9일 · Don&apos;t Be Late Inc. (참고용 초안 — 출시 전 법률 전문가 검토 권장)
      </Text>

      <Stack gap={6} fontSize="14px" color="var(--dbl-secondary)" lineHeight="1.75">
        <Box>
          <Heading fontSize="16px" fontWeight="600" color="var(--dbl-text)" mb={2}>
            1. 수집하는 개인정보 항목
          </Heading>
          <Text>
            • 필수 항목: Google 로그인 시 이메일 주소, 이름, 구독 플랜 상태, 집 환경 변수(엘리베이터 유무, 도보 시간, 버퍼 시간), 등록한 일정 및 회의 정보.
            <br />• 선택 항목: 서비스 통계(GA4 익명 페이지뷰·전환 이벤트, 세션 녹화 미사용), 마케팅 소식 수신 동의 여부.
          </Text>
        </Box>

        <Box>
          <Heading fontSize="16px" fontWeight="600" color="var(--dbl-text)" mb={2}>
            2. 수집 및 이용 목적
          </Heading>
          <Text>
            회원 식별, 출발 시각 계산 및 타이머 기능 제공, 유료 구독 및 친구 쿠폰 발급·리딤 처리, 기업용 결제 영수증 발급에 이용합니다.
          </Text>
        </Box>

        <Box>
          <Heading fontSize="16px" fontWeight="600" color="var(--dbl-text)" mb={2}>
            3. 아동의 개인정보 보호 (만 14세 / 미국 COPPA 13세 미만)
          </Heading>
          <Text>
            본 서비스는 만 14세 미만(미국 기준 만 13세 미만) 아동의 가입을 허용하지 않으며, 가입 시 연령 확인을 필수로 받습니다.
          </Text>
        </Box>

        <Box>
          <Heading fontSize="16px" fontWeight="600" color="var(--dbl-text)" mb={2}>
            4. 보유 기간 및 파기
          </Heading>
          <Text>
            회원 탈퇴 시 지체 없이 파기하며, 전자상거래 등 관련 법령에 따라 보존이 필요한 결제 기록은 법정 기간 동안 보관 후 파기합니다.
          </Text>
        </Box>

        <Box>
          <Heading fontSize="16px" fontWeight="600" color="var(--dbl-text)" mb={2}>
            5. 개인정보 보호책임자 및 문의처
          </Heading>
          <Text>
            문의 이메일: privacy@dontbelate.app (실제 사업자 정보 및 연락처로 교체하여 사용하세요.)
          </Text>
        </Box>
      </Stack>
    </Container>
  );
}
