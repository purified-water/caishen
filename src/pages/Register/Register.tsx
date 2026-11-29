import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/AuthLayout'
import { useRegisterViewModel } from './Register.viewModel'

export function Register() {
  const { username, setUsername, password, setPassword, error, submitting, handleSubmit } =
    useRegisterViewModel()

  return (
    <AuthLayout>
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-red-700">
            Get started
          </p>
          <h1 className="auth-title">Create your Caishen account</h1>
          <p className="mt-2 text-sm text-slate-500">
            Set up your account to start organizing your finances.
          </p>
        </div>

        <div className="space-y-1">
          <label htmlFor="register-username" className="text-sm font-medium text-slate-700">
            Username
          </label>
          <input
            id="register-username"
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="register-password" className="text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            id="register-password"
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
          {submitting ? "Creating account..." : "Sign up"}
        </button>

        <p className="border-t border-slate-200 pt-5 text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-red-700 underline decoration-red-200 underline-offset-4"
          >
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
