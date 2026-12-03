import { AlertTriangle } from "lucide-react";
import PageHeader from "./PageHeader.jsx";
export default function MissingApiPage({ title, description, missing }) {
  return <><PageHeader eyebrow="ADMIN WORKSPACE" title={title} description={description}/><section className="panel api-gap"><span className="gap-icon"><AlertTriangle size={19}/></span><div><h2>This page needs a backend API</h2><p>There is no authorized endpoint for this data yet. The dashboard will not display mock records.</p><strong>Missing:</strong><ul>{missing.map((item) => <li key={item}>{item}</li>)}</ul></div></section></>;
}
