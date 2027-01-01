import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bell,
  Bold,
  BookOpen,
  Calendar,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleQuestionMark,
  Clock,
  Code,
  Copy,
  DoorOpen,
  Ellipsis,
  ExternalLink,
  Flag,
  Globe,
  Heading,
  House,
  Inbox,
  Info,
  Italic,
  KeyRound,
  Laptop,
  Link,
  List,
  ListFilter,
  ListOrdered,
  Mail,
  MailOpen,
  MailWarning,
  Menu,
  MessageCircle,
  Mic,
  Minus,
  NotebookPen,
  Palette,
  PanelLeft,
  Paperclip,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Sunrise,
  Ticket,
  Trash2,
  TriangleAlert,
  Undo2,
  Usb,
  User,
  Users,
  Video,
  X,
  Zap,
} from 'lucide-react'
import type { ReactElement } from 'react'
import { Icon, type IconProps } from './icon.tsx'

export type { IconProps }

/*
 * minerva-ui-lib/icons (spec 6.5). Every icon here is from Lucide; the owner's own may join them.
 * Each one is a named export, so an app ships only the icons it imports. To add one, add it here and
 * to THIRD-PARTY-NOTICES.md. No padlock, shield or owl (DESIGN.md, Pictures).
 */

/** Back to the page before. */
export function ArrowLeftIcon(props: IconProps): ReactElement {
  return <Icon drawing={ArrowLeft} along {...props} />
}

/** On to the next page or step. */
export function ArrowRightIcon(props: IconProps): ReactElement {
  return <Icon drawing={ArrowRight} along {...props} />
}

/** Notifications. */
export function BellIcon(props: IconProps): ReactElement {
  return <Icon drawing={Bell} {...props} />
}

/** Bold text. */
export function BoldIcon(props: IconProps): ReactElement {
  return <Icon drawing={Bold} {...props} />
}

/** Lessons and security terms. */
export function BookOpenIcon(props: IconProps): ReactElement {
  return <Icon drawing={BookOpen} {...props} />
}

/** A date or a period. */
export function CalendarIcon(props: IconProps): ReactElement {
  return <Icon drawing={Calendar} {...props} />
}

/** Done, or chosen. */
export function CheckIcon(props: IconProps): ReactElement {
  return <Icon drawing={Check} {...props} />
}

/** Opens something below. */
export function ChevronDownIcon(props: IconProps): ReactElement {
  return <Icon drawing={ChevronDown} {...props} />
}

/** The previous one. */
export function ChevronLeftIcon(props: IconProps): ReactElement {
  return <Icon drawing={ChevronLeft} along {...props} />
}

/** The next one. */
export function ChevronRightIcon(props: IconProps): ReactElement {
  return <Icon drawing={ChevronRight} along {...props} />
}

/** Something failed. */
export function CircleAlertIcon(props: IconProps): ReactElement {
  return <Icon drawing={CircleAlert} {...props} />
}

/** Help. */
export function CircleQuestionMarkIcon(props: IconProps): ReactElement {
  return <Icon drawing={CircleQuestionMark} {...props} />
}

/** A time, or waiting. */
export function ClockIcon(props: IconProps): ReactElement {
  return <Icon drawing={Clock} {...props} />
}

/** Code inside text. */
export function CodeIcon(props: IconProps): ReactElement {
  return <Icon drawing={Code} {...props} />
}

/** Copies something. */
export function CopyIcon(props: IconProps): ReactElement {
  return <Icon drawing={Copy} {...props} />
}

/** The topic tailgating. */
export function DoorOpenIcon(props: IconProps): ReactElement {
  return <Icon drawing={DoorOpen} {...props} />
}

/** More actions. */
export function EllipsisIcon(props: IconProps): ReactElement {
  return <Icon drawing={Ellipsis} {...props} />
}

/** Leaves Minerva. */
export function ExternalLinkIcon(props: IconProps): ReactElement {
  return <Icon drawing={ExternalLink} {...props} />
}

/** Reports something. */
export function FlagIcon(props: IconProps): ReactElement {
  return <Icon drawing={Flag} {...props} />
}

/** The topic safe browsing, and languages. */
export function GlobeIcon(props: IconProps): ReactElement {
  return <Icon drawing={Globe} {...props} />
}

/** A heading. */
export function HeadingIcon(props: IconProps): ReactElement {
  return <Icon drawing={Heading} {...props} />
}

/** An inbox, or an empty list. */
export function InboxIcon(props: IconProps): ReactElement {
  return <Icon drawing={Inbox} {...props} />
}

/** A note. */
export function InfoIcon(props: IconProps): ReactElement {
  return <Icon drawing={Info} {...props} />
}

/** Italic text. */
export function ItalicIcon(props: IconProps): ReactElement {
  return <Icon drawing={Italic} {...props} />
}

/** The topic passwords. */
export function KeyRoundIcon(props: IconProps): ReactElement {
  return <Icon drawing={KeyRound} {...props} />
}

/** A device, such as a computer or a phone. */
export function LaptopIcon(props: IconProps): ReactElement {
  return <Icon drawing={Laptop} {...props} />
}

/** An address. */
export function LinkIcon(props: IconProps): ReactElement {
  return <Icon drawing={Link} {...props} />
}

/** A list with bullets. */
export function ListIcon(props: IconProps): ReactElement {
  return <Icon drawing={List} {...props} />
}

/** Filters a list. */
export function ListFilterIcon(props: IconProps): ReactElement {
  return <Icon drawing={ListFilter} {...props} />
}

/** A numbered list. */
export function ListOrderedIcon(props: IconProps): ReactElement {
  return <Icon drawing={ListOrdered} {...props} />
}

/** An email. */
export function MailIcon(props: IconProps): ReactElement {
  return <Icon drawing={Mail} {...props} />
}

/** An email that was read or released. */
export function MailOpenIcon(props: IconProps): ReactElement {
  return <Icon drawing={MailOpen} {...props} />
}

/** The topic phishing. */
export function MailWarningIcon(props: IconProps): ReactElement {
  return <Icon drawing={MailWarning} {...props} />
}

/** Opens the navigation on a phone. */
export function MenuIcon(props: IconProps): ReactElement {
  return <Icon drawing={Menu} {...props} />
}

/** Graphics, drawing and media. */
export function PaletteIcon(props: IconProps): ReactElement {
  return <Icon drawing={Palette} {...props} />
}

/** An attachment. */
export function PaperclipIcon(props: IconProps): ReactElement {
  return <Icon drawing={Paperclip} {...props} />
}

/** Changes something. */
export function PencilIcon(props: IconProps): ReactElement {
  return <Icon drawing={Pencil} {...props} />
}

/** Adds something. */
export function PlusIcon(props: IconProps): ReactElement {
  return <Icon drawing={Plus} {...props} />
}

/** Loads again. */
export function RefreshCwIcon(props: IconProps): ReactElement {
  return <Icon drawing={RefreshCw} {...props} />
}

/** Searches. */
export function SearchIcon(props: IconProps): ReactElement {
  return <Icon drawing={Search} {...props} />
}

/** Settings. */
export function SettingsIcon(props: IconProps): ReactElement {
  return <Icon drawing={Settings} {...props} />
}

/** Deletes something. */
export function TrashIcon(props: IconProps): ReactElement {
  return <Icon drawing={Trash2} {...props} />
}

/** Takes an action back. */
export function UndoIcon(props: IconProps): ReactElement {
  return <Icon drawing={Undo2} {...props} />
}

/** The topic USB sticks. */
export function UsbIcon(props: IconProps): ReactElement {
  return <Icon drawing={Usb} {...props} />
}

/** One person. */
export function UserIcon(props: IconProps): ReactElement {
  return <Icon drawing={User} {...props} />
}

/** A team. */
export function UsersIcon(props: IconProps): ReactElement {
  return <Icon drawing={Users} {...props} />
}

/** Closes or clears. */
export function XIcon(props: IconProps): ReactElement {
  return <Icon drawing={X} {...props} />
}

/** Sends what was written. */
export function ArrowUpIcon(props: IconProps): ReactElement {
  return <Icon drawing={ArrowUp} {...props} />
}

/** Figures and analytics. */
export function ChartColumnIcon(props: IconProps): ReactElement {
  return <Icon drawing={ChartColumn} {...props} />
}

/** Done, or looked up. */
export function CircleCheckIcon(props: IconProps): ReactElement {
  return <Icon drawing={CircleCheck} {...props} />
}

/** A message. */
export function MessageCircleIcon(props: IconProps): ReactElement {
  return <Icon drawing={MessageCircle} {...props} />
}

/** Speak instead of typing. */
export function MicIcon(props: IconProps): ReactElement {
  return <Icon drawing={Mic} {...props} />
}

/** Makes a panel small. */
export function MinusIcon(props: IconProps): ReactElement {
  return <Icon drawing={Minus} {...props} />
}

/** Notes. */
export function NotebookPenIcon(props: IconProps): ReactElement {
  return <Icon drawing={NotebookPen} {...props} />
}

/** Opens and collapses the sidebar. */
export function PanelLeftIcon(props: IconProps): ReactElement {
  return <Icon drawing={PanelLeft} along {...props} />
}

/** The assistant. */
export function SparklesIcon(props: IconProps): ReactElement {
  return <Icon drawing={Sparkles} {...props} />
}

/** Today. */
export function SunriseIcon(props: IconProps): ReactElement {
  return <Icon drawing={Sunrise} {...props} />
}

/** An event. */
export function TicketIcon(props: IconProps): ReactElement {
  return <Icon drawing={Ticket} {...props} />
}

/** A video call. */
export function VideoIcon(props: IconProps): ReactElement {
  return <Icon drawing={Video} {...props} />
}

/** What starts a workflow. */
export function ZapIcon(props: IconProps): ReactElement {
  return <Icon drawing={Zap} {...props} />
}

/** The start page. */
export function HouseIcon(props: IconProps): ReactElement {
  return <Icon drawing={House} {...props} />
}

/** Something to be careful about. */
export function TriangleAlertIcon(props: IconProps): ReactElement {
  return <Icon drawing={TriangleAlert} {...props} />
}
