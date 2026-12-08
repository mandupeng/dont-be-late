import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  ko: {
    translation: {
      brand: "Don't Be Late",
      nav: {
        home: '홈',
        pricing: '요금제',
        enterprise: 'Enterprise',
        app: '웹 앱 체험',
        login: 'Google로 시작하기',
        logout: '로그아웃'
      },
      hero: {
        badge: 'ADHD 타임 매니지먼트의 새로운 기준',
        title1: '우리 앱을 쓰면',
        title2: '늦지 않는다.',
        subtitle:
          '설명서는 필요 없습니다. 현관을 나서는 순간부터 회의 1분 전까지, 당신의 뇌 대신 시간을 설계합니다.',
        ctaPrimary: '지금 무료로 시작하기',
        ctaSecondary: '요금제 & 친구 쿠폰 보기',
        ctaEnterprise: '기업용(Enterprise) 도입'
      },
      hooks: {
        sectionTitle: '왜 자꾸 늦을까요?',
        sectionSub: '의지 부족이 아닙니다. 시간 감각의 해상도 차이입니다.',
        card1Title: '5시에 나가야 하는데 5시 20분도 괜찮아 보일 때',
        card1Desc: '엘리베이터 대기, 깜빡하고 다시 들어가는 5분, 초행길 변수까지 자동으로 계산합니다.',
        card2Title: '지각하는 건 나인데, 스트레스는 친구가 받을 때',
        card2Desc: '매번 늦는 친구에게 생일 선물로 "친구 쿠폰(1·3·12개월)"을 선물하세요.',
        card3Title: '회의가 1시간 30분 남았는데 아무것도 손에 안 잡힐 때',
        card3Desc: '가장 가까운 회의까지 남은 시간 타이머와 딱 1가지 할 일만 남깁니다.'
      },
      modesPreview: {
        title: '당신의 하루를 지키는 3가지 모드',
        gameTitle: '01. 게임 모드 (Cooking Rush)',
        gameDesc: '준비 → 현관 출발 → 지하철 → 환승 → 도착. 쿠킹마마처럼 스테이지를 깨고 뱃지를 모으세요.',
        taxiTitle: '02. 고스트 택시 모드 (Leave the House)',
        taxiDesc: '실제 택시가 집 앞에 도착한 것처럼 카운트다운. 안 내려오면 가상 전화와 강력한 알람이 울립니다.',
        entTitle: '03. 엔터프라이즈 모드 (Time Focus)',
        entDesc: '다음 회의까지 남은 시간을 즉시 타이머로 띄우고, 그 안에 끝낼 단 하나의 목표에 집중합니다.'
      },
      pricing: {
        title: '단순한 요금제. 확실한 시간.',
        subtitle: '개인용 구독부터 지각하는 친구를 위한 선물 쿠폰, 기업용 시트까지.',
        currencyLabel: '통화',
        perMonth: '/월',
        months1: '1개월 이용권',
        months3: '3개월 이용권',
        months12: '1년 이용권',
        popular: 'BEST',
        subscribe: '구독 시작하기',
        giftTitle: '지각하는 친구에게 선물하기 (친구 쿠폰)',
        giftSubtitle: '사랑하는 마음으로 지각 탈출 이용권을 선물하세요. 결제 즉시 선물 코드가 발급됩니다.',
        giftSender: '보내는 사람 이름',
        giftMsg: '응원 메시지 (선택)',
        giftBtn: '선물 쿠폰 코드 발급받기',
        redeemTitle: '선물 코드 등록 (Redeem)',
        redeemPlaceholder: 'DBL-XXXX-XXXX',
        redeemBtn: '코드 적용하기'
      },
      enterprise: {
        badge: 'FOR TEAMS & ENTERPRISE',
        title: '직원의 지각과 집중력,\n기업의 생산성으로 직결됩니다.',
        subtitle:
          'Google 등 글로벌 테크 기업이 선택하는 웰니스·생산성 구독 모델. 게이미피케이션보다 실질적인 Time Focus와 업무 능률 향상에 집중했습니다.',
        feature1Title: '다음 회의 자동 카운트다운',
        feature1Desc: '현재 시각 기준 가장 가까운 회의(예: 13:30 → 15:00)까지 남은 1시간 30분을 즉시 타이머로 전환합니다.',
        feature2Title: 'One-Thing Focus',
        feature2Desc: '할 일 목록이 길어질수록 ADHD는 멈춥니다. 회의 전까지 끝낼 단 하나의 핵심 작업만 기록합니다.',
        feature3Title: '회사 제출용 증빙 자료 원클릭 발급',
        feature3Desc: '기업 복지/소프트웨어 비용 처리를 위한 영수증 및 이용 확인서 PDF를 즉시 다운로드할 수 있습니다.',
        companyInput: '회사명 (증빙 자료 기재용)',
        buySeat: 'Enterprise 시트 결제 & 증빙 발급',
        downloadProof: '회사 제출용 증빙 자료(PDF/인쇄) 다운로드'
      }
    }
  },
  en: {
    translation: {
      brand: "Don't Be Late",
      nav: {
        home: 'Home',
        pricing: 'Pricing',
        enterprise: 'Enterprise',
        app: 'Web App',
        login: 'Continue with Google',
        logout: 'Sign out'
      },
      hero: {
        badge: 'THE NEW STANDARD FOR ADHD TIME MANAGEMENT',
        title1: 'Use our app.',
        title2: 'Never be late.',
        subtitle:
          'No steep learning curve. From stepping out your front door to 1 minute before your meeting, we engineer time for your brain.',
        ctaPrimary: 'Start Free Today',
        ctaSecondary: 'Pricing & Friend Coupons',
        ctaEnterprise: 'For Enterprise'
      },
      hooks: {
        sectionTitle: 'Why are we always running late?',
        sectionSub: "It's not laziness. It's time-blindness resolution.",
        card1Title: 'When 5:20 feels fine even though you must leave at 5:00',
        card1Desc: 'We factor in elevator waits, forgetting keys, and first-visit buffers automatically.',
        card2Title: 'When your friend is always late and you suffer',
        card2Desc: 'Gift a 1, 3, or 12-month Friend Pass out of pure love.',
        card3Title: 'When a meeting is 90 minutes away and you freeze',
        card3Desc: 'Instant countdown to your nearest meeting with just ONE task to finish.'
      },
      modesPreview: {
        title: 'Three modes built for real life',
        gameTitle: '01. Game Mode (Cooking Rush)',
        gameDesc: 'Prep → Door → Subway → Transfer → Arrival. Clear stages like Cooking Mama and earn badges.',
        taxiTitle: '02. Ghost Taxi Mode (Leave the House)',
        taxiDesc: 'Simulates a real taxi waiting downstairs. Miss departure and get a simulated call & lock alarm.',
        entTitle: '03. Enterprise Mode (Time Focus)',
        entDesc: 'Locks onto your next meeting countdown and isolates a single high-impact task.'
      },
      pricing: {
        title: 'Simple pricing. Reclaimed time.',
        subtitle: 'Personal passes, Friend Gift Coupons, and Enterprise seats.',
        currencyLabel: 'Currency',
        perMonth: '/mo',
        months1: '1 Month Pass',
        months3: '3 Months Pass',
        months12: '1 Year Pass',
        popular: 'MOST POPULAR',
        subscribe: 'Get Started',
        giftTitle: 'Gift to a Late Friend (Friend Coupon)',
        giftSubtitle: 'Give the gift of punctuality for their birthday. Instant redeemable code.',
        giftSender: 'Your Name',
        giftMsg: 'Gift Note (Optional)',
        giftBtn: 'Generate Gift Code',
        redeemTitle: 'Redeem Gift Code',
        redeemPlaceholder: 'DBL-XXXX-XXXX',
        redeemBtn: 'Redeem'
      },
      enterprise: {
        badge: 'FOR TEAMS & ENTERPRISE',
        title: 'Time Focus for ADHD talent.\nMeasurable output for teams.',
        subtitle:
          'Built for modern companies investing in employee productivity. Less noise, zero gamification clutter, pure execution.',
        feature1Title: 'Nearest Meeting Countdown',
        feature1Desc: 'Automatically turns the gap until your next meeting into a calm, visible focus timer.',
        feature2Title: 'One-Thing Focus',
        feature2Desc: 'Long todo lists cause paralysis. Commit to exactly one deliverable before the next call.',
        feature3Title: 'Instant Reimbursement Proof PDF',
        feature3Desc: 'Download company-ready receipts and usage certificates for HR/expense reimbursement.',
        companyInput: 'Company Name (for receipt)',
        buySeat: 'Activate Enterprise & Generate Proof',
        downloadProof: 'Download Company Proof (PDF / Print)'
      }
    }
  },
  ja: {
    translation: {
      brand: "Don't Be Late",
      nav: {
        home: 'ホーム',
        pricing: '料金プラン',
        enterprise: '法人向け',
        app: 'Webアプリ',
        login: 'Googleで始める',
        logout: 'ログアウト'
      },
      hero: {
        badge: 'ADHDのための新しい時間管理',
        title1: 'このアプリを使えば、',
        title2: '遅刻しない。',
        subtitle:
          '難しい設定は不要。玄関を出る瞬間から会議1分前まで、あなたの脳に代わって時間を設計します。',
        ctaPrimary: '無料で始める',
        ctaSecondary: '料金・ギフトクーポン',
        ctaEnterprise: '法人プラン (Enterprise)'
      },
      hooks: {
        sectionTitle: 'なぜ遅刻してしまうのか？',
        sectionSub: '意志の問題ではなく、時間感覚の解像度の違いです。',
        card1Title: '17時に出るべきなのに17時20分でも大丈夫に思える時',
        card1Desc: 'エレベーター待ち、忘れ物、初めての場所のバッファまで自動計算します。',
        card2Title: 'いつも遅刻する友達に困っている時',
        card2Desc: '誕生日プレゼントに1・3・12ヶ月クーポンを贈りましょう。',
        card3Title: '次の会議まで1時間30分あって手が止まる時',
        card3Desc: '直近の会議までのカウントダウンと「たった1つのタスク」だけを表示します。'
      },
      modesPreview: {
        title: '毎日を守る3つのモード',
        gameTitle: '01. ゲームモード',
        gameDesc: '準備→玄関→電車→乗換→到着。ステージをクリアしてバッジを獲得。',
        taxiTitle: '02. ゴーストタクシーモード',
        taxiDesc: '仮想タクシーが到着したようにカウントダウン。出ないと電話アラームが作動。',
        entTitle: '03. エンタープライズモード',
        entDesc: '次の会議までの残り時間タイマーとOne-Thing Focusで業務効率を最大化。'
      },
      pricing: {
        title: 'シンプルな料金。確実な時間。',
        subtitle: '個人プラン、友達へのギフトクーポン、法人シートまで。',
        currencyLabel: '通貨',
        perMonth: '/月',
        months1: '1ヶ月プラン',
        months3: '3ヶ月プラン',
        months12: '1年プラン',
        popular: '人気',
        subscribe: '申し込む',
        giftTitle: '遅刻しがちな友達に贈る (ギフトクーポン)',
        giftSubtitle: '愛情を込めて時間管理パスをプレゼント。即時コード発行。',
        giftSender: '送り主の名前',
        giftMsg: 'メッセージ (任意)',
        giftBtn: 'ギフトコードを発行',
        redeemTitle: 'ギフトコード登録',
        redeemPlaceholder: 'DBL-XXXX-XXXX',
        redeemBtn: '適用する'
      },
      enterprise: {
        badge: 'FOR TEAMS & ENTERPRISE',
        title: '社員のタイムフォーカスが、\nチームの生産性を変える。',
        subtitle:
          'グローバル企業水準の生産性サポート。ゲーム要素を抑え、会議タイマーと集中タスクに特化。',
        feature1Title: '直近の会議カウントダウン',
        feature1Desc: '次の会議までの残り時間を即座にタイマー化します。',
        feature2Title: 'One-Thing Focus',
        feature2Desc: '会議までに終わらせるべき「たった1つのこと」に集中。',
        feature3Title: '会社提出用の領収書・利用証明書PDF',
        feature3Desc: '経費精算にそのまま使える証明書をワンクリックで出力。',
        companyInput: '会社名（証明書記載用）',
        buySeat: '法人シート決済＆証明書発行',
        downloadProof: '会社提出用証明書 (PDF/印刷)'
      }
    }
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'ko',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

export default i18n;
