import { Box, Button, Container, Flex, HStack, Text } from '@chakra-ui/react';
import { Clock, Moon, Sun, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { AuthDialog } from './AuthDialog';

export function Navbar() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { user, logout, colorMode, toggleColorMode } = useAppStore();
  const [authOpen, setAuthOpen] = useState(false);

  const navItems = [
    { to: '/', label: t('nav.home') },
    { to: '/pricing', label: t('nav.pricing') },
    { to: '/enterprise', label: t('nav.enterprise') },
    { to: '/app', label: t('nav.app') }
  ];

  const cycleLang = () => {
    const order = ['ko', 'en', 'ja'];
    const next = order[(order.indexOf(i18n.language) + 1) % order.length];
    i18n.changeLanguage(next);
  };

  return (
    <>
      <Box
        as="header"
        className="no-print"
        position="sticky"
        top={0}
        zIndex={50}
        borderBottom="1px solid"
        borderColor="rgba(128,128,128,0.16)"
        style={{
          backdropFilter: 'saturate(180%) blur(20px)',
          backgroundColor:
            colorMode === 'dark' ? 'rgba(0, 0, 0, 0.72)' : 'rgba(251, 251, 253, 0.78)'
        }}
      >
        <Container maxW="1120px" px={{ base: 4, md: 6 }}>
          <Flex h="60px" align="center" justify="space-between" gap={4}>
            <RouterLink to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <HStack gap={2}>
                <Clock size={20} color="#0071e3" />
                <Text fontWeight="700" fontSize="md" letterSpacing="-0.02em">
                  {t('brand')}
                </Text>
              </HStack>
            </RouterLink>

            <HStack gap={{ base: 2, md: 6 }} display={{ base: 'none', md: 'flex' }}>
              {navItems.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <RouterLink
                    key={item.to}
                    to={item.to}
                    style={{
                      textDecoration: 'none',
                      fontSize: '14px',
                      fontWeight: active ? 600 : 400,
                      color: active ? 'var(--dbl-text)' : 'var(--dbl-muted)',
                      transition: 'color 0.2s ease'
                    }}
                  >
                    {item.label}
                  </RouterLink>
                );
              })}
            </HStack>

            <HStack gap={2}>
              <Button
                size="xs"
                variant="ghost"
                onClick={cycleLang}
                borderRadius="9999px"
                aria-label="Switch language"
              >
                <Globe size={14} />
                <Text ml={1} fontSize="xs" textTransform="uppercase">
                  {i18n.language}
                </Text>
              </Button>

              <Button
                size="xs"
                variant="ghost"
                onClick={toggleColorMode}
                borderRadius="9999px"
                aria-label="Toggle color mode"
              >
                {colorMode === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              </Button>

              {user ? (
                <HStack gap={2}>
                  <Text fontSize="xs" color="var(--dbl-muted)" display={{ base: 'none', sm: 'block' }}>
                    {user.name}
                  </Text>
                  <Button size="xs" variant="outline" borderRadius="9999px" onClick={logout}>
                    {t('nav.logout')}
                  </Button>
                </HStack>
              ) : (
                <Button
                  size="sm"
                  bg="#0071e3"
                  color="white"
                  _hover={{ bg: '#0077ed' }}
                  borderRadius="9999px"
                  px={4}
                  fontSize="xs"
                  fontWeight="600"
                  onClick={() => setAuthOpen(true)}
                >
                  {t('nav.login')}
                </Button>
              )}
            </HStack>
          </Flex>
        </Container>
      </Box>
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
