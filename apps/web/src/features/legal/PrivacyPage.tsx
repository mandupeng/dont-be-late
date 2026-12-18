import { Box, Container, Heading, Stack, Text } from '@chakra-ui/react';
import { useTranslation } from 'react-i18next';

export function PrivacyPage() {
  const { t } = useTranslation();
  const sections = ['s1', 's2', 's3', 's4', 's5'] as const;

  return (
    <Container maxW="760px" py={{ base: 10, md: 16 }} px={{ base: 4, md: 8 }}>
      <Heading fontSize={{ base: '26px', md: '34px' }} fontWeight="700" mb={2}>
        {t('legal.privacyTitle')}
      </Heading>
      <Text fontSize="13px" color="var(--dbl-muted)" mb={8}>
        {t('legal.privacyMeta')}
      </Text>

      <Stack gap={6} fontSize="14px" color="var(--dbl-secondary)" lineHeight="1.75">
        {sections.map((key) => (
          <Box key={key}>
            <Heading fontSize="16px" fontWeight="600" color="var(--dbl-text)" mb={2}>
              {t(`legal.privacySections.${key}Title`)}
            </Heading>
            <Text>{t(`legal.privacySections.${key}Body`)}</Text>
          </Box>
        ))}
      </Stack>
    </Container>
  );
}
