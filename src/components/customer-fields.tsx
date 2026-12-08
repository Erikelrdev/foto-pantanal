import { Input } from "@/components/ui/input";
import type { CustomerData } from "@/lib/shopping-storage";

export function CustomerFields({ value, change, busy = false }: { value: CustomerData; change: (value: CustomerData) => void; busy?: boolean }) {
  return <>{([['name','Nome'],['phone','Telefone com DDD'],['email','E-mail']] as const).map(([key,label]) => <label key={key} className="grid gap-1 text-sm">{label}<Input required autoComplete={key === "name" ? "name" : key === "phone" ? "tel" : "email"} type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} maxLength={key === "name" ? 100 : key === "phone" ? 25 : 255} value={value[key]} disabled={busy} onChange={(e) => change({ ...value, [key]: e.target.value })} /></label>)}</>;
}