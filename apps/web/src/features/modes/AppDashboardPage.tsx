import {
  Badge,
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
import { useSearchParams } from 'react-router-dom';
import { useAppStore } from '../../stores/useAppStore';

type ModeTab = 'game' | 'taxi' | 'enterprise';

const INITIAL_STAGES = [
  { id: 'prep', label: '1단계: 외출 준비 & 소지품 체크', targetMin: 15, badge: '준비 마스터' },
  { id: 'door', label: '2단계: 현관문 나서기 (재진입 금지!)', targetMin: 3, badge: '현관문 탈출자' },
  { id: 'subway', label: '3단계: 지하철/버스 탑승', targetMin: 10, badge: '스피드 승차' },
  { id: 'transfer', label: '4단계: 환승 구간 통과', targetMin: 15, badge: '환승의 신' },
  { id: 'arrive', label: '5단계: 목적지 정시 도착', targetMin: 10, badge: '정시 도착 영웅' }
];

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
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('mode') as ModeTab) || 'game';
  const [activeTab, setActiveTab] = useState<ModeTab>(initialTab);

  // Game Mode State
  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);

  // Ghost Taxi Mode State
  const { homeVars, setHomeVars, meetings, addMeeting, toggleMeetingDone } = useAppStore();
  const [destination, setDestination] = useState('강남역 스파크플러스');
  const [arrivalTimeStr, setArrivalTimeStr] = useState('17:00');
  const [transitMin, setTransitMin] = useState(30);
  const [isFirstVisit, setIsFirstVisit] = useState(true);
  const [taxiActive, setTaxiActive] = useState(false);
  const [taxiSecondsLeft, setTaxiSecondsLeft] = useState(120);
  const [doorVerified, setDoorVerified] = useState(false);

  // Enterprise Mode State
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
  };

  const handleCompleteStage = (stageId: string, badge: string) => {
    if (completedStages.includes(stageId)) return;
    setCompletedStages((prev) => [...prev, stageId]);
    setEarnedBadges((prev) => [...prev, badge]);
  };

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
    <Container maxW="1040px" py={{ base: 8, md: 14 }} px={{ base: 4, md: 6 }}>
      <Stack mb={8}>
        <Heading fontSize={{ base: '2xl', md: '4xl' }} fontWeight="800" letterSpacing="-0.03em">
          Don&apos;t Be Late — Web App MVP
        </Heading>
        <Text fontSize="sm" color="var(--dbl-muted)">
          상황에 맞는 모드를 선택해 지금 바로 지각을 차단하세요.
        </Text>
      </Stack>

      {/* Mode Switcher */}
      <HStack gap={3} mb={8} wrap="wrap">
        <Button
          borderRadius="9999px"
          onClick={() => switchTab('game')}
          bg={activeTab === 'game' ? '#ff9f0a' : 'var(--dbl-surface)'}
          color={activeTab === 'game' ? '#111' : 'var(--dbl-text)'}
          border="1px solid rgba(128,128,128,0.25)"
        >
          <Gamepad2 size={16} style={{ marginRight: '8px' }} />
          게임 모드
        </Button>
        <Button
          borderRadius="9999px"
          onClick={() => switchTab('taxi')}
          bg={activeTab === 'taxi' ? '#0071e3' : 'var(--dbl-surface)'}
          color={activeTab === 'taxi' ? 'white' : 'var(--dbl-text)'}
          border="1px solid rgba(128,128,128,0.25)"
        >
          <Car size={16} style={{ marginRight: '8px' }} />
          고스트 택시 (외출 모드)
        </Button>
        <Button
          borderRadius="9999px"
          onClick={() => switchTab('enterprise')}
          bg={activeTab === 'enterprise' ? '#30d158' : 'var(--dbl-surface)'}
          color={activeTab === 'enterprise' ? '#001f0d' : 'var(--dbl-text)'}
          border="1px solid rgba(128,128,128,0.25)"
        >
          <Timer size={16} style={{ marginRight: '8px' }} />
          엔터프라이즈 (Time Focus)
        </Button>
      </HStack>

      {/* 1. GAME MODE */}
      {activeTab === 'game' && (
        <Box p={{ base: 6, md: 8 }} borderRadius="28px" bg="var(--dbl-surface)" border="1px solid rgba(255,159,10,0.35)">
          <Flex justify="space-between" align="center" wrap="wrap" gap={4} mb={6}>
            <Box>
              <Badge bg="rgba(255,159,10,0.18)" color="#ff9f0a" mb={2}>
                COOKING RUSH GAMIFICATION
              </Badge>
              <Heading size="xl">스테이지를 깨고 정시 도착 뱃지를 모으세요</Heading>
            </Box>
            <Button
              size="sm"
              variant="outline"
              borderRadius="9999px"
              onClick={() => {
                setCompletedStages([]);
                setEarnedBadges([]);
              }}
            >
              스테이지 초기화
            </Button>
          </Flex>

          <Stack gap={3} mb={6}>
            {INITIAL_STAGES.map((stage) => {
              const done = completedStages.includes(stage.id);
              return (
                <Flex
                  key={stage.id}
                  p={4}
                  borderRadius="16px"
                  bg={done ? 'rgba(48, 209, 88, 0.12)' : 'rgba(128, 128, 128, 0.08)'}
                  border="1px solid"
                  borderColor={done ? 'rgba(48, 209, 88, 0.4)' : 'rgba(128,128,128,0.15)'}
                  justify="space-between"
                  align="center"
                  gap={3}
                >
                  <Box>
                    <Text fontWeight="700" fontSize="md">
                      {stage.label}
                    </Text>
                    <Text fontSize="xs" color="var(--dbl-muted)">
                      목표 시간: {stage.targetMin}분 이내 · 보상: [{stage.badge}]
                    </Text>
                  </Box>
                  <Button
                    size="sm"
                    borderRadius="9999px"
                    bg={done ? '#30d158' : '#ff9f0a'}
                    color="#111"
                    fontWeight="700"
                    onClick={() => handleCompleteStage(stage.id, stage.badge)}
                  >
                    {done ? '클리어! ✓' : '완료하기'}
                  </Button>
                </Flex>
              );
            })}
          </Stack>

          <Box p={5} borderRadius="18px" bg="rgba(255,159,10,0.08)">
            <HStack mb={3}>
              <Award size={18} color="#ff9f0a" />
              <Text fontWeight="700" fontSize="sm">
                획득한 뱃지 ({earnedBadges.length}/{INITIAL_STAGES.length})
              </Text>
            </HStack>
            <HStack gap={2} wrap="wrap">
              {earnedBadges.length === 0 ? (
                <Text fontSize="xs" color="var(--dbl-muted)">
                  아직 획득한 뱃지가 없습니다. 첫 스테이지를 완료해보세요!
                </Text>
              ) : (
                earnedBadges.map((b) => (
                  <Badge key={b} px={3} py={1} borderRadius="9999px" bg="#ff9f0a" color="#111" fontWeight="700">
                    🏆 {b}
                  </Badge>
                ))
              )}
            </HStack>
          </Box>
        </Box>
      )}

      {/* 2. GHOST TAXI / LEAVE THE HOUSE MODE */}
      {activeTab === 'taxi' && (
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
          <Box p={7} borderRadius="28px" bg="var(--dbl-surface)" border="1px solid rgba(0,113,227,0.35)">
            <Heading size="lg" mb={4}>
              집 환경 변수 &amp; 약속 설정
            </Heading>
            <Stack gap={4}>
              <Box>
                <Text fontSize="xs" color="var(--dbl-muted)" mb={1}>
                  목적지
                </Text>
                <Input value={destination} onChange={(e) => setDestination(e.target.value)} borderRadius="12px" />
              </Box>
              <HStack gap={3}>
                <Box flex={1}>
                  <Text fontSize="xs" color="var(--dbl-muted)" mb={1}>
                    도착 목표 시각 (HH:MM)
                  </Text>
                  <Input
                    type="time"
                    value={arrivalTimeStr}
                    onChange={(e) => setArrivalTimeStr(e.target.value)}
                    borderRadius="12px"
                  />
                </Box>
                <Box flex={1}>
                  <Text fontSize="xs" color="var(--dbl-muted)" mb={1}>
                    대중교통 이동(분)
                  </Text>
                  <Input
                    type="number"
                    value={transitMin}
                    onChange={(e) => setTransitMin(Number(e.target.value))}
                    borderRadius="12px"
                  />
                </Box>
              </HStack>

              <HStack gap={3}>
                <Box flex={1}>
                  <Text fontSize="xs" color="var(--dbl-muted)" mb={1}>
                    집→역 도보(분)
                  </Text>
                  <Input
                    type="number"
                    value={homeVars.walkToStationMin}
                    onChange={(e) =>
                      setHomeVars({ ...homeVars, walkToStationMin: Number(e.target.value) })
                    }
                    borderRadius="12px"
                  />
                </Box>
                <Box flex={1}>
                  <Text fontSize="xs" color="var(--dbl-muted)" mb={1}>
                    깜빡 재진입 버퍼(분)
                  </Text>
                  <Input
                    type="number"
                    value={homeVars.reentryBufferMin}
                    onChange={(e) =>
                      setHomeVars({ ...homeVars, reentryBufferMin: Number(e.target.value) })
                    }
                    borderRadius="12px"
                  />
                </Box>
              </HStack>

              <HStack gap={2} wrap="wrap">
                <Button
                  size="sm"
                  borderRadius="9999px"
                  variant={homeVars.hasElevator ? 'solid' : 'outline'}
                  bg={homeVars.hasElevator ? '#0071e3' : 'transparent'}
                  color={homeVars.hasElevator ? 'white' : 'inherit'}
                  onClick={() => setHomeVars({ ...homeVars, hasElevator: !homeVars.hasElevator })}
                >
                  엘리베이터 대기 (+3분): {homeVars.hasElevator ? 'ON' : 'OFF'}
                </Button>
                <Button
                  size="sm"
                  borderRadius="9999px"
                  variant={isFirstVisit ? 'solid' : 'outline'}
                  bg={isFirstVisit ? '#bf5af2' : 'transparent'}
                  color={isFirstVisit ? 'white' : 'inherit'}
                  onClick={() => setIsFirstVisit(!isFirstVisit)}
                >
                  초행길 (+12분): {isFirstVisit ? 'ON' : 'OFF'}
                </Button>
              </HStack>
            </Stack>
          </Box>

          <Box
            p={7}
            borderRadius="28px"
            bg="var(--dbl-surface)"
            border="1px solid rgba(128,128,128,0.22)"
            display="flex"
            flexDirection="column"
            justifyContent="space-between"
          >
            <Box>
              <Text fontSize="xs" fontWeight="700" color="#2997ff" letterSpacing="0.06em">
                GHOST TAXI DISPATCH
              </Text>
              <Heading fontSize="5xl" fontWeight="800" my={2} letterSpacing="-0.03em">
                {departure.leaveTimeStr} 출발
              </Heading>
              <Text fontSize="sm" color="var(--dbl-muted)" mb={6}>
                총 여유 버퍼 {departure.totalBufferMin}분 반영 ({destination} 정시 도착)
              </Text>

              {taxiActive && (
                <Box
                  p={5}
                  borderRadius="20px"
                  bg={taxiSecondsLeft === 0 ? 'rgba(255, 69, 58, 0.18)' : 'rgba(0, 113, 227, 0.14)'}
                  border="1px solid"
                  borderColor={taxiSecondsLeft === 0 ? '#ff453a' : '#2997ff'}
                  mb={5}
                >
                  <HStack justify="space-between" mb={2}>
                    <HStack>
                      {taxiSecondsLeft === 0 ? <PhoneCall size={18} color="#ff453a" /> : <BellRing size={18} color="#2997ff" />}
                      <Text fontWeight="700" fontSize="sm">
                        {taxiSecondsLeft === 0
                          ? '📞 가상 택시 기사님 전화 오는 중! 지금 당장 나가세요!'
                          : '🚕 가상 택시가 집 앞에 도착해 대기 중입니다'}
                      </Text>
                    </HStack>
                  </HStack>
                  <Text fontSize="3xl" fontWeight="800" fontFamily="mono">
                    {String(Math.floor(taxiSecondsLeft / 60)).padStart(2, '0')}:
                    {String(taxiSecondsLeft % 60).padStart(2, '0')}
                  </Text>
                </Box>
              )}
            </Box>

            <Stack gap={3}>
              <Button
                h="48px"
                borderRadius="9999px"
                bg="#0071e3"
                color="white"
                fontWeight="700"
                onClick={() => {
                  setTaxiSecondsLeft(10);
                  setTaxiActive(true);
                  setDoorVerified(false);
                }}
              >
                가상 택시 출발 타이머 시작 (10초 데모)
              </Button>
              <Button
                h="46px"
                borderRadius="9999px"
                variant="outline"
                borderColor="#30d158"
                color="#30d158"
                onClick={() => {
                  setTaxiActive(false);
                  setDoorVerified(true);
                }}
              >
                <DoorOpen size={16} style={{ marginRight: '8px' }} />
                {doorVerified ? '현관문 출발 인증 완료! (친구에게 전송됨 ✓)' : '현관문 나서기 인증 & 친구에게 전송'}
              </Button>
            </Stack>
          </Box>
        </SimpleGrid>
      )}

      {/* 3. ENTERPRISE TIME FOCUS MODE */}
      {activeTab === 'enterprise' && (
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
          <Box p={8} borderRadius="28px" bg="var(--dbl-surface)" border="1px solid rgba(48, 209, 88, 0.35)">
            <Badge bg="rgba(48, 209, 88, 0.16)" color="#30d158" mb={3}>
              NEXT MEETING COUNTDOWN
            </Badge>
            <Text fontSize="sm" color="var(--dbl-muted)">
              가장 가까운 회의: {nearestMeeting?.title || '등록된 회의 없음'}
            </Text>
            <Heading fontSize={{ base: '48px', md: '64px' }} fontWeight="800" fontFamily="mono" my={3}>
              {countdownFormatted}
            </Heading>

            {nearestMeeting && (
              <Box p={5} borderRadius="18px" bg="rgba(48, 209, 88, 0.1)" border="1px solid rgba(48, 209, 88, 0.3)">
                <Text fontSize="xs" fontWeight="700" color="#30d158" mb={1}>
                  ONE-THING FOCUS (회의 전까지 끝낼 단 하나의 일)
                </Text>
                <Flex justify="space-between" align="center" gap={3}>
                  <Text
                    fontSize="lg"
                    fontWeight="700"
                    textDecoration={nearestMeeting.completed ? 'line-through' : 'none'}
                  >
                    {nearestMeeting.oneThing}
                  </Text>
                  <Button
                    size="sm"
                    borderRadius="9999px"
                    bg={nearestMeeting.completed ? '#30d158' : 'rgba(128,128,128,0.2)'}
                    color={nearestMeeting.completed ? '#001f0d' : 'inherit'}
                    onClick={() => toggleMeetingDone(nearestMeeting.id)}
                  >
                    <CheckCircle2 size={16} />
                  </Button>
                </Flex>
              </Box>
            )}
          </Box>

          <Box p={8} borderRadius="28px" bg="var(--dbl-surface)" border="1px solid rgba(128,128,128,0.2)">
            <Heading size="lg" mb={4}>
              새 회의 &amp; One-Thing 추가
            </Heading>
            <Stack gap={4}>
              <Box>
                <Text fontSize="xs" color="var(--dbl-muted)" mb={1}>
                  회의 제목
                </Text>
                <Input
                  value={newMeetingTitle}
                  onChange={(e) => setNewMeetingTitle(e.target.value)}
                  placeholder="예: 3시 팀 주간 미팅"
                  borderRadius="12px"
                />
              </Box>
              <Box>
                <Text fontSize="xs" color="var(--dbl-muted)" mb={1}>
                  회의까지 남은 시간 (분)
                </Text>
                <Input
                  type="number"
                  value={newMeetingMin}
                  onChange={(e) => setNewMeetingMin(Number(e.target.value))}
                  borderRadius="12px"
                />
              </Box>
              <Box>
                <Text fontSize="xs" color="var(--dbl-muted)" mb={1}>
                  그때까지 끝낼 딱 한 가지 할 일
                </Text>
                <Input
                  value={newOneThing}
                  onChange={(e) => setNewOneThing(e.target.value)}
                  placeholder="예: 디자인 시안 최종 코멘트 남기기"
                  borderRadius="12px"
                />
              </Box>
              <Button
                h="48px"
                borderRadius="9999px"
                bg="#30d158"
                color="#001f0d"
                fontWeight="700"
                onClick={handleAddMeeting}
              >
                회의 타이머 등록하기
              </Button>
            </Stack>
          </Box>
        </SimpleGrid>
      )}
    </Container>
  );
}
