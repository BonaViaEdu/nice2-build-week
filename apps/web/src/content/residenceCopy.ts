import livingRoom from "../assets/rooms/living-room-v2.webp";
import study from "../assets/rooms/study-v2.webp";
import bedroom from "../assets/rooms/bedroom-v2.webp";
import kitchen from "../assets/rooms/kitchen-v2.webp";
import archiveRoom from "../assets/rooms/archive-room-v2.webp";
import type { View } from "../types";

export type RoomDefinition = {
  room: string;
  functionName: string;
  icon: string;
  navLabel: string;
  headerTitle: string;
  headerSubtitle: string;
  mastheadTitle: string;
  mastheadSubtitle: string;
  image: string;
  desktopFocus: string;
  mobileFocus: string;
};

export const roomOrder: View[] = ["home", "review", "records", "sources", "governance"];

export const roomConfig: Record<View, RoomDefinition> = {
  home: {
    room: "客厅",
    functionName: "总览",
    icon: "⌂",
    navLabel: "客厅 · 总览",
    headerTitle: "欢迎回家，阿丽娜",
    headerSubtitle: "这里保存对你的理解，也保存每一次理解是如何形成的。",
    mastheadTitle: "欢迎回家，阿丽娜",
    mastheadSubtitle: "这是你的数字分身之家。每一次理解、每一个细节，都在这里被核对、保存与演化。",
    image: livingRoom,
    desktopFocus: "54% 54%",
    mobileFocus: "62% 52%",
  },
  review: {
    room: "书房",
    functionName: "审核中心",
    icon: "▤",
    navLabel: "书房 · 审核中心",
    headerTitle: "今天需要你判断的事",
    headerSubtitle: "每一项理解，都要经过来源、证据、变化与影响的核对。",
    mastheadTitle: "今天需要你判断的事",
    mastheadSubtitle: "系统提出理解，你决定它是否足以成为人格档案的一部分。",
    image: study,
    desktopFocus: "54% 50%",
    mobileFocus: "64% 52%",
  },
  records: {
    room: "卧室",
    functionName: "人格档案",
    icon: "◇",
    navLabel: "卧室 · 人格档案",
    headerTitle: "真实的你，理想的你",
    headerSubtitle: "这不是一份标签，而是一张会随时间修订的自我地图。",
    mastheadTitle: "真实的你，理想的你",
    mastheadSubtitle: "现实中的选择与长期想成为的人，在这里被分别理解，而不是被强行合并。",
    image: bedroom,
    desktopFocus: "55% 52%",
    mobileFocus: "64% 52%",
  },
  sources: {
    room: "厨房",
    functionName: "资料来源",
    icon: "▣",
    navLabel: "厨房 · 资料来源",
    headerTitle: "一切理解，都从原始资料开始",
    headerSubtitle: "原始转录、校正版本、文件与引用片段，都在这里保留来处。",
    mastheadTitle: "一切理解，都从原始资料开始",
    mastheadSubtitle: "在这里核对保真度、来源哈希、片段位置和它们被怎样引用。",
    image: kitchen,
    desktopFocus: "56% 52%",
    mobileFocus: "63% 52%",
  },
  governance: {
    room: "保管室",
    functionName: "治理与审计",
    icon: "◎",
    navLabel: "保管室 · 治理与审计",
    headerTitle: "被保存，也被守护",
    headerSubtitle: "权限、版本、备份、恢复与审计，每一步都留下清楚痕迹。",
    mastheadTitle: "被保存，也被守护",
    mastheadSubtitle: "每一次正式操作都有记录；任何重要异常都不会被住宅视觉隐藏。",
    image: archiveRoom,
    desktopFocus: "58% 50%",
    mobileFocus: "68% 52%",
  },
};

export const residenceCopy = {
  brandDescriptor: "私人住宅",
  localMode: "本机模式",
  localModeDetail: "无付费模型接口 · 由你确认",
  footerPromise: "每一条记录都有来源，每一次更新都可回溯，每一个决定都由你掌控。",
  footerMode: "阿丽娜控制台 · 本机优先 · 全程可审计",
  home: {
    cta: "进入今日审核",
    judgmentTitle: "今天需要你判断的事",
    judgmentEmptyTitle: "现在没有需要你判断的内容",
    judgmentEmptyBody: "第一次会话导入后，新的理解会在书房等你核对。",
    selfTitle: "真实的你，理想的你",
    selfBody: "两个模型共享同一段人生，却可以给出不同的提醒。它们只会在证据足够、并经你确认后逐渐成形。",
    selfEmptyBody: "第一次会话审核后，这里会出现两个初步轮廓：现实中的你，以及更符合长期目标的你。",
    contradictionTitle: "矛盾与演化",
    contradictionBody: "矛盾不是错误，而是理解的入口。更多会话之后，这里会记录观点的分叉、变化与形成条件。",
    recentTitle: "最近的变化",
    recentBody: "只显示系统中真实存在的来源、候选更新与审计事件。",
    roomsTitle: "你的房间",
    roomsBody: "不同空间承担不同工作；住宅隐喻不会遮住真实功能。",
    quietTitle: "系统安静运行中",
    quietBody: "备份、恢复和审计状态保持可见；没有数据时，系统不会制造活动或人格进度。",
  },
  review: {
    source: "它读到了什么",
    interpretation: "它建议如何理解",
    reason: "为什么",
    impact: "会影响哪里",
    decision: "你的决定",
    emptyTitle: "书房很安静",
    emptyBody: "导入新资料后，候选理解会在这里等待你。",
  },
  records: {
    realTitle: "现实中的我",
    realBody: "保存现实中的判断、习惯、局限与条件，不为了显得完美而美化。",
    idealTitle: "理想状态下的我",
    idealBody: "依据你确认的原则与长期目标，呈现更符合最佳状态的选择。",
    contradictionTitle: "矛盾与演化",
    contradictionBody: "两种观点可以同时存在；只有明确确认后，系统才会更新当前默认理解。",
    emptyTitle: "目前还没有经你确认的人格记录",
    emptyBody: "完成第一次基线会话审核后，这里才会出现初步轮廓。",
  },
  sources: {
    emptyTitle: "还没有资料进入这里",
    emptyBody: "完成第一次会话后，把未经润色的原始文字稿导入即可。",
  },
} as const;
