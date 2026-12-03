import { SignInForm } from '@/components/sign-in-form';

export default function SignInPage() {
  return (
    <section className="panel" style={{ maxWidth: 420, margin: '40px auto' }}>
      <h2>Sign in</h2>
      <SignInForm />
      <p className="muted">Local accounts are listed in the README.</p>
    </section>
  );
}
