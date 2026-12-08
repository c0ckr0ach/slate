import { LogOut, Menu } from "lucide-react";
import { useApp } from "../context/AppContext";
import Avatar from "./Avatar";

export default function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user, signOut } = useApp();
  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" onClick={onMenu} aria-label="Open menu"><Menu size={19} /></button>
      <div className="crumb">Slate <span>/</span> <strong>{user?.role === "teacher" ? "Teaching space" : "Learning space"}</strong></div>
      <div className="topbar-right">
        {user && <div className="user-chip"><Avatar initials={user.initials} size="sm" /><span>{user.name}</span></div>}
        <button className="icon-button" onClick={signOut} aria-label="Log out"><LogOut size={17} /></button>
      </div>
    </header>
  );
}
