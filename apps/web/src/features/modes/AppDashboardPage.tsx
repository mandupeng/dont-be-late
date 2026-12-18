import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Input,
  SimpleGrid,
  Stack,
  Text
} from '@chakra-ui/react';
import { Award, BellRing, Car, CheckCircle2, DoorOpen, Gamepad2, PhoneCall, Timer } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { trackEvent } from '../../lib/analytics';
import { useAppStore } from '../../stores/useAppStore';

type ModeTab = 'game' | 'taxi' | 'enterprise';

export function computeRecommendedDeparture(params: {
  arrivalTimeStr: string;
  transitMin: number;
  walkToStationMin: number;
  hasElevator: boolean;
  reentryBufferMin: number;
  isFirstVisit: boolean;
}): { leaveTimeStr: string; totalBufferMin: number } {
  const [hh, mm] = params.arrivalTimeStr.split(':').map(Number);
  const elevatorMin = params.hasElevator ? 3 : 1;
  const firstVisitMin = params.isFirstVisit ? 12 : 0;
  const totalBufferMin =
    params.transitMin +
    params.walkToStationMin +
    elevatorMin +
    params.reentryBufferMin +
    firstVisitMin;

  const arrivalTotalMin = (hh || 18) * 60 + (mm || 0);
  const leaveTotalMin = ((arrivalTotalMin - totalBufferMin) % 1440 + 1440) % 1440;
  const outH = String(Math.floor(leaveTotalMin / 60)).padStart(2, '0');
  const outM = String(leaveTotalMin % 60).padStart(2, '0');
  return { leaveTimeStr: `${outH}:${outM}`, totalBufferMin };
}

export function AppDashboardPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('mode') as ModeTab) || 'game';
  const [activeTab, setActiveTab] = useState<ModeTab>(initialTab);

  const stages = useMemo(
    () => [
      { id: 'prep', label: t('app.stages.prepLabel'), targetMin: 15, badge: t('app.stages.prepBadge') },
      { id: 'door', label: t('app.stages.doorLabel'), targetMin: 3, badge: t('app.stages.doorBadge') },
      { id: 'subway', label: t('app.stages.subwayLabel'), targetMin: 10, badge: t('app.stages.subwayBadge') },
      { id: 'transfer', label: t('app.stages.transferLabel'), targetMin: 15, badge: t('app.stages.transferBadge') },
      { id: 'arrive', label: t('app.stages.arriveLabel'), targetMin: 10, badge: t('app.stages.arriveBadge') }
    ],
    [t]
  );

  const [completedStages, setCompletedStages] = useState<string[]>([]);

  const { homeVars, setHomeVars, meetings, addMeeting, toggleMeetingDone } = useAppStore();
  const [destination, setDestination] = useState(() => t('app.defaultDestination'));
  const [arrivalTimeStr, setArrivalTimeStr] = useState('17:00');
  const [transitMin, setTransitMin] = useState(30);
  const [isFirstVisit, setIsFirstVisit] = useState(true);
  const [taxiActive, setTaxiActive] = useState(false);
  const [taxiSecondsLeft, setTaxiSecondsLeft] = useState(10);
  const [doorVerified, setDoorVerified] = useState(false);

  const [newMeetingTitle, setNewMeetingTitle] = useState('');
  const [newMeetingMin, setNewMeetingMin] = useState(60);
  const [newOneThing, setNewOneThing] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!taxiActive) return;
    const id = setInterval(() => {
      setTaxiSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [taxiActive]);

  const switchTab = (tab: ModeTab) => {
    setActiveTab(tab);
    setSearchParams({ mode: tab });
    trackEvent('select_content', { content_type: 'app_mode', item_id: tab });
  };

  const handleCompleteStage = (stageId: string) => {
    if (completedStages.includes(stageId)) return;
    setCompletedStages((prev) => [...prev, stageId]);
  };

  const earnedBadges = useMemo(
    () => stages.filter((s) => completedStages.includes(s.id)).map((s) => s.badge),
    [stages, completedStages]
  );

  const departure = useMemo(
    () =>
      computeRecommendedDeparture({
        arrivalTimeStr,
        transitMin,
        walkToStationMin: homeVars.walkToStationMin,
        hasElevator: homeVars.hasElevator,
        reentryBufferMin: homeVars.reentryBufferMin,
        isFirstVisit
      }),
    [arrivalTimeStr, transitMin, homeVars, isFirstVisit]
  );

  const nearestMeeting = useMemo(() => {
    const upcoming = meetings
      .filter((m) => new Date(m.startTime).getTime() > nowMs)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    return upcoming[0] || meetings[0];
  }, [meetings, nowMs]);

  const countdownFormatted = useMemo(() => {
    if (!nearestMeeting) return '00:00:00';
    const diffSec = Math.max(0, Math.floor((new Date(nearestMeeting.startTime).getTime() - nowMs) / 1000));
    const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
    const s = String(diffSec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }, [nearestMeeting, nowMs]);

  const handleAddMeeting = () => {
    if (!newMeetingTitle.trim() || !newOneThing.trim()) return;
    addMeeting({
      id: `mtg_${Date.now()}`,
      title: newMeetingTitle.trim(),
      startTime: new Date(Date.now() + newMeetingMin * 60_000).toISOString(),
      oneThing: newOneThing.trim(),
      completed: false
    });
    setNewMeetingTitle('');
    setNewOneThing('');
  };

  return (
    <Container maxW="1120px" py={{ base: 8, md: 14 }} px={{ base: 4, md: 8 }}>
      <Flex justify="space-between" align={{ md: 'flex-end' }} direction={{ base: 'column', md: 'row' }} gap={4} mb={8}>
        <Box>
          <Heading fontSize={{ base: '24px', md: '32px' }} fontWeight="700" letterSpacing="-0.02em">
            {t('app.title')}
          </Heading>
          <Text fontSize="14px" color="var(--dbl-muted)" mt={1}>
            {t('app.subtitle')}
          </Text>
        </Box>

        <HStack gap={2} wrap="wrap">
          {[
            { id: 'game' as ModeTab, label: t('app.tabGame'), icon: <Gamepad2 size={15} strokeWidth={1.5} /> },
            { id: 'taxi' as ModeTab, label: t('app.tabTaxi'), icon: <Car size={15} strokeWidth={1.5} /> },
            { id: 'enterprise' as ModeTab, label: t('app.tabEnterprise'), icon: <Timer size={15} strokeWidth={1.5} /> }
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Button
                key={tab.id}
                h="38px"
                px={4}
                borderRadius="10px"
                onClick={() => switchTab(tab.id)}
                bg={active ? 'var(--dbl-accent)' : 'var(--dbl-surface)'}
                color={active ? 'var(--dbl-accent-fg)' : 'var(--dbl-secondary)'}
                border="1px solid"
                borderColor={active ? 'var(--dbl-accent)' : 'var(--dbl-border)'}
                fontSize="14px"
                fontWeight="500"
              >
                <HStack gap={2}>
                  {tab.icon}
                  <Text>{tab.label}</Text>
                </HStack>
              </Button>
            );
          })}
        </HStack>
      </Flex>

      {activeTab === 'game' && (
        <Box p={{ base: 6, md: 8 }} borderRadius="16px" bg="var(--dbl-surface)" border="1px solid var(--dbl-border)">
          <Flex justify="space-between" align="center" wrap="wrap" gap={4} mb={6}>
            <Box>
              <Text fontSize="13px" fontWeight="600" color="var(--dbl-accent)" mb={1}>
                {t('app.gameEyebrow')}
              </Text>
              <Heading fontSize="22px" fontWeight="600">
                {t('app.gameHeading')}
              </Heading>
            </Box>
            <Button
              size="sm"
              variant="outline"
              borderRadius="8px"
              borderColor="var(--dbl-border)"
              onClick={() => setCompletedStages([])}
            >
              {t('app.reset')}
            </Button>
          </Flex>

          <Stack gap={2.5} mb={6}>
            {stages.map((stage) => {
              const done = completedStages.includes(stage.id);
              return (
                <Flex
                  key={stage.id}
                  p={4}
                  borderRadius="12px"
                  bg={done ? 'var(--dbl-surface-2)' : 'transparent'}
                  border="1px solid var(--dbl-border)"
                  justify="space-between"
                  align="center"
                  gap={3}
                >
                  <Box>
                    <Text fontWeight="600" fontSize="15px">
                      {stage.label}
                    </Text>
                    <Text fontSize="13px" color="var(--dbl-muted)" className="tabular-nums">
                      {t('app.targetMin', { min: stage.targetMin, badge: stage.badge })}
                    </Text>
                  </Box>
                  <Button
                    size="sm"
                    flexShrink={0}
                    borderRadius="8px"
                    bg={done ? 'var(--dbl-surface)' : 'var(--dbl-accent)'}
                    color={done ? 'var(--dbl-muted)' : 'var(--dbl-accent-fg)'}
                    border={done ? '1px solid var(--dbl-border)' : 'none'}
                    fontWeight="500"
                    onClick={() => handleCompleteStage(stage.id)}
                  >
                    {done ? t('app.done') : t('app.complete')}
                  </Button>
                </Flex>
              );
            })}
          </Stack>

          <Box p={5} borderRadius="12px" bg="var(--dbl-surface-2)">
            <HStack mb={3} gap={2}>
              <Award size={16} strokeWidth={1.5} color="var(--dbl-secondary)" />
              <Text fontWeight="600" fontSize="14px" className="tabular-nums">
                {t('app.earnedBadges', { count: earnedBadges.length, total: stages.length })}
              </Text>
            </HStack>
            <HStack gap={2} wrap="wrap">
              {earnedBadges.length === 0 ? (
                <Text fontSize="13px" color="var(--dbl-muted)">
                  {t('app.noBadges')}
                </Text>
              ) : (
                earnedBadges.map((b) => (
                  <Box
                    key={b}
                    px={3}
                    py={1}
                    borderRadius="8px"
                    bg="var(--dbl-surface)"
                    border="1px solid var(--dbl-border)"
                    fontSize="13px"
                    fontWeight="500"
                  >
                    {b}
                  </Box>
                ))
              )}
            </HStack>
          </Box>
        </Box>
      )}

      {activeTab === 'taxi' && (
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
          <Box p={6} borderRadius="16px" bg="var(--dbl-surface)" border="1px solid var(--dbl-border)">
            <Heading fontSize="18px" fontWeight="600" mb={4}>
              {t('app.taxiConfigTitle')}
            </Heading>
            <Stack gap={4}>
              <Box>
                <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                  {t('app.destinationLabel')}
                </Text>
                <Input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  borderRadius="10px"
                  borderColor="var(--dbl-border)"
                />
              </Box>
              <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
                <Box>
                  <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                    {t('app.arrivalTimeLabel')}
                  </Text>
                  <Input
                    type="time"
                    value={arrivalTimeStr}
                    onChange={(e) => setArrivalTimeStr(e.target.value)}
                    borderRadius="10px"
                    borderColor="var(--dbl-border)"
                  />
                </Box>
                <Box>
                  <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                    {t('app.transitMinLabel')}
                  </Text>
                  <Input
                    type="number"
                    value={transitMin}
                    onChange={(e) => setTransitMin(Number(e.target.value))}
                    borderRadius="10px"
                    borderColor="var(--dbl-border)"
                  />
                </Box>
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
                <Box>
                  <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                    {t('app.walkMinLabel')}
                  </Text>
                  <Input
                    type="number"
                    value={homeVars.walkToStationMin}
                    onChange={(e) =>
                      setHomeVars({ ...homeVars, walkToStationMin: Number(e.target.value) })
                    }
                    borderRadius="10px"
                    borderColor="var(--dbl-border)"
                  />
                </Box>
                <Box>
                  <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                    {t('app.reentryMinLabel')}
                  </Text>
                  <Input
                    type="number"
                    value={homeVars.reentryBufferMin}
                    onChange={(e) =>
                      setHomeVars({ ...homeVars, reentryBufferMin: Number(e.target.value) })
                    }
                    borderRadius="10px"
                    borderColor="var(--dbl-border)"
                  />
                </Box>
              </SimpleGrid>

              <HStack gap={2} wrap="wrap">
                <Button
                  size="sm"
                  borderRadius="8px"
                  variant={homeVars.hasElevator ? 'solid' : 'outline'}
                  bg={homeVars.hasElevator ? 'var(--dbl-accent)' : 'transparent'}
                  color={homeVars.hasElevator ? 'var(--dbl-accent-fg)' : 'var(--dbl-secondary)'}
                  borderColor="var(--dbl-border)"
                  onClick={() => setHomeVars({ ...homeVars, hasElevator: !homeVars.hasElevator })}
                >
                  {t('app.elevatorLabel')}: {homeVars.hasElevator ? t('app.statusOn') : t('app.statusOff')}
                </Button>
                <Button
                  size="sm"
                  borderRadius="8px"
                  variant={isFirstVisit ? 'solid' : 'outline'}
                  bg={isFirstVisit ? 'var(--dbl-accent)' : 'transparent'}
                  color={isFirstVisit ? 'var(--dbl-accent-fg)' : 'var(--dbl-secondary)'}
                  borderColor="var(--dbl-border)"
                  onClick={() => setIsFirstVisit(!isFirstVisit)}
                >
                  {t('app.firstVisitLabel')}: {isFirstVisit ? t('app.statusIncluded') : t('app.statusExcluded')}
                </Button>
              </HStack>
            </Stack>
          </Box>

          <Box
            p={6}
            borderRadius="16px"
            bg="var(--dbl-surface)"
            border="1px solid var(--dbl-border)"
            display="flex"
            flexDirection="column"
            justifyContent="space-between"
          >
            <Box>
              <Text fontSize="13px" fontWeight="600" color="var(--dbl-accent)">
                {t('app.leaveTitle')}
              </Text>
              <Heading fontSize={{ base: '32px', sm: '42px' }} fontWeight="700" my={2} letterSpacing="-0.02em" className="tabular-nums">
                {t('app.leaveSuffix', { time: departure.leaveTimeStr })}
              </Heading>
              <Text fontSize="14px" color="var(--dbl-muted)" mb={6} className="tabular-nums">
                {t('app.bufferSummary', { min: departure.totalBufferMin, dest: destination })}
              </Text>

              <Box
                p={5}
                borderRadius="12px"
                bg="var(--dbl-surface-2)"
                border="1px solid"
                borderColor={
                  !taxiActive
                    ? 'var(--dbl-border)'
                    : taxiSecondsLeft === 0
                      ? '#e5484d'
                      : 'var(--dbl-accent)'
                }
                mb={5}
              >
                <HStack gap={2} mb={2}>
                  {taxiActive && taxiSecondsLeft === 0 ? (
                    <PhoneCall size={16} strokeWidth={1.5} color="#e5484d" />
                  ) : (
                    <BellRing size={16} strokeWidth={1.5} color="var(--dbl-accent)" />
                  )}
                  <Text fontWeight="600" fontSize="14px">
                    {taxiActive && taxiSecondsLeft === 0
                      ? t('app.taxiAlertCall')
                      : t('app.taxiAlertReady')}
                  </Text>
                </HStack>
                <Text fontSize="28px" fontWeight="700" fontFamily="mono" className="tabular-nums">
                  {String(Math.floor(taxiSecondsLeft / 60)).padStart(2, '0')}:
                  {String(taxiSecondsLeft % 60).padStart(2, '0')}
                </Text>
              </Box>
            </Box>

            <Stack gap={2.5}>
              <Button
                h="42px"
                borderRadius="10px"
                bg="var(--dbl-accent)"
                color="var(--dbl-accent-fg)"
                fontWeight="500"
                onClick={() => {
                  setTaxiSecondsLeft(10);
                  setTaxiActive(true);
                  setDoorVerified(false);
                }}
              >
                {t('app.startTaxiDemo')}
              </Button>
              <Button
                h="42px"
                borderRadius="10px"
                variant="outline"
                borderColor="var(--dbl-border)"
                onClick={() => {
                  setTaxiActive(false);
                  setDoorVerified(true);
                }}
              >
                <DoorOpen size={16} strokeWidth={1.5} />
                {doorVerified ? t('app.doorVerifyDone') : t('app.doorVerifyBtn')}
              </Button>
            </Stack>
          </Box>
        </SimpleGrid>
      )}

      {activeTab === 'enterprise' && (
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
          <Box p={6} borderRadius="16px" bg="var(--dbl-surface)" border="1px solid var(--dbl-border)">
            <Text fontSize="13px" fontWeight="600" color="var(--dbl-accent)" mb={2}>
              {t('app.entCountdownLabel')}
            </Text>
            <Text fontSize="14px" color="var(--dbl-secondary)">
              {nearestMeeting?.title || t('app.noMeeting')}
            </Text>
            <Heading fontSize={{ base: '36px', sm: '48px', md: '56px' }} fontWeight="700" fontFamily="mono" my={3} className="tabular-nums">
              {countdownFormatted}
            </Heading>

            {nearestMeeting && (
              <Box p={5} borderRadius="12px" bg="var(--dbl-surface-2)" border="1px solid var(--dbl-border)">
                <Text fontSize="12px" fontWeight="600" color="var(--dbl-muted)" mb={1}>
                  {t('app.oneThingLabel')}
                </Text>
                <Flex justify="space-between" align="center" gap={3}>
                  <Text
                    fontSize="16px"
                    fontWeight="600"
                    textDecoration={nearestMeeting.completed ? 'line-through' : 'none'}
                  >
                    {nearestMeeting.oneThing}
                  </Text>
                  <Button
                    size="sm"
                    borderRadius="8px"
                    bg={nearestMeeting.completed ? 'var(--dbl-accent)' : 'var(--dbl-surface)'}
                    color={nearestMeeting.completed ? 'var(--dbl-accent-fg)' : 'var(--dbl-secondary)'}
                    border="1px solid var(--dbl-border)"
                    onClick={() => toggleMeetingDone(nearestMeeting.id)}
                  >
                    <CheckCircle2 size={16} strokeWidth={1.5} />
                  </Button>
                </Flex>
              </Box>
            )}
          </Box>

          <Box p={6} borderRadius="16px" bg="var(--dbl-surface)" border="1px solid var(--dbl-border)">
            <Heading fontSize="18px" fontWeight="600" mb={4}>
              {t('app.addMeetingTitle')}
            </Heading>
            <Stack gap={4}>
              <Box>
                <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                  {t('app.meetingTitleLabel')}
                </Text>
                <Input
                  value={newMeetingTitle}
                  onChange={(e) => setNewMeetingTitle(e.target.value)}
                  placeholder={t('app.meetingTitlePlaceholder')}
                  borderRadius="10px"
                  borderColor="var(--dbl-border)"
                />
              </Box>
              <Box>
                <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                  {t('app.minutesLeftLabel')}
                </Text>
                <Input
                  type="number"
                  value={newMeetingMin}
                  onChange={(e) => setNewMeetingMin(Number(e.target.value))}
                  borderRadius="10px"
                  borderColor="var(--dbl-border)"
                />
              </Box>
              <Box>
                <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                  {t('app.oneThingInputLabel')}
                </Text>
                <Input
                  value={newOneThing}
                  onChange={(e) => setNewOneThing(e.target.value)}
                  placeholder={t('app.oneThingPlaceholder')}
                  borderRadius="10px"
                  borderColor="var(--dbl-border)"
                />
              </Box>
              <Button
                h="42px"
                borderRadius="10px"
                bg="var(--dbl-accent)"
                color="var(--dbl-accent-fg)"
                fontWeight="500"
                onClick={handleAddMeeting}
              >
                {t('app.addMeetingBtn')}
              </Button>
            </Stack>
          </Box>
        </SimpleGrid>
      )}
    </Container>
  );
}
