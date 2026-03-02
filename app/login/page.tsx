import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground p-6 flex items-center justify-center">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-semibold">MJS Command Center</h1>
          <p className="text-sm text-foreground/70">Accedi al tuo dashboard</p>
        </div>
        
        <form action="/api/auth/login" method="post" className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium">Email</label>
            <input 
              type="email" 
              name="email"
              className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
              placeholder="tu@email.com"
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium">Password</label>
            <input 
              type="password" 
              name="password"
              className="w-full rounded-lg border border-black/10 dark:border-white/15 bg-transparent px-3 py-2"
              placeholder="••••••••"
              required
            />
          </div>
          
          <button 
            type="submit"
            className="w-full rounded-lg bg-foreground text-background py-2 font-medium"
          >
            Accedi
          </button>
        </form>
        
        <p className="text-xs text-center text-foreground/50">
          Demo: usa qualsiasi email/password per accedere
        </p>
      </div>
    </div>
  );
}
