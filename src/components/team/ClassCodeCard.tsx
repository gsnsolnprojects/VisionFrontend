import { useCallback, useEffect, useState } from "react";
import { Copy, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { createOrganisationClassCode, getOrganisationClassCode, setOrganisationClassCodeActive, type ClassCode } from "@/lib/api/account";
import { classLink } from "@/lib/classCode";

/** For the organisation's admin (not GSN, whose team shares its projects): the link and code that let people join as users */
export const ClassCodeCard = ({ companyId }: { companyId: string }) => {
  const { toast } = useToast();
  const [data, setData] = useState<ClassCode | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setData(await getOrganisationClassCode());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    setData(null);
    load();
  }, [companyId, load]);

  const change = async (action: () => Promise<ClassCode>, done: string) => {
    setBusy(true);
    try {
      setData(await action());
      toast({ title: done });
    } catch (err) {
      toast({ title: "That didn't work", description: err instanceof Error ? err.message : "Please try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: `${what} copied` });
    } catch {
      toast({ title: "Couldn't copy", description: text, variant: "destructive" });
    }
  };

  const limit = data?.seats.limit ?? null;
  const full = limit !== null && !!data && data.seats.used >= limit;

  return (
    <section aria-labelledby="class-code-title" className="rounded-2xl border bg-card p-5 text-card-foreground">
      <h2 id="class-code-title" className="text-lg font-semibold">Class link and code</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Anyone who opens the link or enters the code joins your organisation as a user.
      </p>

      {!data && !failed ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading...
        </p>
      ) : !data ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <span role="alert">Couldn't load the class code.</span>
          <Button size="sm" variant="outline" onClick={load}>Try again</Button>
        </div>
      ) : (
        <>
          {full && (
            <p className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm">
              Your plan allows {limit} {limit === 1 ? "person" : "people"} and all places are taken, so nobody can join right now.
            </p>
          )}
          {data.code ? (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`font-mono text-3xl font-bold tracking-widest ${data.active ? "" : "text-muted-foreground line-through"}`}>{data.code}</span>
                <Button size="sm" onClick={() => copy(classLink(data.code!), "Link")} disabled={!data.active}>
                  <Copy className="mr-2 h-4 w-4" aria-hidden="true" /> Copy link
                </Button>
                <Button size="sm" variant="outline" onClick={() => copy(data.code!, "Code")} disabled={!data.active}>
                  <Copy className="mr-2 h-4 w-4" aria-hidden="true" /> Copy code
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                <label className="flex items-center gap-2">
                  <Switch
                    checked={data.active}
                    disabled={busy}
                    onCheckedChange={(on) => change(() => setOrganisationClassCodeActive(on), on ? "People can join again" : "Nobody new can join now")}
                  />
                  People can join
                </label>
                <Button size="sm" variant="ghost" onClick={() => setConfirmNew(true)} disabled={busy}>
                  <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" /> Make a new code
                </Button>
                <span className="text-muted-foreground">
                  {data.seats.used} {data.seats.used === 1 ? "person" : "people"}{limit !== null ? ` of ${limit}` : ""}, including you
                </span>
              </div>
            </div>
          ) : (
            <Button className="mt-4" onClick={() => change(createOrganisationClassCode, "Class code ready")} disabled={busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              Make a class code
            </Button>
          )}
        </>
      )}

      <AlertDialog open={confirmNew} onOpenChange={setConfirmNew}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Make a new class code?</AlertDialogTitle>
            <AlertDialogDescription>
              The current link and code stop working straight away. People who already joined stay in your organisation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep the current one</AlertDialogCancel>
            <AlertDialogAction onClick={() => change(createOrganisationClassCode, "New class code ready")}>Make a new code</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};
