import {
  Badge,
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  SimpleGrid,
  Stack,
  Text
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { ArrowRight, Car, Gamepad2, Timer, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

const MotionBox = motion.create(Box);

export function LandingPage() {
  const { t } = useTranslation();

  return (
    <Box overflow="hidden">
      {/* Hero Section — Apple-inspired high-contrast hook */}
      <Container maxW="1040px" pt={{ base: 16, md: 28 }} pb={{ base: 16, md: 24 }} px={{ base: 4, md: 6 }}>
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          textAlign="center"
        >
          <Badge
            px={4}
            py={1.5}
            borderRadius="9999px"
            bg="rgba(0, 113, 227, 0.14)"
            color="#2997ff"
            fontSize="xs"
            fontWeight="600"
            letterSpacing="0.04em"
            mb={6}
          >
            <HStack gap={1.5}>
              <Sparkles size={13} />
              <Text>{t('hero.badge')}</Text>
            </HStack>
          </Badge>

          <Heading
            as="h1"
            fontSize={{ base: '44px', sm: '64px', md: '84px' }}
            fontWeight="800"
            lineHeight="1.05"
            letterSpacing="-0.04em"
            mb={6}
          >
            {t('hero.title1')}
            <br />
            <Text
              as="span"
              style={{
                background: 'linear-gradient(135deg, #2997ff 0%, #64d2ff 50%, #bf5af2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              {t('hero.title2')}
            </Text>
          </Heading>

          <Text
            fontSize={{ base: 'lg', md: '2xl' }}
            color="var(--dbl-muted)"
            maxW="680px"
            mx="auto"
            lineHeight="1.5"
            fontWeight="400"
            mb={10}
          >
            {t('hero.subtitle')}
          </Text>

          <Flex justify="center" gap={4} wrap="wrap">
            <RouterLink to="/app" style={{ textDecoration: 'none' }}>
              <Button
                size="lg"
                bg="#0071e3"
                color="white"
                _hover={{ bg: '#0077ed', transform: 'translateY(-1px)' }}
                borderRadius="9999px"
                px={8}
                h="52px"
                fontSize="md"
                fontWeight="600"
                transition="all 0.2s ease"
              >
                {t('hero.ctaPrimary')}
                <ArrowRight size={18} style={{ marginLeft: '8px' }} />
              </Button>
            </RouterLink>

            <RouterLink to="/pricing" style={{ textDecoration: 'none' }}>
              <Button
                size="lg"
                variant="outline"
                borderRadius="9999px"
                px={8}
                h="52px"
                fontSize="md"
                fontWeight="600"
                borderColor="rgba(128,128,128,0.35)"
              >
                {t('hero.ctaSecondary')}
              </Button>
            </RouterLink>

            <RouterLink to="/enterprise" style={{ textDecoration: 'none' }}>
              <Button
                size="lg"
                variant="ghost"
                borderRadius="9999px"
                px={6}
                h="52px"
                fontSize="md"
                color="#2997ff"
              >
                {t('hero.ctaEnterprise')} →
              </Button>
            </RouterLink>
          </Flex>
        </MotionBox>
      </Container>

      {/* Hooks Section */}
      <Box py={{ base: 14, md: 24 }} borderTop="1px solid rgba(128,128,128,0.12)">
        <Container maxW="1120px" px={{ base: 4, md: 6 }}>
          <Stack textAlign="center" mb={14} className="scroll-reveal">
            <Heading fontSize={{ base: '3xl', md: '5xl' }} fontWeight="700" letterSpacing="-0.03em">
              {t('hooks.sectionTitle')}
            </Heading>
            <Text fontSize={{ base: 'md', md: 'xl' }} color="var(--dbl-muted)">
              {t('hooks.sectionSub')}
            </Text>
          </Stack>

          <SimpleGrid columns={{ base: 1, md: 3 }} gap={6}>
            {[
              { title: t('hooks.card1Title'), desc: t('hooks.card1Desc'), accent: '#2997ff' },
              { title: t('hooks.card2Title'), desc: t('hooks.card2Desc'), accent: '#bf5af2' },
              { title: t('hooks.card3Title'), desc: t('hooks.card3Desc'), accent: '#30d158' }
            ].map((card, idx) => (
              <Box
                key={idx}
                className="scroll-reveal"
                p={8}
                borderRadius="24px"
                bg="var(--dbl-surface)"
                border="1px solid rgba(128,128,128,0.18)"
                transition="transform 0.25s ease"
                _hover={{ transform: 'translateY(-4px)' }}
              >
                <Box w="10px" h="10px" borderRadius="full" bg={card.accent} mb={5} />
                <Heading size="lg" letterSpacing="-0.02em" mb={3} lineHeight="1.35">
                  {card.title}
                </Heading>
                <Text color="var(--dbl-muted)" fontSize="sm" lineHeight="1.65">
                  {card.desc}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* 3 Modes Showcase */}
      <Box py={{ base: 14, md: 24 }} borderTop="1px solid rgba(128,128,128,0.12)">
        <Container maxW="1120px" px={{ base: 4, md: 6 }}>
          <Heading
            fontSize={{ base: '3xl', md: '5xl' }}
            fontWeight="700"
            letterSpacing="-0.03em"
            textAlign="center"
            mb={14}
            className="scroll-reveal"
          >
            {t('modesPreview.title')}
          </Heading>

          <SimpleGrid columns={{ base: 1, md: 3 }} gap={6}>
            <Box
              className="scroll-reveal"
              p={8}
              borderRadius="28px"
              bg="var(--dbl-surface)"
              border="1px solid rgba(128,128,128,0.18)"
            >
              <Gamepad2 size={32} color="#ff9f0a" />
              <Heading size="lg" mt={5} mb={3} letterSpacing="-0.02em">
                {t('modesPreview.gameTitle')}
              </Heading>
              <Text fontSize="sm" color="var(--dbl-muted)" lineHeight="1.65" mb={6}>
                {t('modesPreview.gameDesc')}
              </Text>
              <RouterLink to="/app?mode=game" style={{ color: '#ff9f0a', fontSize: '14px', fontWeight: 600 }}>
                Try Game Mode →
              </RouterLink>
            </Box>

            <Box
              className="scroll-reveal"
              p={8}
              borderRadius="28px"
              bg="var(--dbl-surface)"
              border="1px solid rgba(128,128,128,0.18)"
            >
              <Car size={32} color="#2997ff" />
              <Heading size="lg" mt={5} mb={3} letterSpacing="-0.02em">
                {t('modesPreview.taxiTitle')}
              </Heading>
              <Text fontSize="sm" color="var(--dbl-muted)" lineHeight="1.65" mb={6}>
                {t('modesPreview.taxiDesc')}
              </Text>
              <RouterLink to="/app?mode=taxi" style={{ color: '#2997ff', fontSize: '14px', fontWeight: 600 }}>
                Try Ghost Taxi →
              </RouterLink>
            </Box>

            <Box
              className="scroll-reveal"
              p={8}
              borderRadius="28px"
              bg="var(--dbl-surface)"
              border="1px solid rgba(128,128,128,0.18)"
            >
              <Timer size={32} color="#30d158" />
              <Heading size="lg" mt={5} mb={3} letterSpacing="-0.02em">
                {t('modesPreview.entTitle')}
              </Heading>
              <Text fontSize="sm" color="var(--dbl-muted)" lineHeight="1.65" mb={6}>
                {t('modesPreview.entDesc')}
              </Text>
              <RouterLink
                to="/app?mode=enterprise"
                style={{ color: '#30d158', fontSize: '14px', fontWeight: 600 }}
              >
                Try Time Focus →
              </RouterLink>
            </Box>
          </SimpleGrid>
        </Container>
      </Box>
    </Box>
  );
}
