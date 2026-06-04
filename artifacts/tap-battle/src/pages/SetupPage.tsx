import { FIREBASE_ENV_VARS } from "../config/firebase-env";

const ENV_FILE = "artifacts/tap-battle/.env";

export default function SetupPage() {
  const domain = window.location.hostname;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0618] px-5 py-8 overflow-y-auto">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <div className="text-5xl mb-3">⚔️</div>
          <h1 className="text-2xl font-black text-white">TAP BATTLE REWARDS</h1>
          <p className="text-yellow-400 font-semibold mt-1">Firebase Setup Required</p>
        </div>

        <div className="rounded-2xl border border-yellow-700/40 bg-yellow-900/10 p-4 text-sm text-yellow-300 space-y-1">
          <p className="font-bold">⚠️ Firebase credentials not found</p>
          <p className="text-yellow-300/70 text-xs">
            Create a local <code className="text-green-400">.env</code> file (see step 6), then restart{" "}
            <code className="text-green-400">pnpm dev</code>.
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <Step n={1} title="Create a Firebase project">
            Go to{" "}
            <a href="https://firebase.google.com" target="_blank" rel="noreferrer" className="text-purple-400 underline">
              firebase.google.com
            </a>{" "}
            → Add project → give it any name.
          </Step>

          <Step n={2} title="Enable Google Authentication">
            Firebase console → <strong className="text-white">Authentication</strong> → Sign-in method → enable{" "}
            <strong className="text-white">Google</strong>.
          </Step>

          <Step n={3} title="Enable Firestore Database">
            Firebase console → <strong className="text-white">Firestore Database</strong> → Create database →{" "}
            <strong className="text-white">Start in test mode</strong>.
          </Step>

          <Step n={4} title="Add localhost to Authorized domains">
            Firebase → Authentication → Settings → Authorized domains → ensure these are listed:
            <div className="mt-2 space-y-1">
              <code className="block px-2 py-1 rounded bg-black/40 text-green-400 text-xs">localhost</code>
              <code className="block px-2 py-1 rounded bg-black/40 text-green-400 text-xs break-all">
                {domain}
              </code>
            </div>
          </Step>

          <Step n={5} title="Get your web app credentials">
            Firebase → Project Settings ⚙️ → General → Your apps → Add web app → Register. Copy the{" "}
            <code className="text-purple-300">firebaseConfig</code> values.
          </Step>

          <Step n={6} title="Create local .env file">
            In the project folder, copy{" "}
            <code className="text-purple-300">.env.example</code> to{" "}
            <code className="text-green-400">{ENV_FILE}</code> and fill in your values:
            <div className="mt-2 space-y-1">
              {FIREBASE_ENV_VARS.map((s) => (
                <div key={s.name} className="flex items-center gap-2 font-mono text-xs flex-wrap">
                  <code className="text-green-400 bg-black/30 px-1.5 py-0.5 rounded">{s.name}</code>
                  <span className="text-white/40">←</span>
                  <code className="text-white/60">{s.configKey}</code>
                </div>
              ))}
            </div>
            <p className="mt-2 text-white/50 text-xs">
              Vite loads variables from <code className="text-green-400/80">{ENV_FILE}</code> at dev server start.
            </p>
          </Step>

          <Step n={7} title="Restart the dev server">
            Stop <code className="text-green-400">pnpm dev</code> (Ctrl+C), run{" "}
            <code className="text-green-400">pnpm dev</code> again, then reload this page.
          </Step>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="w-full py-3 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-bold text-sm transition"
        >
          I've added .env — Reload
        </button>
      </div>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 p-3 rounded-xl bg-white/4 border border-white/8">
      <div className="shrink-0 w-6 h-6 rounded-full bg-purple-700 flex items-center justify-center text-xs font-black text-white">
        {n}
      </div>
      <div>
        <div className="font-bold text-white text-sm">{title}</div>
        <div className="text-white/60 text-xs mt-0.5 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
