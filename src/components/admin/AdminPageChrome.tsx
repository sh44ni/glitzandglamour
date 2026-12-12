import type {ReactNode} from 'react';
import type {LucideIcon} from 'lucide-react';
import '@/styles/admin-tools.css';

// Match the existing Campaigns/Manage cards, typography and button palette.
// Activity and Account Security intentionally share this small page shell.
export function AdminPageHeader({title,description,icon:Icon,actions}:{title:string;description:string;icon:LucideIcon;actions?:ReactNode}){
  return <header className="admin-tools-header"><div><h1><Icon size={21}/>{title}</h1><p>{description}</p></div>{actions&&<div className="admin-tools-actions">{actions}</div>}</header>;
}
export function AdminStatusBadge({children,tone='muted'}:{children:ReactNode;tone?:'green'|'amber'|'pink'|'muted'|'cyan'}){
  return <span className={'admin-tools-badge '+tone}>{children}</span>;
}
export function AdminStatCard({label,value,icon:Icon,color='#FF2D78'}:{label:string;value:string|number;icon:LucideIcon;color?:string}){
  return <div className="admin-tools-stat"><div><Icon size={16} color={color}/><span>{label}</span></div><strong>{value}</strong></div>;
}
