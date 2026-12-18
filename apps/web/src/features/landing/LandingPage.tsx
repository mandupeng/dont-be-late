import {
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
import { ArrowRight, Car, Clock, Gamepad2, Timer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

const MotionBox = motion.create(Box);

export function LandingPage() {
  const { t } = useTranslation();

  return (
    <Box>
      <Container maxW="1120px" pt={{ base: 12, md: 20 }} pb={{ base: 14, md: 24 }} px={{ base: 4, md: 8 }}>
        <SimpleGrid columns={{ base: 1, lg: 12 }} gap={{ base: 10, lg: 12 }} alignItems="center">
          <MotionBox
            gridColumn={{ lg: 'span 6' }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Heading
              as="h1"
              fontSize={{ base: '36px', sm: '48px', md: '56px' }}
              fontWeight="700"
              lineHeight="1.12"
              letterSpacing="-0.02em"
              mb={5}
            >
              {t('hero.title1')}
              <br />
              <Text as="span" color="var(--dbl-accent)">
                {t('hero.title2')}
              </Text>
            </Heading>

            <Text
              fontSize={{ base: '16px', md: '18px' }}
              color="var(--dbl-secondary)"
              maxW="480px"
              lineHeight="1.65"
              mb={8}
            >
              {t('hero.subtitle')}
            </Text>

            <Flex gap={3} wrap="wrap" align="center">
              <RouterLink to="/app" style={{ textDecoration: 'none' }}>
                <Button
                  h="44px"
                  px={6}
                  bg="var(--dbl-accent)"
                  color="var(--dbl-accent-fg)"
                  _hover={{ opacity: 0.92 }}
                  borderRadius="10px"
                  fontSize="15px"
                  fontWeight="500"
                >
                  {t('hero.ctaPrimary')}
                  <ArrowRight size={16} strokeWidth={1.5} style={{ marginLeft: '8px' }} />
                </Button>
              </RouterLink>

              <RouterLink to="/pricing" style={{ textDecoration: 'none' }}>
                <Button
                  h="44px"
                  px={5}
                  variant="outline"
                  borderRadius="10px"
                  fontSize="15px"
                  fontWeight="500"
                  borderColor="var(--dbl-border)"
                  color="var(--dbl-text)"
                >
                  {t('hero.ctaSecondary')}
                </Button>
              </RouterLink>
            </Flex>
          </MotionBox>

          <Box
            gridColumn={{ lg: 'span 6' }}
            minW={0}
            p={{ base: 5, sm: 6 }}
            borderRadius="16px"
            bg="var(--dbl-surface)"
            border="1px solid var(--dbl-border)"
          >
            <Flex
              justify="space-between"
              align="center"
              wrap="wrap"
              gap={2}
              pb={4}
              mb={5}
              borderBottom="1px solid var(--dbl-border)"
            >
              <HStack gap={2}>
                <Box w="8px" h="8px" borderRadius="full" bg="var(--dbl-accent)" />
                <Text fontSize="13px" fontWeight="600" color="var(--dbl-secondary)">
                  {t('hero.previewHeader')}
                </Text>
              </HStack>
              <Text fontSize="12px" color="var(--dbl-muted)" className="tabular-nums">
                {t('hero.previewTotalBuffer')}
              </Text>
            </Flex>

            <Flex justify="space-between" align="baseline" wrap="wrap" gap={4} mb={6}>
              <Box>
                <Text fontSize="13px" color="var(--dbl-muted)" mb={1}>
                  {t('hero.previewLeaveTitle')}
                </Text>
                <Text fontSize={{ base: '32px', sm: '40px' }} fontWeight="700" letterSpacing="-0.02em" className="tabular-nums">
                  16:02
                </Text>
              </Box>
              <Box textAlign={{ base: 'left', sm: 'right' }}>
                <Text fontSize="13px" color="var(--dbl-muted)" mb={1}>
                  {t('hero.previewNextMeeting')}
                </Text>
                <Text fontSize={{ base: '20px', sm: '24px' }} fontWeight="600" color="var(--dbl-accent)" className="tabular-nums">
                  01:30:00
                </Text>
              </Box>
            </Flex>

            <Stack gap={2} p={4} borderRadius="12px" bg="var(--dbl-surface-2)" fontSize="13px">
              <Flex justify="space-between">
                <Text color="var(--dbl-secondary)">{t('hero.previewTransit')}</Text>
                <Text fontWeight="500" className="tabular-nums">{t('hero.previewTransitVal')}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text color="var(--dbl-secondary)">{t('hero.previewWalkElevator')}</Text>
                <Text fontWeight="500" className="tabular-nums">{t('hero.previewWalkElevatorVal')}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text color="var(--dbl-secondary)">{t('hero.previewReentryFirst')}</Text>
                <Text fontWeight="500" className="tabular-nums">{t('hero.previewReentryFirstVal')}</Text>
              </Flex>
            </Stack>
          </Box>
        </SimpleGrid>
      </Container>

      <Box py={{ base: 14, md: 20 }} borderTop="1px solid var(--dbl-border)">
        <Container maxW="1120px" px={{ base: 4, md: 8 }}>
          <Stack mb={10} className="scroll-reveal">
            <Heading fontSize={{ base: '26px', md: '36px' }} fontWeight="700" letterSpacing="-0.02em">
              {t('hooks.sectionTitle')}
            </Heading>
            <Text fontSize="16px" color="var(--dbl-muted)">
              {t('hooks.sectionSub')}
            </Text>
          </Stack>

          <SimpleGrid columns={{ base: 1, md: 3 }} gap={6}>
            {[
              { title: t('hooks.card1Title'), desc: t('hooks.card1Desc') },
              { title: t('hooks.card2Title'), desc: t('hooks.card2Desc') },
              { title: t('hooks.card3Title'), desc: t('hooks.card3Desc') }
            ].map((card, idx) => (
              <Box
                key={idx}
                className="scroll-reveal"
                p={6}
                borderRadius="16px"
                bg="var(--dbl-surface)"
                border="1px solid var(--dbl-border)"
              >
                <Text fontSize="12px" color="var(--dbl-muted)" mb={3} className="tabular-nums">
                  0{idx + 1}
                </Text>
                <Heading fontSize="18px" fontWeight="600" mb={2.5} lineHeight="1.4">
                  {card.title}
                </Heading>
                <Text color="var(--dbl-secondary)" fontSize="14px" lineHeight="1.65">
                  {card.desc}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      <Box py={{ base: 14, md: 20 }} borderTop="1px solid var(--dbl-border)">
        <Container maxW="1120px" px={{ base: 4, md: 8 }}>
          <Heading
            fontSize={{ base: '26px', md: '36px' }}
            fontWeight="700"
            letterSpacing="-0.02em"
            mb={10}
            className="scroll-reveal"
          >
            {t('modesPreview.title')}
          </Heading>

          <SimpleGrid columns={{ base: 1, md: 3 }} gap={6}>
            {[
              {
                icon: <Gamepad2 size={18} strokeWidth={1.5} />,
                title: t('modesPreview.gameTitle'),
                desc: t('modesPreview.gameDesc'),
                to: '/app?mode=game',
                cta: t('modesPreview.gameCta')
              },
              {
                icon: <Car size={18} strokeWidth={1.5} />,
                title: t('modesPreview.taxiTitle'),
                desc: t('modesPreview.taxiDesc'),
                to: '/app?mode=taxi',
                cta: t('modesPreview.taxiCta')
              },
              {
                icon: <Timer size={18} strokeWidth={1.5} />,
                title: t('modesPreview.entTitle'),
                desc: t('modesPreview.entDesc'),
                to: '/app?mode=enterprise',
                cta: t('modesPreview.entCta')
              }
            ].map((item, idx) => (
              <Box
                key={idx}
                className="scroll-reveal"
                p={6}
                borderRadius="16px"
                bg="var(--dbl-surface)"
                border="1px solid var(--dbl-border)"
                display="flex"
                flexDirection="column"
                justifyContent="space-between"
              >
                <Box>
                  <Flex
                    w="36px"
                    h="36px"
                    borderRadius="10px"
                    bg="var(--dbl-surface-2)"
                    color="var(--dbl-secondary)"
                    align="center"
                    justify="center"
                    mb={4}
                  >
                    {item.icon}
                  </Flex>
                  <Heading fontSize="18px" fontWeight="600" mb={2}>
                    {item.title}
                  </Heading>
                  <Text fontSize="14px" color="var(--dbl-secondary)" lineHeight="1.65" mb={6}>
                    {item.desc}
                  </Text>
                </Box>
                <RouterLink
                  to={item.to}
                  style={{
                    color: 'var(--dbl-accent)',
                    fontSize: '14px',
                    fontWeight: 500,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Clock size={14} strokeWidth={1.5} />
                  {item.cta}
                </RouterLink>
              </Box>
            ))}
          </SimpleGrid>
        </Container>
      </Box>
    </Box>
  );
}
