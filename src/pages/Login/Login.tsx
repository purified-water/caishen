import { Link } from 'react-router-dom'
import { useLoginViewModel } from './Login.viewModel'

export function Login() {
  const { username, setUsername, password, setPassword, error, submitting, handleSubmit } =
    useLoginViewModel()

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="app-surface w-full max-w-sm space-y-5 p-7 sm:p-8"
      >
        <div className="flex flex-col items-center gap-2">
          <img src="/ic-app-icon.png" alt="Caishen" className="h-16 w-16" />
          <h1 className="auth-title text-center">
            Log in to Caishen
          </h1>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700">Username</label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-red-600 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
        >
          {submitting ? "Logging in..." : "Log in"}
        </button>

        <p className="text-center text-sm text-slate-600">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-red-700 underline decoration-red-200 underline-offset-4"
          >
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
}
