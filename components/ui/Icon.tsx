"use client";

import type { ComponentType } from "react";
import {
  Hammer, Brain, Compass, Handshake, Github, Linkedin, Twitter, Mail,
  Code2, Sparkles, Layers, TrendingUp, Trophy, Rocket, PackageCheck,
  BadgeCheck, Users, Mic, Newspaper, UserRound, FolderKanban, Route,
  Briefcase, Wrench, Images, ExternalLink, Heart, MessageCircle, Share2,
  Bookmark, MapPin, ArrowRight, ArrowLeft, X, Sun, Moon, Home, Send,
  Clock, CheckCircle2, Circle, Dot, Play, FileText, Camera, Award,
  GraduationCap, Lightbulb, Megaphone, PartyPopper, Zap, Star, Menu,
  ChevronRight, Copy, Check, Quote, Filter, Calendar, Link2, Eye,
  Presentation, Video, Image as ImageIcon,
  Globe, MessagesSquare, LogIn, LogOut, Inbox, Loader2, ShieldCheck, Trash2, RefreshCw,
} from "lucide-react";

/**
 * The props every icon here honours.
 *
 * Deliberately narrower than lucide's own `LucideProps`: it is the widest shape
 * this component actually passes down, and typing the map this way lets a
 * hand-drawn icon sit beside the lucide ones with no cast. Every `LucideIcon`
 * is assignable to it.
 */
type IconComponent = ComponentType<{
  className?: string;
  size?: number;
  strokeWidth?: number;
  /** lucide does not set this itself, and these icons are all decorative. */
  "aria-hidden"?: boolean;
}>;

/**
 * lucide ships no WhatsApp icon — the set excludes third-party brand logos, and
 * the two brands it does carry (GitHub, LinkedIn) predate that policy. So the
 * glyph lives here.
 *
 * Unlike its neighbours this is a *filled* logo rather than a stroked outline,
 * so it ignores `strokeWidth` and paints with `fill="currentColor"`. At the
 * 16–18px this project uses it reads correctly next to the stroked icons.
 */
function WhatsApp({ className, size = 18 }: { className?: string; size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.293-.347.44-.52.146-.174.194-.298.293-.497.099-.198.05-.371-.05-.52-.099-.148-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

const MAP: Record<string, IconComponent> = {
  Hammer, Brain, Compass, Handshake, Github, Linkedin, Twitter, Mail,
  Code2, Sparkles, Layers, TrendingUp, Trophy, Rocket, PackageCheck,
  BadgeCheck, Users, Mic, Newspaper, UserRound, FolderKanban, Route,
  Briefcase, Wrench, Images, ExternalLink, Heart, MessageCircle, Share2,
  Bookmark, MapPin, ArrowRight, ArrowLeft, X, Sun, Moon, Home, Send,
  Clock, CheckCircle2, Circle, Dot, Play, FileText, Camera, Award,
  GraduationCap, Lightbulb, Megaphone, PartyPopper, Zap, Star, Menu,
  ChevronRight, Copy, Check, Quote, Filter, Calendar, Link2, Eye,
  Presentation, Video, ImageIcon,
  Globe, MessagesSquare, LogIn, LogOut, Inbox, Loader2, ShieldCheck, Trash2, RefreshCw,
  WhatsApp,
};

interface IconProps {
  name: string;
  className?: string;
  size?: number;
  strokeWidth?: number;
}

/**
 * Every name this component can render, sorted for display.
 *
 * The `/me` editor offers these as suggestions and warns when a name isn't one
 * of them — otherwise a typo silently degrades to a neutral dot on the live site.
 */
export const ICON_NAMES: readonly string[] = Object.keys(MAP).sort();

export function isKnownIcon(name: string): boolean {
  return name in MAP;
}

/** Renders an icon by name. Falls back to a neutral dot if unknown. */
export function Icon({ name, className, size = 18, strokeWidth = 2 }: IconProps) {
  const Cmp = MAP[name] ?? Dot;
  return <Cmp className={className} size={size} strokeWidth={strokeWidth} aria-hidden />;
}
