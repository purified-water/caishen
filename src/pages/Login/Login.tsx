import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/AuthLayout'
import { useLoginViewModel } from './Login.viewModel'

export function Login() {
  const { username, setUsername, password, setPassword, error, submitting, handleSubmit } =
    useLoginViewModel()

  return (
    <AuthLayout>
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-red-700">
            Welcome back
          </p>
          <h1 className="auth-title">Log in to Caishen</h1>
          <p className="mt-2 text-sm text-slate-500">
            Continue to your personal finance overview.
          </p>
        </div>

        <div className="space-y-1">
          <label htmlFor="login-username" className="text-sm font-medium text-slate-700">
            Username
          </label>
          <input
            id="login-username"
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="login-password" className="text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
        >
          {submitting ? "Logging in..." : "Log in"}
        </button>

        <p className="border-t border-slate-200 pt-5 text-sm text-slate-600">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-red-700 underline decoration-red-200 underline-offset-4"
          >
            Sign up
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
