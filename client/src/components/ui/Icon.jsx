import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BedDouble, Bell, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleDollarSign, ClipboardCheck,
  Clock3, Coffee, CreditCard, DoorOpen, Download, Ellipsis, FileText, Filter, LayoutDashboard,
  LogOut, Menu, MessageSquareText, MoreHorizontal, PackageCheck, Plus, Search, Settings2,
  ShieldCheck, Sparkles, TrendingUp, UserRound, UsersRound, UtensilsCrossed, WalletCards,
  Wrench, X
} from 'lucide-react';

export const icons = {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BedDouble, Bell, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleDollarSign, ClipboardCheck,
  Clock3, Coffee, CreditCard, DoorOpen, Download, Ellipsis, FileText, Filter, LayoutDashboard,
  LogOut, Menu, MessageSquareText, MoreHorizontal, PackageCheck, Plus, Search, Settings2,
  ShieldCheck, Sparkles, TrendingUp, UserRound, UsersRound, UtensilsCrossed, WalletCards,
  Wrench, X
};

export function Icon({ name, size = 18, strokeWidth = 1.8, className = '', ...props }) {
  const Component = icons[name] || Activity;
  return <Component size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" {...props} />;
}
