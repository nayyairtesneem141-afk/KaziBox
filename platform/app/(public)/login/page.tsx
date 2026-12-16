'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Input, Card, Badge, OtpInput } from '@kazibox/ui';
import { signInWithPassword } from '@/lib/auth';
import { createBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { useTranslation } from '@/lib/i18n';
import { platformConfig } from '@/config';
import { INITIAL_USERS } from '@/lib/storage';

export default function LoginPage() {
  const router = useRouter();
  const { t, language, setLanguage } = useTranslation();

  // Auth mode: 'phone' (Hadjir default) or 'email' (preserved working email/password)
  const [authMode, setAuthMode] = useState<'phone' | 'email'>('email');
  const [otpStep, setOtpStep] = useState<'input' | 'verify'>('input');

  // Phone OTP state
  const [countryCode, setCountryCode] = useState('+243');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);

  // Email/Password state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError(t('auth.errors.email_required'));
      return;
    }
    setError('');
    setIsLoading(true);

    const { error: loginError } = await signInWithPassword({ email, password });
    setIsLoading(false);

    if (loginError) {
      setError(loginError.message);
      return;
    }

    router.push('/dashboard');
  };

  const handleQuickLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setIsLoading(true);
    const { error: loginError } = await signInWithPassword({
      email: demoEmail,
      password: 'password123',
    });
    setIsLoading(false);
    if (!loginError) {
      router.push('/dashboard');
    }
  };

  const fullPhone = `${countryCode}${phoneNumber.replace(/\s+/g, '')}`;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.replace(/\D/g, '').length < 7) {
      setError(
        language === 'fr'
          ? 'Veuillez saisir un numéro de téléphone valide.'
          : 'Please enter a valid phone number.'
      );
      return;
    }

    setError('');
    if (!isSupabaseConfigured()) {
      setError(
        language === 'fr'
          ? 'La connexion par SMS nécessite la configuration d’un fournisseur SMS Supabase. Utilisez « Continuer avec mon e-mail ».'
          : 'SMS OTP requires Supabase Phone Provider configuration. Please use "Continue with email".'
      );
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createBrowserClient();
      if (!supabase) throw new Error('Supabase client unavailable');
      const { error: otpError } = await supabase.auth.signInWithOtp({ phone: fullPhone });
      if (otpError) {
        setError(
          `${otpError.message} — ${
            language === 'fr'
              ? 'Utilisez votre e-mail si le fournisseur SMS n’est pas encore activé.'
              : 'Use email sign-in if the SMS provider is not enabled yet.'
          }`
        );
        setIsLoading(false);
        return;
      }
      setOtpStep('verify');
      setResendSeconds(45);
    } catch (err: any) {
      setError(err?.message || 'Impossible d’envoyer le code SMS.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length < 6) return;
    setError('');
    setIsLoading(true);
    try {
      const supabase = createBrowserClient();
      if (!supabase) throw new Error('Supabase client unavailable');
      const { error: verifyErr } = await supabase.auth.verifyOtp({
        phone: fullPhone,
        token: otpCode,
        type: 'sms',
      });
      if (verifyErr) {
        setError(
          language === 'fr'
            ? 'Ce code n’est pas valide. Vérifiez le SMS ou demandez un nouveau code.'
            : 'This code is not valid. Check your SMS or request a new code.'
        );
        setIsLoading(false);
        return;
      }
      router.push('/onboarding');
    } catch (err: any) {
      setError(err?.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f3] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md flex items-center justify-between mb-4">
        <Link href="/" className="inline-flex items-center gap-2">
          <img
            src={platformConfig.logo}
            alt={platformConfig.platformName}
            className="h-9 w-auto object-contain"
          />
        </Link>
        <div className="flex items-center bg-white rounded-full p-1 border border-[rgba(38,38,38,0.08)] shadow-sm">
          <button
            type="button"
            onClick={() => setLanguage('fr')}
            className={`px-3 py-1 rounded-full text-xs font-extrabold transition-colors cursor-pointer ${
              language === 'fr' ? 'bg-[#075065] text-white' : 'text-[#6b6b6b]'
            }`}
          >
            FR
          </button>
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-3 py-1 rounded-full text-xs font-extrabold transition-colors cursor-pointer ${
              language === 'en' ? 'bg-[#075065] text-white' : 'text-[#6b6b6b]'
            }`}
          >
            EN
          </button>
        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Card padding="lg" className="space-y-5">
          {otpStep === 'verify' ? (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <h1 className="text-[24px] font-extrabold text-[#262626]">
                  {language === 'fr' ? 'Entrez le code reçu' : 'Enter the received code'}
                </h1>
                <p className="text-sm text-[#6b6b6b] mt-1">
                  {language === 'fr'
                    ? `Nous avons envoyé un code à 6 chiffres au ${fullPhone}.`
                    : `We sent a 6-digit code to ${fullPhone}.`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep('input');
                    setOtpCode('');
                    setError('');
                  }}
                  className="text-sm font-bold text-[#075065] hover:underline mt-2 cursor-pointer"
                >
                  {language === 'fr' ? 'Modifier le numéro →' : 'Change number →'}
                </button>
              </div>

              <OtpInput value={otpCode} onChange={setOtpCode} error={error || undefined} />

              <div className="text-xs font-semibold text-[#6b6b6b]">
                {resendSeconds > 0 ? (
                  <span>
                    {language === 'fr'
                      ? `Renvoyer le code dans 0:${resendSeconds < 10 ? '0' : ''}${resendSeconds}`
                      : `Resend code in 0:${resendSeconds < 10 ? '0' : ''}${resendSeconds}`}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-[#075065] font-bold hover:underline cursor-pointer"
                  >
                    {language === 'fr' ? 'Renvoyer le code' : 'Resend code'}
                  </button>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="lg"
                disabled={otpCode.length < 6}
                isLoading={isLoading}
              >
                {language === 'fr' ? 'Vérifier' : 'Verify'}
              </Button>
            </form>
          ) : (
            <>
              <div>
                <h1 className="text-[24px] font-extrabold text-[#262626]">
                  {language === 'fr' ? 'Bienvenue sur KaziBox' : 'Welcome to KaziBox'}
                </h1>
                <p className="text-sm text-[#6b6b6b] mt-1">{t('auth.login_subtitle')}</p>
              </div>

              {/* Mode Switcher: Email (active working flow) vs Phone OTP */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#f5f5f3]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('email');
                    setError('');
                  }}
                  className={`py-2 rounded-full text-xs font-extrabold transition-colors cursor-pointer ${
                    authMode === 'email' ? 'bg-[#075065] text-white' : 'text-[#6b6b6b]'
                  }`}
                >
                  {language === 'fr' ? 'E-mail' : 'Email'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('phone');
                    setError('');
                  }}
                  className={`py-2 rounded-full text-xs font-extrabold transition-colors cursor-pointer ${
                    authMode === 'phone' ? 'bg-[#075065] text-white' : 'text-[#6b6b6b]'
                  }`}
                >
                  {language === 'fr' ? 'Téléphone (SMS)' : 'Phone (SMS)'}
                </button>
              </div>

              {error && (
                <div className="p-3.5 rounded-[18px] bg-[#fbe6ee] text-[#b42318] text-sm font-semibold">
                  {error}
                </div>
              )}

              {authMode === 'phone' ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    <Input
                      label={language === 'fr' ? 'Indicatif' : 'Code'}
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                    />
                    <div className="col-span-2">
                      <Input
                        label={language === 'fr' ? 'Numéro de téléphone' : 'Phone number'}
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="81 234 5678"
                      />
                    </div>
                  </div>
                  <Button type="submit" variant="primary" fullWidth size="lg" isLoading={isLoading}>
                    {language === 'fr' ? 'Recevoir mon code' : 'Get my code'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    fullWidth
                    onClick={() => {
                      setAuthMode('email');
                      setError('');
                    }}
                  >
                    {language === 'fr' ? 'Continuer avec mon e-mail' : 'Continue with email'}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <Input
                    label={t('auth.email_label')}
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('auth.email_placeholder')}
                    autoComplete="email"
                  />

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[15px] font-medium text-[#262626]">
                        {t('auth.password_label')}
                      </label>
                      <Link
                        href="/forgot-password"
                        className="text-xs font-bold text-[#075065] hover:underline"
                      >
                        {t('auth.forgot_password_link')}
                      </Link>
                    </div>
                    <Input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('auth.password_placeholder')}
                      autoComplete="current-password"
                    />
                  </div>

                  <Button type="submit" variant="primary" fullWidth size="lg" isLoading={isLoading}>
                    {t('auth.login_button')}
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    fullWidth
                    onClick={() => {
                      setAuthMode('phone');
                      setError('');
                    }}
                  >
                    {language === 'fr' ? 'Continuer avec mon téléphone' : 'Continue with phone'}
                  </Button>
                </form>
              )}

              <div className="pt-4 border-t border-[rgba(38,38,38,0.08)] text-center">
                <p className="text-sm text-[#6b6b6b]">
                  {t('auth.no_account')}{' '}
                  <Link href="/register" className="font-bold text-[#075065] hover:underline">
                    {t('auth.register_link')}
                  </Link>
                </p>
              </div>
            </>
          )}
        </Card>

        {/* Quick Demo Switcher */}
        <div className="mt-6 bg-white p-4 rounded-[24px] border border-[rgba(38,38,38,0.08)]">
          <p className="text-xs font-extrabold text-[#6b6b6b] uppercase tracking-wider mb-3">
            {t('auth.demo_accounts_title')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {INITIAL_USERS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => handleQuickLogin(u.email)}
                className="flex items-center justify-between p-2.5 rounded-[16px] border border-[rgba(38,38,38,0.08)] hover:bg-[#f0f5ef] text-left transition-all min-h-[44px] cursor-pointer"
              >
                <div className="truncate pr-2">
                  <p className="text-xs font-bold text-[#262626] truncate">{u.name}</p>
                  <p className="text-[11px] text-[#6b6b6b] truncate">{u.email}</p>
                </div>
                <Badge
                  variant={
                    u.role === 'owner'
                      ? 'yellow'
                      : u.role === 'platform_admin'
                      ? 'purple'
                      : u.role === 'manager'
                      ? 'green'
                      : 'gray'
                  }
                  size="sm"
                >
                  {t(`roles.${u.role}`)}
                </Badge>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
