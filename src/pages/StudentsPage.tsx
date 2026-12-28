import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Download, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/pages/EmptyState";
import { ErrorState } from "@/components/pages/ErrorState";
import { LoadingState } from "@/components/pages/LoadingState";
import { useBreadcrumbs } from "@/components/app-shell/breadcrumb-context";
import { formatDate, timeAgo } from "@/components/admin/adminFormat";
import { BADGES, BadgeMedal, badgeInfo } from "@/components/playground/badges";
import { ClassCodeCard } from "@/components/team/ClassCodeCard";
import { useProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import { apiUrl, getAuthHeaders } from "@/lib/api/config";
import { levelName, missionLabel } from "@/lib/api/levels";
import { getStudent, getStudents, type StudentDetail, type StudentProject, type StudentRow } from "@/lib/api/students";

/** My Students: an organisation's admin follows the users in it. Read only. */

const percent = (value: number) => `${Math.round(value * 100)}%`;
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

const levelText = (s: StudentRow) => {
  if (!s.level) return "Not started";
  return s.levelsFinished.includes(s.level) ? `${levelName(s.level)} finished` : `On ${levelName(s.level)}`;
};

const TRAINING_STATUS: Record<string, string> = {
  completed: "Finished",
  failed: "Did not finish",
  cancelled: "Cancelled",
  running: "Training now",
  queued: "Waiting",
  pending: "Waiting",
};

const Students: React.FC<{ companyId: string }> = ({ companyId }) => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<StudentRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");

  const load = useCallback(() => {
    setFailed(false);
    getStudents()
      .then((r) => setStudents(r.students))
      .catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);

  if (failed) return <ErrorState title="Couldn't load your students" message="Please try again." onRetry={load} />;
  if (!students) return <LoadingState message="Loading your students..." />;

  const wanted = search.trim().toLowerCase();
  const shown = students.filter((s) => `${s.name ?? ""} ${s.email}`.toLowerCase().includes(wanted));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">My Students</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {plural(students.length, "person").replace("persons", "people")} in your organisation. Open one to see their projects and results.
        </p>
      </div>

      <ClassCodeCard companyId={companyId} />

      {students.length > 8 && (
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" aria-label="Search students" className="pl-9" />
        </div>
      )}

      {students.length === 0 ? (
        <EmptyState title="No students yet" description="Share your class link or code, and everyone who joins appears here." />
      ) : shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nobody matches "{search}".</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Level</TableHead>
                <TableHead className="text-right">Badges</TableHead>
                <TableHead className="text-right">Projects</TableHead>
                <TableHead className="text-right">Trainings</TableHead>
                <TableHead className="text-right">Tests</TableHead>
                <TableHead>Last active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((s) => (
                <TableRow key={s.id} className="cursor-pointer" onClick={() => navigate(`/students/${s.id}`)}>
                  <TableCell>
                    <button
                      type="button"
                      className="text-left font-medium text-foreground underline-offset-4 hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/students/${s.id}`);
                      }}
                    >
                      {s.name || s.email}
                    </button>
                    {s.name && <p className="text-xs text-muted-foreground">{s.email}</p>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{levelText(s)}</TableCell>
                  <TableCell className="whitespace-nowrap text-right tabular-nums">{s.badges} of {BADGES.length}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.projects}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.trainings}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.tests}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{timeAgo(s.lastActiveAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

const ProjectCard: React.FC<{ project: StudentProject }> = ({ project }) => {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState<string | null>(null);
  const lastTraining = project.trainings[0];

  const download = async (report: StudentProject["reports"][number]) => {
    setDownloading(report.id);
    try {
      const res = await fetch(apiUrl(`/playground/reports/${encodeURIComponent(report.id)}/download`), { headers: await getAuthHeaders() });
      if (!res.ok) throw new Error("This report has expired or was deleted.");
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `${report.title} - test report.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (err) {
      toast({ title: "Couldn't download the report", description: (err as Error).message, variant: "destructive" });
    } finally {
      setDownloading(null);
    }
  };

  return (
    <li className="rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold text-foreground">
          {missionLabel(project.name)}
          {project.isPractice && <span className="ml-2 text-xs font-normal text-muted-foreground">Moderate practice</span>}
        </h3>
        <p className="text-xs text-muted-foreground">Created {formatDate(project.createdAt)}</p>
      </div>
      <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">Photos</dt>
          <dd className="font-medium">{project.photos}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Trainings</dt>
          <dd className="font-medium">
            {project.trainings.length}
            {lastTraining && (
              <span className="font-normal text-muted-foreground">
                , last: {TRAINING_STATUS[lastTraining.status] ?? lastTraining.status}, {timeAgo(lastTraining.startedAt)}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Tests</dt>
          <dd className="font-medium">
            {project.tests}
            {project.lastTestAt && <span className="font-normal text-muted-foreground">, last {timeAgo(project.lastTestAt)}</span>}
          </dd>
        </div>
      </dl>
      {project.models.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-foreground">Models</h4>
          <ul className="mt-1 space-y-1 text-sm">
            {project.models.map((m) => (
              <li key={`${m.name}-${m.createdAt}`} className="flex flex-wrap gap-x-3">
                <span>{m.name}</span>
                <span className="text-muted-foreground">{m.score === null ? "No score" : `Score ${percent(m.score)}`}</span>
                <span className="text-muted-foreground">{formatDate(m.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {project.reports.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-foreground">Reports</h4>
          <ul className="mt-1 space-y-1 text-sm">
            {project.reports.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-3">
                <span>{r.title}</span>
                <span className="text-muted-foreground">{plural(r.photos, "photo")}, {formatDate(r.createdAt)}</span>
                <Button size="sm" variant="ghost" onClick={() => download(r)} disabled={downloading === r.id} aria-label={`Download ${r.title}`}>
                  {downloading === r.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
                  <span className="ml-2">PDF</span>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
};

const Student: React.FC<{ id: string }> = ({ id }) => {
  const navigate = useNavigate();
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    setStudent(null);
    getStudent(id)
      .then((r) => setStudent(r.student))
      .catch((err) => setError(err instanceof Error ? err.message : "Please try again."));
  }, [id]);
  useEffect(load, [load]);

  const back = (
    <Button variant="ghost" size="sm" className="-ml-3" onClick={() => navigate("/students")}>
      <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> My Students
    </Button>
  );
  if (error) {
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        {back}
        <ErrorState title="Couldn't open this student" message={error} onRetry={load} />
      </div>
    );
  }
  if (!student) return <LoadingState message="Loading their work..." />;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        {back}
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{student.name || student.email}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {student.name ? `${student.email}, ` : ""}last active {timeAgo(student.lastActiveAt).toLowerCase()}
        </p>
      </div>

      <section aria-labelledby="student-levels" className="space-y-3">
        <h2 id="student-levels" className="text-lg font-semibold">Levels</h2>
        {student.levels.length === 0 ? (
          <p className="text-sm text-muted-foreground">No level started yet.</p>
        ) : (
          <ul className="divide-y rounded-2xl border bg-card">
            {student.levels.map((l) => (
              <li key={`${l.level}-${l.mission}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                <span className="font-medium text-foreground">{levelName(l.level)}: {missionLabel(l.mission)}</span>
                <span className="text-muted-foreground">
                  {l.finishedAt ? `Finished ${formatDate(l.finishedAt)}` : `${l.stepsDone} of ${l.steps} steps done`}
                  {l.practiceScore !== null && `, labelling match ${percent(l.practiceScore)}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="student-badges" className="space-y-3">
        <h2 id="student-badges" className="text-lg font-semibold">Badges ({student.badges.length} of {BADGES.length})</h2>
        {student.badges.length === 0 ? (
          <p className="text-sm text-muted-foreground">No badges yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-x-6 gap-y-4">
            {student.badges.map((b) => {
              const info = badgeInfo(b.id);
              if (!info) return null;
              return (
                <li key={b.id} className="flex w-24 flex-col items-center gap-2 text-center text-xs">
                  <BadgeMedal badge={info} earned tier={b.tier} size={56} />
                  <span>{info.name}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="student-projects" className="space-y-3">
        <h2 id="student-projects" className="text-lg font-semibold">Practice and projects</h2>
        {student.projects.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing here yet.</p>
        ) : (
          <ul className="space-y-4">
            {student.projects.map((p) => <ProjectCard key={p.id} project={p} />)}
          </ul>
        )}
      </section>
    </div>
  );
};

const StudentsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const { profile, userRole } = useProfile();
  const { setItems: setBreadcrumbs } = useBreadcrumbs();

  useEffect(() => {
    setBreadcrumbs([{ label: "Overview", href: "/dashboard" }, { label: "My Students", ...(id ? { href: "/students" } : {}) }]);
    return () => setBreadcrumbs(null);
  }, [setBreadcrumbs, id]);

  if (!profile) return <LoadingState message="Loading..." />;
  if (userRole !== "workspace_admin" || !profile.company_id) {
    return <EmptyState title="Only for admins" description="Only your organisation's admin can see this page." />;
  }
  return id ? <Student key={id} id={id} /> : <Students companyId={profile.company_id} />;
};

export default StudentsPage;
