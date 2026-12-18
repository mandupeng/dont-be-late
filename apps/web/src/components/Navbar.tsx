import { Box, Button, Container, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { Clock, Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useAppStore } from '../stores/useAppStore';
import { AuthDialog } from './AuthDialog';

export function Navbar() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { user, logout, colorMode, toggleColorMode } = useAppStore();
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: t('nav.home') },
    { to: '/pricing', label: t('nav.pricing') },
    { to: '/enterprise', label: t('nav.enterprise') },
    { to: '/app', label: t('nav.app') }
  ];

  const handleLangChange = (lng: string) => {
    i18n.changeLanguage(lng);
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
            colorMode === 'dark' ? 'rgba(14, 14, 17, 0.86)' : 'rgba(248, 248, 250, 0.9)'
        }}
      >
        <Container maxW="1120px" px={{ base: 4, md: 8 }}>
          <Flex h="56px" align="center" justify="space-between" gap={2}>
            <RouterLink
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              style={{ textDecoration: 'none', color: 'inherit', flexShrink: 0 }}
            >
              <HStack gap={2}>
                <Clock size={18} strokeWidth={1.5} color="var(--dbl-accent)" />
                <Text fontWeight="600" fontSize={{ base: '14px', sm: '15px' }} letterSpacing="-0.01em">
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

            <HStack gap={1.5} flexShrink={0}>
              <Flex
                align="center"
                gap={1}
                px={2}
                h="30px"
                borderRadius="8px"
                border="1px solid var(--dbl-border)"
                color="var(--dbl-secondary)"
              >
                <Globe size={14} strokeWidth={1.5} />
                <select
                  aria-label={t('nav.languageLabel')}
                  value={i18n.language}
                  onChange={(e) => handleLangChange(e.target.value)}
                  style={{
                    background: 'transparent',
                    color: 'var(--dbl-text)',
                    border: 'none',
                    outline: 'none',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer'
                  }}
                >
                  <option value="ko" style={{ color: '#111' }}>
                    한국어
                  </option>
                  <option value="en" style={{ color: '#111' }}>
                    English
                  </option>
                  <option value="ja" style={{ color: '#111' }}>
                    日本語
                  </option>
                </select>
              </Flex>

              <Button
                size="xs"
                variant="ghost"
                onClick={toggleColorMode}
                borderRadius="8px"
                aria-label="Toggle color mode"
                color="var(--dbl-secondary)"
                px={2}
              >
                {colorMode === 'dark' ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
              </Button>

              {user ? (
                <HStack gap={1.5}>
                  <Text fontSize="12px" color="var(--dbl-secondary)" display={{ base: 'none', sm: 'block' }}>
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
                  px={{ base: 2.5, sm: 3.5 }}
                  h="32px"
                  fontSize={{ base: '12px', sm: '13px' }}
                  fontWeight="500"
                  onClick={() => setAuthOpen(true)}
                >
                  <Box display={{ base: 'none', sm: 'inline' }}>{t('nav.login')}</Box>
                  <Box display={{ base: 'inline', sm: 'none' }}>{t('nav.loginShort')}</Box>
                </Button>
              )}

              <Button
                display={{ base: 'inline-flex', md: 'none' }}
                size="xs"
                variant="ghost"
                borderRadius="8px"
                aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
                onClick={() => setMobileMenuOpen((v) => !v)}
                color="var(--dbl-text)"
                px={2}
              >
                {mobileMenuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
              </Button>
            </HStack>
          </Flex>

          {mobileMenuOpen && (
            <Stack
              display={{ base: 'flex', md: 'none' }}
              gap={1}
              py={3}
              borderTop="1px solid var(--dbl-border)"
            >
              {navItems.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <RouterLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      textDecoration: 'none',
                      padding: '10px 8px',
                      borderRadius: '8px',
                      fontSize: '15px',
                      fontWeight: active ? 600 : 400,
                      color: active ? 'var(--dbl-text)' : 'var(--dbl-secondary)',
                      backgroundColor: active ? 'var(--dbl-surface-2)' : 'transparent'
                    }}
                  >
                    {item.label}
                  </RouterLink>
                );
              })}
            </Stack>
          )}
        </Container>
      </Box>
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
