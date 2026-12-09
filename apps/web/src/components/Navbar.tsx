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
    document.documentElement.lang = next;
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
        borderColor="var(--dbl-border)"
        style={{
          backdropFilter: 'saturate(160%) blur(16px)',
          backgroundColor:
            colorMode === 'dark' ? 'rgba(14, 14, 17, 0.82)' : 'rgba(248, 248, 250, 0.86)'
        }}
      >
        <Container maxW="1120px" px={{ base: 4, md: 8 }}>
          <Flex h="56px" align="center" justify="space-between" gap={4}>
            <RouterLink to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <HStack gap={2}>
                <Clock size={18} strokeWidth={1.5} color="var(--dbl-accent)" />
                <Text fontWeight="600" fontSize="15px" letterSpacing="-0.01em">
                  {t('brand')}
                </Text>
              </HStack>
            </RouterLink>

            <HStack gap={6} display={{ base: 'none', md: 'flex' }}>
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
                      transition: 'color 0.15s ease'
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
                borderRadius="8px"
                aria-label="Switch language"
                color="var(--dbl-secondary)"
              >
                <Globe size={15} strokeWidth={1.5} />
                <Text ml={1.5} fontSize="12px">
                  {i18n.language.toUpperCase()}
                </Text>
              </Button>

              <Button
                size="xs"
                variant="ghost"
                onClick={toggleColorMode}
                borderRadius="8px"
                aria-label="Toggle color mode"
                color="var(--dbl-secondary)"
              >
                {colorMode === 'dark' ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
              </Button>

              {user ? (
                <HStack gap={2}>
                  <Text fontSize="13px" color="var(--dbl-secondary)" display={{ base: 'none', sm: 'block' }}>
                    {user.name}
                  </Text>
                  <Button size="xs" variant="outline" borderRadius="8px" borderColor="var(--dbl-border)" onClick={logout}>
                    {t('nav.logout')}
                  </Button>
                </HStack>
              ) : (
                <Button
                  size="sm"
                  bg="var(--dbl-accent)"
                  color="var(--dbl-accent-fg)"
                  _hover={{ opacity: 0.92 }}
                  borderRadius="8px"
                  px={3.5}
                  h="34px"
                  fontSize="13px"
                  fontWeight="500"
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
