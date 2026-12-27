import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2, Mail, KeyRound } from 'lucide-react';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';

const emailSchema = z.string().email('Please enter a valid email address');
const passwordSchema = z.string().min(12, 'Password must be at least 12 characters');

type ResetMethod = 'link' | 'otp';

export default function Auth() {
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetMethod, setResetMethod] = useState<ResetMethod>('link');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  // Admin-only sign-in. Public self-registration is intentionally not offered
  // in the UI; accounts are provisioned by an existing administrator.
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const validateInputs = () => {
    try {
      emailSchema.parse(email);
      passwordSchema.parse(password);
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      }
      return false;
    }
  };

  const getSiteUrl = () => (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '');

  const handleSendReset = async () => {
    try {
      emailSchema.parse(email);
    } catch (error) {
      if (error instanceof z.ZodError) toast.error(error.errors[0].message);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${getSiteUrl()}/reset-password`,
      });
      if (error) {
        toast.error('Unable to send reset email. Please try again shortly.');
        return;
      }

      if (resetMethod === 'otp') {
        setOtpSent(true);
        toast.success('If an account exists for that email, a reset code/link has been sent.');
      } else {
        toast.success('If an account exists for that email, a password reset link is on its way.');
        setIsForgotPassword(false);
        setResetMethod('link');
        setOtpSent(false);
        setOtpCode('');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      emailSchema.parse(email);
    } catch (error) {
      if (error instanceof z.ZodError) toast.error(error.errors[0].message);
      return;
    }

    const token = otpCode.trim();
    if (!token) {
      toast.error('Enter the code from your email.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'recovery',
      });

      if (error) {
        toast.error('Invalid or expired code. Please try again or request a new one.');
        return;
      }

      toast.success('Code verified. Set your new password.');
      navigate('/reset-password');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isForgotPassword) {
      if (resetMethod === 'otp' && otpSent) {
        await handleVerifyOtp();
      } else {
        await handleSendReset();
      }
      return;
    }

    if (!validateInputs()) return;

    setLoading(true);

    try {
      const { error } = await signIn(email, password);
      if (error) {
        // Map all auth errors to safe, generic messages
        const safeMessage = error.message.includes('Invalid login credentials')
          ? 'Invalid email or password'
          : error.message.includes('Email not confirmed')
          ? 'Please confirm your email before signing in'
          : 'Authentication failed. Please try again.';
        toast.error(safeMessage);
      } else {
        toast.success('Welcome back!');
        navigate('/admin');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForgotState = () => {
    setIsForgotPassword(false);
    setResetMethod('link');
    setOtpSent(false);
    setOtpCode('');
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="bg-card/80 backdrop-blur-xl border-border/50">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-3xl font-display text-gradient">
              {isForgotPassword ? 'Reset Password' : 'Welcome Back'}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {isForgotPassword
                ? 'Choose how you want to reset your password.'
                : 'Sign in to access the admin panel'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isForgotPassword && (
                <div className="flex justify-end -mb-2">
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto px-0 text-sm"
                    onClick={() => { setIsForgotPassword(true); setResetMethod('link'); setOtpSent(false); setOtpCode(''); }}
                  >
                    Forgot password?
                  </Button>
                </div>
              )}

              {isForgotPassword && (
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={resetMethod === 'link' ? 'default' : 'outline'}
                    className="w-full"
                    onClick={() => { setResetMethod('link'); setOtpSent(false); setOtpCode(''); }}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Email link
                  </Button>
                  <Button
                    type="button"
                    variant={resetMethod === 'otp' ? 'default' : 'outline'}
                    className="w-full"
                    onClick={() => { setResetMethod('otp'); }}
                  >
                    <KeyRound className="h-4 w-4 mr-2" />
                    OTP code
                  </Button>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-secondary/50 border-border/50"
                />
              </div>

              {isForgotPassword && resetMethod === 'otp' && otpSent && (
                <div className="space-y-2">
                  <Label htmlFor="otp-code">Verification code</Label>
                  <Input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Enter the code from your email"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="bg-secondary/50 border-border/50"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter the recovery code from your email. If your email only contains a link, use the “Email link” option instead.
                  </p>
                </div>
              )}

              {!isForgotPassword && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="********"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-secondary/50 border-border/50 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                variant="hero"
                className="w-full"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isForgotPassword ? (
                  resetMethod === 'otp' ? (otpSent ? 'Verify code' : 'Send code') : 'Send reset link'
                ) : (
                  'Sign In'
                )}
              </Button>

              {isForgotPassword && resetMethod === 'otp' && otpSent && (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={loading}
                  onClick={handleSendReset}
                >
                  Resend code
                </Button>
              )}
            </form>

            {isForgotPassword && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={resetForgotState}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  Back to sign in
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
