import { Mail, ShieldCheck, UserRound } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function ProfilePage() {
  const { user } = useApp();
  return (
    <div className="page-stack">
      <section className="welcome-row"><div><span className="welcome-date">ACCOUNT / SLATE</span><h1>Profile.</h1><p>Account information from your Slate sign-in.</p></div></section>
      <section className="panel profile-panel">
        <div className="profile-identity"><span className="avatar avatar-lg">{user?.initials}</span><div><h2>{user?.name}</h2><span className="role-tag">{user?.role}</span></div></div>
        <dl className="profile-fields">
          <div><dt><UserRound size={15} />Full name</dt><dd>{user?.name}</dd></div>
          <div><dt><Mail size={15} />Email address</dt><dd>{user?.email}</dd></div>
          <div><dt><ShieldCheck size={15} />Account type</dt><dd>{user?.role === "teacher" ? "Teacher" : "Student"}</dd></div>
        </dl>
        <p className="muted-copy">Your account is stored in the Slate database. Passwords are never displayed here.</p>
      </section>
    </div>
  );
}
