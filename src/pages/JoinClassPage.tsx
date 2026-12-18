import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { GraduationCap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import { findClass, joinClass } from "@/lib/api/account";
import { clearClassCode, formatClassCode, rememberClassCode } from "@/lib/classCode";

/** /join (type a class code) and /join/<code> (the class link): check the organisation, then join it */
const JoinClassPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { code: codeInLink } = useParams<{ code?: string }>();
  const code = formatClassCode(codeInLink);
  const { sessionReady, loading, user, profile, company, reloadProfile } = useProfile();

  const [typed, setTyped] = useState(codeInLink ?? "");
  const [companyName, setCompanyName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    setCompanyName(null);
    setError(codeInLink && !code ? "A class code has 8 letters and numbers, like BVC-7K4MQ." : null);
    if (!code) return;
    let current = true;
    findClass(code).then((found) => {
      if (!current) return;
      setCompanyName(found.companyName);
      setError(found.error);
      if (found.companyName) rememberClassCode(code);
    });
    return () => {
      current = false;
    };
  }, [code, codeInLink]);

  const leave = () => {
    clearClassCode();
    navigate(user ? "/dashboard" : "/auth?mode=signup", { replace: true });
  };

  const checkTyped = (e: React.FormEvent) => {
    e.preventDefault();
    const next = formatClassCode(typed);
    if (!next) return setError("A class code has 8 letters and numbers, like BVC-7K4MQ.");
    navigate(`/join/${next}`, { replace: true });
  };

  const join = async () => {
    if (!code) return;
    setJoining(true);
    const result = await joinClass(code);
    if (!result.ok) {
      setJoining(false);
      setError(result.error);
      return;
    }
    clearClassCode();
    await reloadProfile();
    toast({ title: "You're in", description: `Welcome to ${companyName}.` });
    navigate("/dashboard", { replace: true });
  };

  const checking = !!code && !companyName && !error;
  const waitingForAccount = !sessionReady || (!!user && loading && !profile);
  const alreadyIn = !!user && !!profile?.company_id && !joining;
  const inThisOne = !!companyName && company?.name === companyName;

  // Nothing to join for this account, so the next person to sign in here isn't sent to this class
  useEffect(() => {
    if (alreadyIn && companyName) clearClassCode();
  }, [alreadyIn, companyName]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-5 rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <GraduationCap className="h-5 w-5" aria-hidden="true" />
        </span>

        {checking || waitingForAccount ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking your class code...
          </p>
        ) : alreadyIn ? (
          <>
            <div className="space-y-1">
              <h1 className="text-2xl font-bold">{inThisOne ? "You're already in this class" : "You already have an organisation"}</h1>
              <p className="text-sm text-muted-foreground">
                {inThisOne
                  ? `You joined ${companyName} before, so there's nothing more to do.`
                  : `You're in ${company?.name ?? "an organisation"}, so this class code wasn't used. Nothing has changed.`}
              </p>
            </div>
            <Button className="w-full" onClick={leave}>Go to my dashboard</Button>
          </>
        ) : companyName ? (
          <>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">You're joining</p>
              <h1 className="text-2xl font-bold">{companyName}</h1>
              <p className="pt-2 text-sm text-muted-foreground">
                The organisation's admin, usually your teacher, can see your projects, trainings, test results and progress.
              </p>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            {user ? (
              <div className="space-y-2">
                <Button className="w-full" onClick={join} disabled={joining}>
                  {joining && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
                  {joining ? "Joining..." : `Join as ${user.email}`}
                </Button>
                <Button variant="ghost" className="w-full" onClick={leave} disabled={joining}>Not now</Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Button className="w-full" onClick={() => navigate("/auth?mode=signup")}>Create my account</Button>
                <Button variant="outline" className="w-full" onClick={() => navigate("/auth?mode=signin")}>I already have an account</Button>
              </div>
            )}
          </>
        ) : (
          <form onSubmit={checkTyped} className="space-y-4">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold">Join your class</h1>
              <p className="text-sm text-muted-foreground">Enter the class code your teacher gave you.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="class-code">Class code</Label>
              <Input
                id="class-code"
                autoFocus
                autoComplete="off"
                autoCapitalize="characters"
                value={typed}
                maxLength={12}
                onChange={(e) => setTyped(e.target.value.toUpperCase())}
                placeholder="BVC-7K4MQ"
                aria-invalid={!!error}
                aria-describedby={error ? "class-code-error" : undefined}
                className="h-11 font-mono text-lg tracking-widest"
              />
              {error && <p id="class-code-error" role="alert" className="text-sm text-destructive">{error}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={!typed.trim()}>Continue</Button>
            <Button type="button" variant="ghost" className="w-full" onClick={leave}>I don't have a code</Button>
          </form>
        )}
      </div>
    </main>
  );
};

export default JoinClassPage;
