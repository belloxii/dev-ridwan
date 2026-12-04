"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { useContent } from "@/components/providers/ContentProvider";
import { DEFAULT_TAB } from "@/data/tabs";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileStats } from "@/components/profile/ProfileStats";
import { NowCard } from "@/components/profile/NowCard";
import { SidebarFeatured } from "@/components/profile/SidebarFeatured";
import { ProfileTabs } from "@/components/tabs/ProfileTabs";

import { PostsFeed } from "@/components/posts/PostsFeed";
import { AboutTab } from "@/components/about/AboutTab";
import { ProjectsTab } from "@/components/projects/ProjectsTab";
import { JourneyTimeline } from "@/components/journey/JourneyTimeline";
import { ExperienceTimeline } from "@/components/experience/ExperienceTimeline";
import { SkillsTab } from "@/components/skills/SkillsTab";
import { AchievementsWall } from "@/components/achievements/AchievementsWall";
import { MediaGallery } from "@/components/media/MediaGallery";
import { ContactSection } from "@/components/contact/ContactSection";

import { Modal } from "@/components/ui/Modal";
import { ProjectDetail } from "@/components/projects/ProjectDetail";
import { Icon } from "@/components/ui/Icon";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * `initialTab` comes from the server (validated against `data/tabs.ts`), so the
 * correct tab is server-rendered for crawlers and first paint. Clicks switch
 * instantly via optimistic state, then the router catches the URL up.
 */
export function ProfileShell({ initialTab }: { initialTab: string }) {
  const { profile, getProject } = useContent();
  const router = useRouter();
  const reduce = usePrefersReducedMotion();

  const [optimisticTab, setOptimisticTab] = useState<string | null>(null);
  const active = optimisticTab ?? initialTab;

  // Once the server has caught up with the URL, drop the optimistic override
  // (this also covers browser back/forward, which re-renders with a new prop).
  useEffect(() => {
    setOptimisticTab(null);
  }, [initialTab]);

  const [openProjectSlug, setOpenProjectSlug] = useState<string | null>(null);
  const openProject = openProjectSlug ? getProject(openProjectSlug) : undefined;

  const onOpenProject = useCallback((slug: string) => setOpenProjectSlug(slug), []);
  const onCloseProject = useCallback(() => setOpenProjectSlug(null), []);

  const onChangeTab = useCallback(
    (id: string) => {
      setOptimisticTab(id);
      // router.push goes through history.pushState, which `useTabParam` observes,
      // so the nav highlighting follows without an explicit notification.
      router.push(id === DEFAULT_TAB ? "/" : `/?tab=${id}`, { scroll: false });
    },
    [router],
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-20 sm:px-6 md:pb-12">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
        {/* Main column */}
        <div className="min-w-0 space-y-4">
          <ProfileHeader />
          <ProfileStats />

          {/* Now card  -  prominent, near the top (mobile + tablet) */}
          <NowCard className="lg:hidden" />

          <ProfileTabs active={active} onChange={onChangeTab} />

          <div
            id={`panel-${active}`}
            role="tabpanel"
            aria-labelledby={`tab-${active}`}
            className="pt-1"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease }}
              >
                {active === "posts" && <PostsFeed onOpenProject={onOpenProject} />}
                {active === "about" && <AboutTab />}
                {active === "projects" && <ProjectsTab onOpenProject={onOpenProject} />}
                {active === "journey" && <JourneyTimeline onOpenProject={onOpenProject} />}
                {active === "experience" && <ExperienceTimeline onOpenProject={onOpenProject} />}
                {active === "skills" && <SkillsTab />}
                {active === "achievements" && <AchievementsWall />}
                {active === "media" && <MediaGallery />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Contact  -  always at the bottom of the main column */}
          <div className="pt-6">
            <ContactSection />
          </div>
        </div>

        {/* Right sidebar  -  desktop only */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 space-y-4">
            <NowCard />
            <SidebarFeatured onOpen={onOpenProject} />

            {/* Contact CTA */}
            <div className="rounded-2xl border border-border bg-surface p-5 card-shadow">
              <h3 className="text-sm font-semibold tracking-tight text-text">Let&apos;s connect</h3>
              <p className="mt-1 text-xs leading-relaxed text-text-muted">
                {profile.contact.collaboration}
              </p>
              <a
                href="#contact"
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full accent-gradient px-4 py-2.5 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90"
              >
                <Icon name="Send" size={15} /> Get in touch
              </a>
            </div>
          </div>
        </aside>
      </div>

      {/* Shared project detail modal  -  opened from posts, projects, journey, experience */}
      <Modal
        open={!!openProject}
        onClose={onCloseProject}
        label={openProject ? `${openProject.name}  -  project details` : "Project details"}
      >
        {openProject && <ProjectDetail project={openProject} onClose={onCloseProject} variant="modal" />}
      </Modal>
    </div>
  );
}
