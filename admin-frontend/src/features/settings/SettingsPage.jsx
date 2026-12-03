import { Moon, Sun } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import PageHeader from "../../components/common/PageHeader.jsx";
import { toggleTheme } from "../../store/index.js";
import { Link } from "react-router-dom";
export default function SettingsPage() {
  const mode = useSelector((state) => state.theme.mode); const dispatch = useDispatch();
  return <><PageHeader eyebrow="PREFERENCES" title="Settings" description="Manage your administrator account and dashboard preferences."/><section className="panel settings-panel"><div><span className="settings-icon">{mode === "light" ? <Sun size={18}/> : <Moon size={18}/>}</span><div><h2>Appearance</h2><p>Choose how the admin console looks on this device.</p></div></div><button role="switch" aria-checked={mode === "dark"} className={`theme-switch ${mode === "dark" ? "on" : ""}`} onClick={() => dispatch(toggleTheme())}><span/></button></section><section className="panel settings-panel"><div><div><h2>Password</h2><p>Change your password and revoke active sessions.</p></div></div><Link className="button button-outline" to="/change-password">Change password</Link></section><div className="api-note">Preference is stored locally in this browser.</div></>;
}
