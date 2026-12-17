import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateAdminUser, type AdminUser, type UpdatedAdminUser } from "@/lib/api/admin";
import { errorMessage } from "./adminFormat";

interface EditUserDialogProps {
  /** The user being edited; null when closed */
  user: AdminUser | null;
  onClose: () => void;
  onSaved: (result: UpdatedAdminUser) => void;
}

/** Corrects a user's name, email or phone. Their password, organisation and plan stay the same. */
export const EditUserDialog: React.FC<EditUserDialogProps> = ({ user, onClose, onSaved }) => {
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setForm({ name: user.name ?? "", email: user.email ?? "", phone: user.phone ?? "" });
    setError(null);
  }, [user]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const name = form.name.trim();
  const email = form.email.trim();
  const phone = form.phone.trim();
  const emailChanged = !!user && email.toLowerCase() !== (user.email ?? "").toLowerCase();
  const changed = !!user && (emailChanged || name !== (user.name ?? "") || phone !== (user.phone ?? ""));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      onSaved(await updateAdminUser(user.id, { name, email, phone }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!user} onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Edit user</DialogTitle>
            <DialogDescription>Their password, company and plan stay the same.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="edit-user-name">Name</Label>
            <Input id="edit-user-name" value={form.name} onChange={set("name")} maxLength={120} autoComplete="off" required disabled={saving} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-user-email">Email</Label>
            <Input id="edit-user-email" type="email" value={form.email} onChange={set("email")} autoComplete="off" required disabled={saving} />
            {emailChanged && (
              <p className="text-xs text-muted-foreground">
                They must log in with the new email from now on. No email is sent, so please tell them.
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-user-phone">
              Phone number <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input id="edit-user-phone" type="tel" value={form.phone} onChange={set("phone")} maxLength={25} autoComplete="off" disabled={saving} />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !changed || !name || !email}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
