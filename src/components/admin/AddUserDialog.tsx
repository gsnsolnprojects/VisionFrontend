import React, { useEffect, useState } from "react";
import { Check, Copy, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createAdminUser, type CreatedAdminUser } from "@/lib/api/admin";
import { errorMessage } from "./adminFormat";

interface AddUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called as soon as the account exists (the login details are still on screen) */
  onCreated: () => void;
}

const EMPTY = { name: "", email: "", phone: "" };

/**
 * Creates an account for someone else, ready to log in (no email verification).
 * The password is shown once, with everything needed to send it to them.
 */
export const AddUserDialog: React.FC<AddUserDialogProps> = ({ open, onOpenChange, onCreated }) => {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedAdminUser | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(EMPTY);
    setError(null);
    setCreated(null);
    setCopied(false);
  }, [open]);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      setCreated(await createAdminUser({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() }));
      onCreated();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const loginDetails = created
    ? `Vision-M Playground login\nWebsite: ${window.location.origin}/auth\nEmail: ${created.user.email}\nPassword: ${created.password}`
    : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(loginDetails);
      setCopied(true);
      setError(null);
    } catch {
      setError("Couldn't copy. Please select the text and copy it yourself.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      {/* A click outside must not close it: the password can't be shown again */}
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        {created ? (
          <>
            <DialogHeader>
              <DialogTitle>Account created</DialogTitle>
              <DialogDescription>
                Send these login details to {created.user.name}. The password is shown only now, so copy it before closing.
              </DialogDescription>
            </DialogHeader>
            <pre className="select-all whitespace-pre-wrap break-words rounded-md border bg-muted p-3 font-mono text-sm">
              {loginDetails}
            </pre>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Done
              </Button>
              <Button onClick={copy}>
                {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                {copied ? "Copied" : "Copy login details"}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Add user</DialogTitle>
              <DialogDescription>
                They can log in straight away, without confirming their email. A password is created for you to share.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="add-user-name">Name</Label>
              <Input id="add-user-name" value={form.name} onChange={set("name")} maxLength={120} autoComplete="off" required disabled={saving} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-user-email">Email</Label>
              <Input id="add-user-email" type="email" value={form.email} onChange={set("email")} autoComplete="off" required disabled={saving} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-user-phone">
                Phone number <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input id="add-user-phone" type="tel" value={form.phone} onChange={set("phone")} maxLength={25} autoComplete="off" disabled={saving} />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving || !form.name.trim() || !form.email.trim()}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create account
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
