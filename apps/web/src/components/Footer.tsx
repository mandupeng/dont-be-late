import { Box, Container, Flex, HStack, Text } from '@chakra-ui/react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

export function Footer() {
  const { t } = useTranslation();

  return (
    <Box
      as="footer"
      className="no-print"
      borderTop="1px solid"
      borderColor="var(--dbl-border)"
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
              {t('footer.tagline')}
            </Text>
          </Box>
          <HStack gap={5} wrap="wrap" fontSize="xs" color="var(--dbl-muted)">
            <RouterLink to="/pricing" style={{ color: 'inherit', textDecoration: 'none' }}>
              {t('footer.pricing')}
            </RouterLink>
            <RouterLink to="/enterprise" style={{ color: 'inherit', textDecoration: 'none' }}>
              {t('footer.enterprise')}
            </RouterLink>
            <RouterLink to="/app" style={{ color: 'inherit', textDecoration: 'none' }}>
              {t('footer.app')}
            </RouterLink>
            <RouterLink to="/privacy" style={{ color: 'inherit', textDecoration: 'none' }}>
              {t('footer.privacy')}
            </RouterLink>
            <RouterLink to="/terms" style={{ color: 'inherit', textDecoration: 'none' }}>
              {t('footer.terms')}
            </RouterLink>
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
}
