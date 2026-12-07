import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { UserRound } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase, supabaseConfigurationError } from "@/lib/supabase";

export function Account() {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) { setInitializing(false); return; }
    let active = true;
    let eventReceived = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!active) return;
      eventReceived = true;
      setSession(next);
      setInitializing(false);
    });
    void supabase.auth.getSession().then(({ data, error: failure }) => {
      if (!active) return;
      if (!eventReceived) setSession(data.session);
      if (failure) setError("Your session couldn’t be restored. Please log in again.");
      setInitializing(false);
    }).catch(() => { if (active) { setInitializing(false); setError("Unable to restore your session."); } });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  function changeOpen(next: boolean) {
    if (busy) return;
    setOpen(next);
    setPassword("");
    setConfirmation("");
    setError("");
    setMessage("");
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");
    if (!supabase) { setError(supabaseConfigurationError || "Connection unavailable."); return; }
    if (mode === "register" && password !== confirmation) { setError("Your passwords don’t match."); return; }
    setBusy(true);
    try {
      if (mode === "register") {
        const { data, error: failure } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { emailRedirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).href },
        });
        if (failure) throw failure;
        setPassword("");
        setConfirmation("");
        if (data.session) {
          setSession(data.session);
          setMessage("Your account is ready. You’re signed in.");
        } else {
          setMessage("Check your email to confirm your account, then return here to log in.");
          setMode("login");
        }
      } else {
        const { data, error: failure } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (failure) throw failure;
        setSession(data.session);
        setPassword("");
        setMessage("You’re signed in. Welcome to LUNA.");
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    if (!supabase || busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { error: failure } = await supabase.auth.signOut({ scope: "local" });
      if (failure) throw failure;
      setSession(null);
      setEmail("");
      setPassword("");
      setMessage("You’re signed out.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Couldn’t sign out. Please try again.");
    } finally { setBusy(false); }
  }

  const inputClass = "mt-2 w-full border border-[#d9cbc0] bg-transparent px-3 py-3 text-sm text-[#33272a] outline-none focus:border-[#702F42]";
  return <Dialog open={open} onOpenChange={changeOpen}>
    <DialogTrigger asChild>
      <button className="relative p-1 text-[#702F42]" aria-label={session ? "Your account" : "Log in or register"} title={session ? "Your account" : "Log in or register"}>
        <UserRound size={19} strokeWidth={1.4}/>
        {session && <span className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full bg-[#702F42]"/>}
      </button>
    </DialogTrigger>
    <DialogContent className="max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-[420px] overflow-y-auto rounded-none border-[#d9cbc0] bg-[#FAF7F2] p-6 text-[#33272a] sm:rounded-none sm:p-8" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <DialogHeader>
        <DialogTitle className="text-3xl font-normal text-[#702F42]" style={{ fontFamily: "'Playfair Display', serif" }}>{session ? "Your LUNA account" : mode === "register" ? "Create your account" : "Welcome to LUNA"}</DialogTitle>
        <DialogDescription className="pt-2 text-xs leading-6 text-[#776c68]">{session ? "A little space for your story." : "Your story starts here. Sign in or join us."}</DialogDescription>
      </DialogHeader>
      {initializing ? <p role="status" className="text-sm">Restoring your session…</p> : session ? <div className="space-y-5">
        <p className="break-all text-sm">{session.user.email}</p>
        <button onClick={logout} disabled={busy} className="w-full bg-[#702F42] py-3 text-xs uppercase tracking-[.16em] text-white disabled:opacity-60">{busy ? "Signing out…" : "Log out"}</button>
      </div> : <form onSubmit={submit} className="space-y-4">
        <label className="block text-xs" htmlFor="account-email">Email address<input id="account-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy} className={inputClass}/></label>
        <label className="block text-xs" htmlFor="account-password">Password<input id="account-password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} required minLength={mode === "register" ? 8 : 1} maxLength={256} value={password} onChange={(event) => setPassword(event.target.value)} disabled={busy} className={inputClass}/></label>
        {mode === "register" && <>
          <p className="text-[11px] leading-5 text-[#776c68]">Use at least 8 characters.</p>
          <label className="block text-xs" htmlFor="account-confirm-password">Confirm password<input id="account-confirm-password" type="password" autoComplete="new-password" required minLength={8} maxLength={256} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} disabled={busy} className={inputClass}/></label>
        </>}
        <button type="submit" disabled={busy} className="w-full bg-[#702F42] py-3 text-xs uppercase tracking-[.16em] text-white transition hover:bg-[#5d2536] disabled:opacity-60">{busy ? "Please wait…" : mode === "register" ? "Create account" : "Log in"}</button>
        <button type="button" disabled={busy} onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); setMessage(""); setPassword(""); setConfirmation(""); }} className="w-full py-1 text-xs text-[#702F42] underline underline-offset-4">{mode === "login" ? "New to LUNA? Create an account" : "Already have an account? Log in"}</button>
      </form>}
      {error && <p role="alert" className="text-xs leading-6 text-[#702F42]">{error}</p>}
      {message && <p role="status" className="text-xs leading-6 text-[#5b5845]">{message}</p>}
    </DialogContent>
  </Dialog>;
}
