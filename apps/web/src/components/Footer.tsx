import { Box, Container, Flex, HStack, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';

export function Footer() {
  return (
    <Box
      as="footer"
      className="no-print"
      borderTop="1px solid"
      borderColor="rgba(128,128,128,0.16)"
      py={10}
      mt={20}
    >
      <Container maxW="1120px" px={{ base: 4, md: 6 }}>
        <Flex
          direction={{ base: 'column', md: 'row' }}
          justify="space-between"
          align={{ base: 'flex-start', md: 'center' }}
          gap={4}
        >
          <Box>
            <Text fontWeight="700" fontSize="sm">
              Don&apos;t Be Late Inc.
            </Text>
            <Text fontSize="xs" color="var(--dbl-muted)" mt={1}>
              Built for ADHD minds, caring friends, and high-focus teams.
            </Text>
          </Box>
          <HStack gap={6} fontSize="xs" color="var(--dbl-muted)">
            <RouterLink to="/pricing" style={{ color: 'inherit', textDecoration: 'none' }}>
              Pricing &amp; Gift Pass
            </RouterLink>
            <RouterLink to="/enterprise" style={{ color: 'inherit', textDecoration: 'none' }}>
              Enterprise
            </RouterLink>
            <RouterLink to="/app" style={{ color: 'inherit', textDecoration: 'none' }}>
              Web App MVP
            </RouterLink>
            <RouterLink to="/privacy" style={{ color: 'inherit', textDecoration: 'none' }}>
              개인정보 처리방침
            </RouterLink>
            <RouterLink to="/terms" style={{ color: 'inherit', textDecoration: 'none' }}>
              이용약관
            </RouterLink>
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
}
