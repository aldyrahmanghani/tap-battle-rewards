export default function SetupPage() {
  const domain = window.location.hostname;

  const secrets = [
    { name: "VITE_FIREBASE_API_KEY", key: "apiKey" },
    { name: "VITE_FIREBASE_AUTH_DOMAIN", key: "authDomain" },
    { name: "VITE_FIREBASE_PROJECT_ID", key: "projectId" },
    { name: "VITE_FIREBASE_STORAGE_BUCKET", key: "storageBucket" },
    { name: "VITE_FIREBASE_MESSAGING_SENDER_ID", key: "messagingSenderId" },
    { name: "VITE_FIREBASE_APP_ID", key: "appId" },
  ];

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
            Follow the steps below to connect your Firebase project and start playing.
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

          <Step n={4} title="Add your Replit domain to Auth">
            Firebase → Authentication → Settings → Authorized domains → Add:
            <code className="block mt-1 px-2 py-1 rounded bg-black/40 text-green-400 text-xs break-all">
              {domain}
            </code>
          </Step>

          <Step n={5} title="Get your web app credentials">
            Firebase → Project Settings ⚙️ → General → Your apps → Add web app → Register. Copy the{" "}
            <code className="text-purple-300">firebaseConfig</code> values.
          </Step>

          <Step n={6} title="Add secrets in Replit">
            Open the <strong className="text-white">🔒 Secrets</strong> tab in the Replit sidebar and add:
            <div className="mt-2 space-y-1">
              {secrets.map((s) => (
                <div key={s.name} className="flex items-center gap-2 font-mono text-xs">
                  <code className="text-green-400 bg-black/30 px-1.5 py-0.5 rounded">{s.name}</code>
                  <span className="text-white/40">←</span>
                  <code className="text-white/60">{s.key}</code>
                </div>
              ))}
            </div>
          </Step>

          <Step n={7} title="Restart the workflow">
            After adding all secrets, click <strong className="text-white">Restart</strong> in the workflow panel or
            simply refresh this page.
          </Step>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="w-full py-3 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-bold text-sm transition"
        >
          I've added the secrets — Reload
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
