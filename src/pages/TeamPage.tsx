import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Github, Globe, GraduationCap, Briefcase, Linkedin, Mail, X } from 'lucide-react';
import dayjs from 'dayjs';
import PageHeader from '../components/ui/PageHeader';
import { CtaBand, IconCard, SectionIntro } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import { supabase, ORG_ID } from '../lib/supabase';
import { soft } from '../lib/site';
import { useSite } from '../lib/SiteProvider';
import { safeUrl } from '../lib/utils';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import type { Education, Experience, Member, Team } from '../lib/types';

interface MemberView extends Member {
  teamIds: string[];
  skills: { name: string; level: string | null }[];
  education: Education[];
  experience: Experience[];
}

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('');

const Avatar = ({ member, size }: { member: Member; size: string }) =>
  member.profile_image_url ? (
    <img src={member.profile_image_url} alt={member.name} className={`${size} rounded-full object-cover`} loading="lazy" />
  ) : (
    <div className={`${size} rounded-full bg-blue-100 dark:bg-brand-protoss/10 dark:ring-1 dark:ring-brand-protoss/20 text-blue-700 dark:text-brand-protoss flex items-center justify-center text-3xl font-bold`}>
      {initials(member.name)}
    </div>
  );

const MemberLinks = ({ member }: { member: Member }) => {
  const links = [
    { href: safeUrl(member.github_url), label: 'GitHub', Icon: Github, newTab: true },
    { href: safeUrl(member.linkedin_url), label: 'LinkedIn', Icon: Linkedin, newTab: true },
    { href: safeUrl(member.website_url), label: 'Website', Icon: Globe, newTab: true },
    { href: member.email ? `mailto:${member.email}` : undefined, label: 'Email', Icon: Mail, newTab: false },
  ].filter((l) => l.href);
  if (!links.length) return null;
  return (
    <div className="flex justify-center space-x-4">
      {links.map(({ href, label, Icon, newTab }) => (
        <a
          key={label}
          href={href}
          aria-label={`${member.name} on ${label}`}
          className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-brand-protoss transition-colors"
          onClick={(e) => e.stopPropagation()}
          {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          <Icon className="h-5 w-5" />
        </a>
      ))}
    </div>
  );
};

const period = (start: string | null, end: string | null, openLabel: string) => {
  const fmt = (d: string) => dayjs(d).format('MMM YYYY');
  if (!start && !end) return '';
  return `${start ? fmt(start) : ''} – ${end ? fmt(end) : openLabel}`;
};

const MemberModal = ({ member, teams, onClose }: { member: MemberView; teams: Team[]; onClose: () => void }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const memberTeams = teams.filter((t) => member.teamIds.includes(t.id));

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 dark:bg-night-950/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={member.name}
        className="bg-white dark:bg-night-850 dark:border dark:border-white/10 rounded-xl shadow-2xl dark:shadow-glow max-w-2xl w-full max-h-[90vh] overflow-y-auto no-scrollbar p-8 relative"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-white/10"
          aria-label="Close"
        >
          <X className="h-6 w-6 text-gray-500 dark:text-gray-400" />
        </button>

        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <Avatar member={member} size="w-32 h-32" />
          </div>
          <h2 className="text-2xl font-bold">{member.name}</h2>
          {member.designation && <p className="text-blue-600 dark:text-brand-protoss font-medium">{member.designation}</p>}
          {memberTeams.length > 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{memberTeams.map((t) => t.name).join(' · ')}</p>
          )}
          <div className="mt-4">
            <MemberLinks member={member} />
          </div>
        </div>

        {member.objective && <p className="text-gray-700 dark:text-gray-200 mb-6 whitespace-pre-line">{member.objective}</p>}

        {member.skills.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {member.skills.map((s) => (
                <span key={s.name} className="px-3 py-1 bg-gray-100 dark:bg-night-700 text-gray-700 dark:text-gray-200 rounded-full text-sm">
                  {s.name}
                  {s.level && <span className="text-gray-400"> · {s.level}</span>}
                </span>
              ))}
            </div>
          </div>
        )}

        {member.experience.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center">
              <Briefcase className="h-5 w-5 mr-2 text-blue-600 dark:text-brand-protoss" /> Experience
            </h3>
            <ul className="space-y-3">
              {member.experience.map((e) => (
                <li key={e.id}>
                  <p className="font-medium">{e.position}</p>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    {e.company}
                    {period(e.start_date, e.end_date, 'Present') && ` · ${period(e.start_date, e.end_date, 'Present')}`}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {member.education.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center">
              <GraduationCap className="h-5 w-5 mr-2 text-blue-600 dark:text-brand-protoss" /> Education
            </h3>
            <ul className="space-y-3">
              {member.education.map((e) => (
                <li key={e.id}>
                  <p className="font-medium">{e.degree}</p>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    {e.institution}
                    {period(e.start_date, e.end_date, 'Present') && ` · ${period(e.start_date, e.end_date, 'Present')}`}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>
    </div>
  );
};

const TeamPage = () => {
  const { section } = useSite();
  const values = section('team', 'values');
  const [members, setMembers] = useState<MemberView[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [activeTeam, setActiveTeam] = useState<string | null>(null);
  const [selected, setSelected] = useState<MemberView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);

  useEffect(() => {
    const load = async () => {
      const visible = <T,>(table: string, columns = '*') =>
        soft(supabase.from(table).select(columns).eq('org_id', ORG_ID).eq('is_visible', true).order('sort_order')) as Promise<T[] | null>;
      const [m, t, mt, ms, edu, exp] = await Promise.all([
        visible<Member>('org_members'),
        visible<Team>('org_teams'),
        soft(supabase.from('org_member_teams').select('member_id, team_id').eq('org_id', ORG_ID)) as Promise<
          { member_id: string; team_id: string }[] | null
        >,
        soft(supabase.from('org_member_skills').select('member_id, level, org_skills (name)').eq('org_id', ORG_ID)) as Promise<
          { member_id: string; level: string | null; org_skills: { name: string } | null }[] | null
        >,
        visible<Education>('org_member_education'),
        visible<Experience>('org_member_experiences'),
      ]);

      if (!m) {
        setError('Failed to load team data');
        setIsLoading(false);
        return;
      }
      const by = <T extends { member_id: string }>(rows: T[] | null, id: string) =>
        (rows ?? []).filter((r) => r.member_id === id);
      setMembers(
        m.map((member) => ({
          ...member,
          teamIds: by(mt, member.id).map((r) => r.team_id),
          skills: by(ms, member.id)
            .filter((r) => r.org_skills?.name)
            .map((r) => ({ name: r.org_skills!.name, level: r.level })),
          education: by(edu, member.id),
          experience: by(exp, member.id),
        })),
      );
      setTeams(t ?? []);
      setIsLoading(false);
    };
    load();
  }, []);

  // Only teams that have someone in them become filters.
  const usedTeams = useMemo(() => teams.filter((t) => members.some((m) => m.teamIds.includes(t.id))), [teams, members]);
  const shown = activeTeam ? members.filter((m) => m.teamIds.includes(activeTeam)) : members;
  const activeTeamInfo = usedTeams.find((t) => t.id === activeTeam);

  return (
    <div>
      <SEOHead page="team" />

      <PageHeader page="team" />

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <SectionIntro section={section('team', 'intro')} />

            {isLoading ? (
              <LoadingSpinner />
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 p-4 rounded-lg">
                {error}
              </div>
            ) : members.length > 0 ? (
              <>
                {usedTeams.length > 1 && (
                  <div className="flex flex-wrap justify-center gap-2 mb-6" role="tablist" aria-label="Filter by team">
                    {[{ id: null as string | null, name: 'All' }, ...usedTeams].map((t) => (
                      <button
                        key={t.id ?? 'all'}
                        type="button"
                        role="tab"
                        aria-selected={activeTeam === t.id}
                        onClick={() => setActiveTeam(t.id)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                          activeTeam === t.id ? 'bg-brand-gradient-deep text-white shadow-glow-sm' : 'bg-gray-100 dark:bg-night-800 dark:ring-1 dark:ring-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/10'
                        }`}
                      >
                        {t.name}
                      </button>
                    ))}
                  </div>
                )}
                {activeTeamInfo?.description && (
                  <p className="text-center text-gray-600 dark:text-gray-300 mb-8">{activeTeamInfo.description}</p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
                  {shown.map((member, index) => (
                    <motion.div
                      key={member.id}
                      className="bg-white glass p-6 rounded-lg shadow-md text-center cursor-pointer hover:shadow-lg card-hover"
                      whileHover={{ y: -6 }}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      viewport={{ once: true }}
                      onClick={() => setSelected(member)}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected(member)}
                      role="button"
                      tabIndex={0}
                      aria-label={`View ${member.name}'s profile`}
                    >
                      <div className="flex justify-center mb-4">
                        <Avatar member={member} size="w-32 h-32" />
                      </div>
                      <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                      {member.designation && <p className="text-blue-600 dark:text-brand-protoss font-medium mb-3">{member.designation}</p>}
                      {member.objective && <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">{member.objective}</p>}
                      {member.skills.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-2 mb-4">
                          {member.skills.slice(0, 5).map((s) => (
                            <span key={s.name} className="px-2 py-0.5 bg-gray-100 dark:bg-night-700 text-gray-700 dark:text-gray-200 rounded-full text-xs">
                              {s.name}
                            </span>
                          ))}
                        </div>
                      )}
                      <MemberLinks member={member} />
                    </motion.div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold mb-2">Team Information Coming Soon</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  We're currently updating our team information. Check back soon!
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Values Section */}
      {values && values.items.length > 0 && (
        <section className="relative overflow-hidden py-16 md:py-24 section-alt">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <SectionIntro section={values} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {values.items.map((item, i) => (
                  <IconCard key={item.id ?? i} item={item} index={i} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <CtaBand section={section('team', 'cta')} />

      {selected && <MemberModal member={selected} teams={teams} onClose={closeModal} />}
    </div>
  );
};

export default TeamPage;
