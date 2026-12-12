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
import { useSearchParams } from 'react-router-dom';
import { trackEvent } from '../../lib/analytics';
import { useAppStore } from '../../stores/useAppStore';

type ModeTab = 'game' | 'taxi' | 'enterprise';

const INITIAL_STAGES = [
  { id: 'prep', label: '1단계: 외출 준비 및 소지품 확인', targetMin: 15, badge: '준비 마스터' },
  { id: 'door', label: '2단계: 현관문 나서기 (재진입 금지)', targetMin: 3, badge: '현관문 통과' },
  { id: 'subway', label: '3단계: 지하철·버스 탑승', targetMin: 10, badge: '정시 승차' },
  { id: 'transfer', label: '4단계: 환승 구간 통과', targetMin: 15, badge: '환승 완료' },
  { id: 'arrive', label: '5단계: 목적지 도착', targetMin: 10, badge: '정시 도착' }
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

  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);

  const { homeVars, setHomeVars, meetings, addMeeting, toggleMeetingDone } = useAppStore();
  const [destination, setDestination] = useState('강남역 스파크플러스');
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
    <Container maxW="1120px" py={{ base: 8, md: 14 }} px={{ base: 4, md: 8 }}>
      <Flex justify="space-between" align={{ md: 'flex-end' }} direction={{ base: 'column', md: 'row' }} gap={4} mb={8}>
        <Box>
          <Heading fontSize={{ base: '24px', md: '32px' }} fontWeight="700" letterSpacing="-0.02em">
            시간 관리 워크스페이스
          </Heading>
          <Text fontSize="14px" color="var(--dbl-muted)" mt={1}>
            상황에 맞는 모드를 선택해 출발과 집중을 관리합니다.
          </Text>
        </Box>

        <HStack gap={2} wrap="wrap">
          {[
            { id: 'game' as ModeTab, label: '게임 모드', icon: <Gamepad2 size={15} strokeWidth={1.5} /> },
            { id: 'taxi' as ModeTab, label: '고스트 택시', icon: <Car size={15} strokeWidth={1.5} /> },
            { id: 'enterprise' as ModeTab, label: '엔터프라이즈', icon: <Timer size={15} strokeWidth={1.5} /> }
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

      {/* 1. GAME MODE */}
      {activeTab === 'game' && (
        <Box p={{ base: 6, md: 8 }} borderRadius="16px" bg="var(--dbl-surface)" border="1px solid var(--dbl-border)">
          <Flex justify="space-between" align="center" wrap="wrap" gap={4} mb={6}>
            <Box>
              <Text fontSize="13px" fontWeight="600" color="var(--dbl-accent)" mb={1}>
                게임 모드 · 단계별 미션
              </Text>
              <Heading fontSize="22px" fontWeight="600">
                외출부터 도착까지 5단계를 차례로 완료하세요
              </Heading>
            </Box>
            <Button
              size="sm"
              variant="outline"
              borderRadius="8px"
              borderColor="var(--dbl-border)"
              onClick={() => {
                setCompletedStages([]);
                setEarnedBadges([]);
              }}
            >
              초기화
            </Button>
          </Flex>

          <Stack gap={2.5} mb={6}>
            {INITIAL_STAGES.map((stage) => {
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
                      목표 {stage.targetMin}분 이내 · 보상: {stage.badge}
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
                    onClick={() => handleCompleteStage(stage.id, stage.badge)}
                  >
                    {done ? '완료' : '완료하기'}
                  </Button>
                </Flex>
              );
            })}
          </Stack>

          <Box p={5} borderRadius="12px" bg="var(--dbl-surface-2)">
            <HStack mb={3} gap={2}>
              <Award size={16} strokeWidth={1.5} color="var(--dbl-secondary)" />
              <Text fontWeight="600" fontSize="14px" className="tabular-nums">
                획득한 뱃지 ({earnedBadges.length}/{INITIAL_STAGES.length})
              </Text>
            </HStack>
            <HStack gap={2} wrap="wrap">
              {earnedBadges.length === 0 ? (
                <Text fontSize="13px" color="var(--dbl-muted)">
                  첫 단계를 완료하면 뱃지가 기록됩니다.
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

      {/* 2. GHOST TAXI / LEAVE THE HOUSE MODE */}
      {activeTab === 'taxi' && (
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
          <Box p={6} borderRadius="16px" bg="var(--dbl-surface)" border="1px solid var(--dbl-border)">
            <Heading fontSize="18px" fontWeight="600" mb={4}>
              집 환경 변수 및 약속 설정
            </Heading>
            <Stack gap={4}>
              <Box>
                <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                  목적지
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
                    도착 목표 시각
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
                    이동 시간(분)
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
                    집에서 역 도보(분)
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
                    깜빡 재진입 버퍼(분)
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
                  엘리베이터 대기 (+3분): {homeVars.hasElevator ? '사용' : '미사용'}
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
                  초행길 (+12분): {isFirstVisit ? '포함' : '제외'}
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
                권장 현관문 출발 시각
              </Text>
              <Heading fontSize={{ base: '32px', sm: '42px' }} fontWeight="700" my={2} letterSpacing="-0.02em" className="tabular-nums">
                {departure.leaveTimeStr} 출발
              </Heading>
              <Text fontSize="14px" color="var(--dbl-muted)" mb={6} className="tabular-nums">
                총 여유 버퍼 {departure.totalBufferMin}분 반영 ({destination})
              </Text>

              {taxiActive && (
                <Box
                  p={5}
                  borderRadius="12px"
                  bg="var(--dbl-surface-2)"
                  border="1px solid"
                  borderColor={taxiSecondsLeft === 0 ? '#e5484d' : 'var(--dbl-accent)'}
                  mb={5}
                >
                  <HStack gap={2} mb={2}>
                    {taxiSecondsLeft === 0 ? (
                      <PhoneCall size={16} strokeWidth={1.5} color="#e5484d" />
                    ) : (
                      <BellRing size={16} strokeWidth={1.5} color="var(--dbl-accent)" />
                    )}
                    <Text fontWeight="600" fontSize="14px">
                      {taxiSecondsLeft === 0
                        ? '가상 택시 호출 알림: 지금 출발하세요'
                        : '가상 택시가 집 앞에 도착해 대기 중입니다'}
                    </Text>
                  </HStack>
                  <Text fontSize="28px" fontWeight="700" fontFamily="mono" className="tabular-nums">
                    {String(Math.floor(taxiSecondsLeft / 60)).padStart(2, '0')}:
                    {String(taxiSecondsLeft % 60).padStart(2, '0')}
                  </Text>
                </Box>
              )}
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
                가상 택시 출발 타이머 시작 (10초 데모)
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
                <DoorOpen size={16} strokeWidth={1.5} style={{ marginRight: '8px' }} />
                {doorVerified ? '현관문 출발 인증 완료 (친구에게 전송됨)' : '현관문 나서기 인증 및 친구 전송'}
              </Button>
            </Stack>
          </Box>
        </SimpleGrid>
      )}

      {/* 3. ENTERPRISE TIME FOCUS MODE */}
      {activeTab === 'enterprise' && (
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
          <Box p={6} borderRadius="16px" bg="var(--dbl-surface)" border="1px solid var(--dbl-border)">
            <Text fontSize="13px" fontWeight="600" color="var(--dbl-accent)" mb={2}>
              다음 회의 카운트다운
            </Text>
            <Text fontSize="14px" color="var(--dbl-secondary)">
              {nearestMeeting?.title || '등록된 회의 없음'}
            </Text>
            <Heading fontSize={{ base: '36px', sm: '48px', md: '56px' }} fontWeight="700" fontFamily="mono" my={3} className="tabular-nums">
              {countdownFormatted}
            </Heading>

            {nearestMeeting && (
              <Box p={5} borderRadius="12px" bg="var(--dbl-surface-2)" border="1px solid var(--dbl-border)">
                <Text fontSize="12px" fontWeight="600" color="var(--dbl-muted)" mb={1}>
                  회의 전까지 끝낼 단 하나의 작업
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
                    flexShrink={0}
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
              새 회의 및 One-Thing 등록
            </Heading>
            <Stack gap={4}>
              <Box>
                <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                  회의 제목
                </Text>
                <Input
                  value={newMeetingTitle}
                  onChange={(e) => setNewMeetingTitle(e.target.value)}
                  placeholder="예: 3시 팀 주간 미팅"
                  borderRadius="10px"
                  borderColor="var(--dbl-border)"
                />
              </Box>
              <Box>
                <Text fontSize="13px" color="var(--dbl-secondary)" mb={1}>
                  회의까지 남은 시간 (분)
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
                  그때까지 끝낼 딱 한 가지 할 일
                </Text>
                <Input
                  value={newOneThing}
                  onChange={(e) => setNewOneThing(e.target.value)}
                  placeholder="예: 디자인 시안 최종 코멘트 남기기"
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
                회의 타이머 등록하기
              </Button>
            </Stack>
          </Box>
        </SimpleGrid>
      )}
    </Container>
  );
}
