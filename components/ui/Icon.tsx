"use client";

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
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  Hammer, Brain, Compass, Handshake, Github, Linkedin, Twitter, Mail,
  Code2, Sparkles, Layers, TrendingUp, Trophy, Rocket, PackageCheck,
  BadgeCheck, Users, Mic, Newspaper, UserRound, FolderKanban, Route,
  Briefcase, Wrench, Images, ExternalLink, Heart, MessageCircle, Share2,
  Bookmark, MapPin, ArrowRight, ArrowLeft, X, Sun, Moon, Home, Send,
  Clock, CheckCircle2, Circle, Dot, Play, FileText, Camera, Award,
  GraduationCap, Lightbulb, Megaphone, PartyPopper, Zap, Star, Menu,
  ChevronRight, Copy, Check, Quote, Filter, Calendar, Link2, Eye,
  Presentation, Video, ImageIcon,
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

/** Renders a lucide icon by name. Falls back to a neutral dot if unknown. */
export function Icon({ name, className, size = 18, strokeWidth = 2 }: IconProps) {
  const Cmp = MAP[name] ?? Dot;
  return <Cmp className={className} size={size} strokeWidth={strokeWidth} aria-hidden />;
}
