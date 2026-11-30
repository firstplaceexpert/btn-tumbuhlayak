'use client';

import React, { useState } from 'react';
import { DemoUser } from '../types';
import { DEMO_USERS } from '../data/nfcPropertyRegistry';
import { ARISAN_LOCATION_ZONES } from '../data/arisanLocations';
import { loginSchema, registerSchema } from '../lib/validation';
import { BtnLogo } from './BtnLogo';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Lock,
  Mail,
  Wifi,
  Users,
  TrendingUp,
  CheckCircle2,
  ShieldCheck,
  User,
  CreditCard,
  MapPin,
  Calendar,
  IdCard,
} from 'lucide-react';

interface LoginScreenProps {
  initialMode?: 'login' | 'register';
  preselectedZoneId?: string;
  allUsers?: DemoUser[];
  onBackToHome?: () => void;
  onLoginSuccess: (user: DemoUser, isNewRegistration?: boolean) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  initialMode = 'login',
  preselectedZoneId,
  allUsers = DEMO_USERS,
  onBackToHome,
  onLoginSuccess,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>(initialMode);
  const [regStep, setRegStep] = useState<1 | 2>(1);

  // Login state (default to Budi Santoso customer demo email)
  const defaultCustomer = allUsers.find((u) => u.role !== 'admin') || DEMO_USERS[0];
  const [email, setEmail] = useState(defaultCustomer.email);
  const [pin, setPin] = useState('123456');
  const [loginErrors, setLoginErrors] = useState<{ email?: string; pin?: string }>({});

  // Registration KYC state
  const defaultZoneId =
    preselectedZoneId && ARISAN_LOCATION_ZONES.some((z) => z.id === preselectedZoneId)
      ? preselectedZoneId
      : ARISAN_LOCATION_ZONES[0].id;

  const [regName, setRegName] = useState('');
  const [regNik, setRegNik] = useState('');
  const [regBirthPlace, setRegBirthPlace] = useState('');
  const [regBirthDate, setRegBirthDate] = useState('1997-06-15');
  const [hasBtnAccount, setHasBtnAccount] = useState(true);
  const [regBtnAccount, setRegBtnAccount] = useState('');
  const [regDomicileZoneId, setRegDomicileZoneId] = useState(defaultZoneId);
  const [regDomicileCity, setRegDomicileCity] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPin, setRegPin] = useState('');
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});

  const selectedRegZone =
    ARISAN_LOCATION_ZONES.find((z) => z.id === regDomicileZoneId) || ARISAN_LOCATION_ZONES[0];

  const handleSwitchMode = (nextMode: 'login' | 'register') => {
    setAuthMode(nextMode);
    setRegStep(1);
    setLoginErrors({});
    setRegErrors({});
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = loginSchema.safeParse({ email, pin });
    if (!parsed.success) {
      const nextErrs: { email?: string; pin?: string } = {};
      parsed.error.issues.forEach((iss) => {
        const key = iss.path[0] as 'email' | 'pin';
        if (key) nextErrs[key] = iss.message;
      });
      setLoginErrors(nextErrs);
      return;
    }

    setLoginErrors({});
    const matched = allUsers.find(
      (u) => u.email.toLowerCase() === parsed.data.email.toLowerCase()
    );

    if (matched) {
      onLoginSuccess({ ...matched });
    } else {
      const displayName = parsed.data.email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

      onLoginSuccess(
        {
          id: `user-${Date.now()}`,
          role: 'customer',
          email: parsed.data.email,
          name: displayName || 'Nasabah BTN',
          roleLabel: 'Peserta Arisan Aktif · Menunggu Undian',
          domicileCity: 'Bandung, Jawa Barat',
          domicileZoneId: 'jawa',
          lotteryStatus: 'menunggu',
          btnAccountNumber: '0026015004821901',
          arisanGroupName: 'Simulasi Klaster Jawa',
          arisanSlotNumber: 7,
          paidMonths: 10,
          totalCycleMonths: 185,
          monthlyContribution: 900000,
          hasReceivedUnit: false,
          assignedNfcUid: null,
        },
        true
      );
    }
  };

  // Validate Step 1 (Identity KYC) before advancing to Step 2
  const handleNextRegisterStep = () => {
    const cleanNik = regNik.replace(/\D/g, '');
    const step1Errs: Record<string, string> = {};

    if (regName.trim().length < 3) {
      step1Errs.name = 'Nama lengkap minimal 3 karakter sesuai KTP';
    }
    if (!/^\d{16}$/.test(cleanNik)) {
      step1Errs.nik = 'NIK harus tepat 16 digit angka sesuai KTP';
    }
    if (regBirthPlace.trim().length < 2) {
      step1Errs.birthPlace = 'Tempat lahir wajib diisi';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(regBirthDate)) {
      step1Errs.birthDate = 'Pilih tanggal lahir yang valid';
    } else {
      const year = parseInt(regBirthDate.slice(0, 4), 10);
      if (year < 1945 || year > 2008) {
        step1Errs.birthDate = 'Usia minimal 18 tahun untuk pendaftaran KPR BTN';
      }
    }

    if (Object.keys(step1Errs).length > 0) {
      setRegErrors(step1Errs);
      return;
    }

    setRegErrors({});
    setRegStep(2);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (regStep === 1) {
      handleNextRegisterStep();
      return;
    }

    const parsed = registerSchema.safeParse({
      name: regName,
      nik: regNik.replace(/\D/g, ''),
      birthPlace: regBirthPlace,
      birthDate: regBirthDate,
      hasBtnAccount,
      btnAccountNumber: regBtnAccount,
      domicileZoneId: regDomicileZoneId,
      domicileCity: regDomicileCity,
      email: regEmail,
      pin: regPin,
    });

    if (!parsed.success) {
      const nextErrs: Record<string, string> = {};
      parsed.error.issues.forEach((iss) => {
        const key = String(iss.path[0] || '');
        if (key && !nextErrs[key]) nextErrs[key] = iss.message;
      });
      setRegErrors(nextErrs);
      // If any Step 1 field failed, bring the user back to Step 1
      if (nextErrs.name || nextErrs.nik || nextErrs.birthPlace || nextErrs.birthDate) {
        setRegStep(1);
      }
      return;
    }

    setRegErrors({});
    const zone =
      ARISAN_LOCATION_ZONES.find((z) => z.id === parsed.data.domicileZoneId) ||
      ARISAN_LOCATION_ZONES[0];

    const cleanedAcc = parsed.data.hasBtnAccount
      ? (parsed.data.btnAccountNumber || '').replace(/[\s-]/g, '')
      : `00260150${String(Date.now()).slice(-8)}`;

    onLoginSuccess(
      {
        id: `user-${Date.now()}`,
        role: 'customer',
        email: parsed.data.email,
        name: parsed.data.name,
        nik: parsed.data.nik,
        birthPlace: parsed.data.birthPlace,
        birthDate: parsed.data.birthDate,
        btnAccountNumber: cleanedAcc,
        domicileCity: parsed.data.domicileCity,
        domicileZoneId: zone.id,
        lotteryStatus: 'menunggu',
        roleLabel: `Peserta Baru · ${zone.shortLabel}`,
        arisanGroupName: zone.clusterName,
        arisanSlotNumber: zone.registeredMembers + 1,
        paidMonths: 1,
        paidDays: 30,
        totalCycleMonths: Math.ceil(
          Math.ceil(zone.officialFlppPrice / zone.defaultDailyContribution) / 30
        ),
        monthlyContribution: zone.defaultDailyContribution * 30,
        hasReceivedUnit: false,
        assignedNfcUid: null,
      },
      true
    );
  };

  const quickDemoUsers = allUsers
    .filter(
      (u) =>
        u.id === 'admin-btn-01' ||
        u.id === 'user-budi' ||
        u.id === 'user-siti' ||
        u.id.startsWith('user-1')
    )
    .slice(0, 4);

  return (
    <div className="min-h-[100dvh] bg-frame flex flex-col lg:flex-row">
      {/* Compact Mobile & Tablet Top Brand Bar (Replaces tall desktop panel so ZERO wasted scroll!) */}
      <header className="lg:hidden btn-hero-surface text-white px-4 h-14 flex items-center justify-between gap-3 flex-shrink-0">
        <BtnLogo inverted size="sm" />
        {onBackToHome ? (
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-control bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Beranda</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-medium text-blue-50">
            <span className="w-1.5 h-1.5 rounded-full bg-ochre-gold" aria-hidden="true" />
            BTN Housingpreneur
          </span>
        )}
      </header>

      {/* Desktop-Only Left BTN Showcase Panel (Hidden on phone & portrait tablet) */}
      <section className="hidden lg:flex lg:w-[45%] xl:w-[43%] btn-hero-surface text-white px-10 xl:px-11 py-9 flex-col justify-between relative overflow-hidden">
        <div className="space-y-5 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <BtnLogo inverted size="lg" showTagline />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-medium text-white whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-ochre-gold flex-shrink-0" aria-hidden="true" />
              Housingpreneur Batch 3
            </span>
          </div>

          <div className="rounded-[16px] bg-[#F6F4EF] p-2.5 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.35)] max-w-md">
            <img
              src="/illustrations/hero-home-btn.jpg"
              alt="Ilustrasi keluarga muda Indonesia di depan rumah KPR BTN"
              className="w-full h-auto rounded-[11px] block"
            />
          </div>

          <div className="space-y-2 max-w-lg">
            <h1 className="font-display text-2xl xl:text-[26px] font-bold leading-snug tracking-tight text-white">
              {authMode === 'register'
                ? 'Satu langkah mudah menuju rumah BTN pertama Anda'
                : 'Dari arisan rumah kolektif menuju hunian tumbuh bernilai tinggi'}
            </h1>
            <p className="text-[13.5px] text-blue-100 leading-relaxed">
              {authMode === 'register'
                ? 'Lengkapi biodata nasabah agar sistem otomatis menyesuaikan klaster rumah subsidi dan plafon KPR FLPP sesuai domisili Anda.'
                : 'Ekosistem digital Bank BTN yang menghubungkan arisan harian, kartu kunci rumah NFC, dan editor denah rumah tumbuh.'}
            </p>
          </div>

          <div className="space-y-2 max-w-lg">
            <div className="p-3 rounded-card bg-white/10 border border-white/15 flex items-center gap-3">
              <div className="w-8 h-8 rounded-control bg-white text-brand flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="text-[13px] text-blue-50">
                <strong className="text-white">Arisan Harian 1 Rumah/Hari</strong> · wilayah otomatis sesuai domisili
              </div>
            </div>

            <div className="p-3 rounded-card bg-white/10 border border-white/15 flex items-center gap-3">
              <div className="w-8 h-8 rounded-control bg-btnred text-white flex items-center justify-center flex-shrink-0">
                <Wifi className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="text-[13px] text-blue-50">
                <strong className="text-white">Kartu Kunci Pintar NFC</strong> · verifikasi 2FA ala top-up e-Money
              </div>
            </div>

            <div className="p-3 rounded-card bg-white/10 border border-white/15 flex items-center gap-3">
              <div className="w-8 h-8 rounded-control bg-ochre-gold text-ink flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="text-[13px] text-blue-50">
                <strong className="text-white">Denah &amp; Nilai Rumah Tumbuh</strong> · rencanakan renovasi bertahap + RAB
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5 mt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-100 relative z-10">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-white" aria-hidden="true" />
            Portal nasabah · Rekening BTN
          </span>
          <span>PT Bank Tabungan Negara (Persero) Tbk</span>
        </div>
      </section>

      {/* Main Unified Authentication Card (Fits cleanly on a single phone screen!) */}
      <main className="flex-1 flex flex-col justify-start sm:justify-center items-center px-3.5 py-3.5 sm:px-6 sm:py-8 lg:px-10">
        <div
          className={`w-full ${
            authMode === 'register' ? 'max-w-[520px]' : 'max-w-[440px]'
          } bg-sheet border border-hairline rounded-[18px] sm:rounded-sheet p-4 sm:p-7 space-y-3.5 sm:space-y-5 shadow-[0_8px_28px_-14px_rgba(31,36,43,0.12)] transition-[max-width] duration-200`}
        >
          {/* Desktop Back Button + Unified Masuk/Daftar Switcher */}
          <div className="flex items-center justify-between gap-2.5">
            {onBackToHome ? (
              <button
                type="button"
                onClick={onBackToHome}
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-brand transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </button>
            ) : (
              <div className="hidden lg:block">
                <BtnLogo size="sm" />
              </div>
            )}

            <div
              className="w-full lg:w-auto grid grid-cols-2 lg:inline-flex bg-well p-1 rounded-[10px] border border-hairline"
              role="tablist"
              aria-label="Pilih masuk atau daftar akun baru"
            >
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'login'}
                onClick={() => handleSwitchMode('login')}
                className={`h-9 lg:h-8 px-3.5 rounded-[7px] text-xs font-semibold transition-colors ${
                  authMode === 'login'
                    ? 'bg-sheet text-brand border border-hairline shadow-[0_1px_2px_rgba(31,36,43,0.06)]'
                    : 'text-ink-secondary hover:text-ink border border-transparent'
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'register'}
                onClick={() => handleSwitchMode('register')}
                className={`h-9 lg:h-8 px-3.5 rounded-[7px] text-xs font-semibold transition-colors ${
                  authMode === 'register'
                    ? 'bg-sheet text-brand border border-hairline shadow-[0_1px_2px_rgba(31,36,43,0.06)]'
                    : 'text-ink-secondary hover:text-ink border border-transparent'
                }`}
              >
                Daftar Baru
              </button>
            </div>
          </div>

          <div className="space-y-0.5">
            <h2 className="font-display text-lg sm:text-xl font-bold text-ink leading-snug">
              {authMode === 'login'
                ? 'Masuk ke TumbuhLayak'
                : 'Daftar Peserta Arisan BTN'}
            </h2>
            <p className="text-xs sm:text-[13px] text-ink-secondary leading-snug">
              {authMode === 'login'
                ? 'Akses arisan rumah harian & verifikasi kartu kunci NFC Anda.'
                : regStep === 1
                ? 'Langkah 1 dari 2 · Lengkapi identitas sesuai KTP Anda.'
                : `Langkah 2 dari 2 · Domisili otomatis sinkron ke zona ${selectedRegZone.shortLabel}.`}
            </p>
          </div>

          {/* =============================================================== */}
          {/* MODE 1: COMPACT LOGIN FORM                                      */}
          {/* =============================================================== */}
          {authMode === 'login' ? (
            <>
              <form onSubmit={handleLoginSubmit} className="space-y-3 sm:space-y-4" noValidate>
                <div>
                  <label htmlFor="login-email" className="block text-xs sm:text-[13px] font-medium text-ink mb-1">
                    Email / ID Nasabah BTN
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.id"
                      className="w-full h-11 pl-10 pr-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm text-ink focus:border-brand focus:outline-none"
                    />
                  </div>
                  {loginErrors.email && (
                    <p className="mt-1 text-xs text-btnred flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                      {loginErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="login-pin" className="block text-xs sm:text-[13px] font-medium text-ink mb-1">
                    Kata sandi / PIN Akses
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="login-pin"
                      type="password"
                      autoComplete="current-password"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full h-11 pl-10 pr-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm text-ink focus:border-brand focus:outline-none"
                    />
                  </div>
                  {loginErrors.pin && (
                    <p className="mt-1 text-xs text-btnred flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                      {loginErrors.pin}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-control bg-brand hover:bg-brand-hover text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Masuk ke TumbuhLayak</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>

              {/* Compact 2-Column 1-Click Demo Personas (Fits on 1 phone screen without scrolling!) */}
              <div className="pt-3 border-t border-rule space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-secondary">
                  Akses cepat akun demo (1 klik)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {quickDemoUsers.map((demo, idx) => {
                    const isAdminDemo = demo.role === 'admin';
                    const isLastOdd =
                      idx === quickDemoUsers.length - 1 && quickDemoUsers.length % 2 === 1;
                    return (
                      <button
                        key={demo.id}
                        type="button"
                        onClick={() => onLoginSuccess({ ...demo })}
                        className={`text-left p-2.5 rounded-control border transition-colors flex flex-col justify-between gap-1 min-h-[60px] ${
                          isLastOdd ? 'col-span-2' : ''
                        } ${
                          isAdminDemo
                            ? 'border-btnred-border bg-btnred-soft/55 hover:bg-btnred-soft'
                            : 'border-hairline bg-well hover:border-brand-border hover:bg-brand-soft/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-ink truncate">
                            {demo.name.split(' ').slice(0, 2).join(' ')}
                          </span>
                          <ArrowRight
                            className={`w-3.5 h-3.5 flex-shrink-0 ${
                              isAdminDemo ? 'text-btnred' : 'text-brand'
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="flex items-center gap-1 flex-wrap">
                          {isAdminDemo ? (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-btnred text-white text-[10px] font-semibold">
                              <ShieldCheck className="w-2.5 h-2.5" aria-hidden="true" />
                              Admin BTN
                            </span>
                          ) : demo.hasReceivedUnit ? (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-positive-soft text-positive text-[10px] font-semibold">
                              <CheckCircle2 className="w-2.5 h-2.5" aria-hidden="true" />
                              Kartu NFC
                            </span>
                          ) : demo.lotteryStatus === 'terpilih-akad' ? (
                            <span className="px-1.5 py-0.5 rounded bg-ochre-soft text-ochre text-[10px] font-semibold">
                              Terpilih Akad
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-brand-soft text-brand text-[10px] font-semibold">
                              Peserta Arisan
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            /* ============================================================= */
            /* MODE 2: 2-STEP BANK KYC REGISTRATION WIZARD (NO LONG SCROLL!) */
            /* ============================================================= */
            <form onSubmit={handleRegisterSubmit} className="space-y-3 sm:space-y-3.5" noValidate>
              {/* Compact 2-Step Indicator */}
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setRegStep(1)}
                  className={`py-2 px-2.5 rounded-control border flex items-center justify-center gap-1.5 transition-colors ${
                    regStep === 1
                      ? 'bg-brand-soft border-brand text-brand'
                      : 'bg-positive-soft/60 border-positive-border text-positive'
                  }`}
                >
                  {regStep === 2 ? (
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="w-4 h-4 rounded-full bg-brand text-white text-[10px] flex items-center justify-center flex-shrink-0">
                      1
                    </span>
                  )}
                  <span className="truncate">Identitas KTP</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextRegisterStep}
                  className={`py-2 px-2.5 rounded-control border flex items-center justify-center gap-1.5 transition-colors ${
                    regStep === 2
                      ? 'bg-brand-soft border-brand text-brand'
                      : 'bg-well border-hairline text-ink-secondary hover:text-ink'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center flex-shrink-0 ${
                      regStep === 2 ? 'bg-brand text-white' : 'bg-hairline text-ink-secondary'
                    }`}
                  >
                    2
                  </span>
                  <span className="truncate">Domisili &amp; Akun</span>
                </button>
              </div>

              {regStep === 1 ? (
                <div className="space-y-3 animate-panel-enter">
                  {/* Nama Lengkap */}
                  <div>
                    <label htmlFor="reg-name" className="block text-xs font-medium text-ink mb-1">
                      Nama lengkap (sesuai KTP)
                    </label>
                    <div className="relative">
                      <User
                        className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="reg-name"
                        type="text"
                        autoComplete="name"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Contoh: Raka Pratama"
                        className="w-full h-11 pl-10 pr-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm text-ink focus:border-brand focus:outline-none"
                      />
                    </div>
                    {regErrors.name && (
                      <p className="mt-1 text-[11px] text-btnred">{regErrors.name}</p>
                    )}
                  </div>

                  {/* NIK */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="reg-nik" className="text-xs font-medium text-ink">
                        NIK (16 digit KTP)
                      </label>
                      <span className="text-[11px] font-mono text-ink-subtle">
                        {regNik.replace(/\D/g, '').length}/16
                      </span>
                    </div>
                    <div className="relative">
                      <IdCard
                        className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="reg-nik"
                        type="text"
                        inputMode="numeric"
                        maxLength={16}
                        value={regNik}
                        onChange={(e) => setRegNik(e.target.value.replace(/\D/g, '').slice(0, 16))}
                        placeholder="327501xxxxxxxxxx"
                        className="w-full h-11 pl-10 pr-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm font-mono tabular-nums text-ink focus:border-brand focus:outline-none"
                      />
                    </div>
                    {regErrors.nik && (
                      <p className="mt-1 text-[11px] text-btnred">{regErrors.nik}</p>
                    )}
                  </div>

                  {/* Tempat & Tanggal Lahir */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="reg-birthplace" className="block text-xs font-medium text-ink mb-1">
                        Tempat lahir
                      </label>
                      <input
                        id="reg-birthplace"
                        type="text"
                        value={regBirthPlace}
                        onChange={(e) => setRegBirthPlace(e.target.value)}
                        placeholder="Contoh: Makassar"
                        className="w-full h-11 px-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm text-ink focus:border-brand focus:outline-none"
                      />
                      {regErrors.birthPlace && (
                        <p className="mt-1 text-[11px] text-btnred">{regErrors.birthPlace}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="reg-birthdate" className="block text-xs font-medium text-ink mb-1">
                        Tanggal lahir
                      </label>
                      <div className="relative">
                        <Calendar
                          className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="reg-birthdate"
                          type="date"
                          value={regBirthDate}
                          onChange={(e) => setRegBirthDate(e.target.value)}
                          className="w-full h-11 pl-10 pr-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm font-mono text-ink focus:border-brand focus:outline-none"
                        />
                      </div>
                      {regErrors.birthDate && (
                        <p className="mt-1 text-[11px] text-btnred">{regErrors.birthDate}</p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextRegisterStep}
                    className="w-full h-11 rounded-control bg-brand hover:bg-brand-hover text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Lanjut ke Domisili &amp; Akun</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3 animate-panel-enter">
                  {/* Wilayah + Kota */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="reg-zone" className="block text-xs font-medium text-ink mb-1">
                        Wilayah domisili
                      </label>
                      <select
                        id="reg-zone"
                        value={regDomicileZoneId}
                        onChange={(e) => setRegDomicileZoneId(e.target.value)}
                        className="w-full h-10 px-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm text-ink focus:border-brand focus:outline-none"
                      >
                        {ARISAN_LOCATION_ZONES.map((z) => (
                          <option key={z.id} value={z.id}>
                            {z.shortLabel} · Rp {Math.round(z.officialFlppPrice / 1000000)} Jt
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="reg-city" className="block text-xs font-medium text-ink mb-1">
                        Kota / Kabupaten
                      </label>
                      <div className="relative">
                        <MapPin
                          className="w-3.5 h-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          id="reg-city"
                          type="text"
                          value={regDomicileCity}
                          onChange={(e) => setRegDomicileCity(e.target.value)}
                          placeholder={selectedRegZone.sampleCities.split(',')[0]}
                          className="w-full h-10 pl-9 pr-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm text-ink focus:border-brand focus:outline-none"
                        />
                      </div>
                      {regErrors.domicileCity && (
                        <p className="mt-1 text-[11px] text-btnred">{regErrors.domicileCity}</p>
                      )}
                    </div>
                  </div>

                  {/* Compact Rekening BTN Box */}
                  <div className="p-2.5 rounded-control bg-well border border-hairline space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="reg-btn-acc" className="text-xs font-medium text-ink">
                        Rekening Bank BTN
                      </label>
                      <button
                        type="button"
                        onClick={() => setHasBtnAccount((prev) => !prev)}
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border transition-colors ${
                          !hasBtnAccount
                            ? 'bg-positive-soft border-positive-border text-positive'
                            : 'bg-sheet border-control text-brand'
                        }`}
                      >
                        {hasBtnAccount ? 'Belum punya? Buat otomatis' : '✓ Buka otomatis'}
                      </button>
                    </div>

                    {hasBtnAccount ? (
                      <div className="relative">
                        <CreditCard
                          className="w-3.5 h-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          id="reg-btn-acc"
                          type="text"
                          inputMode="numeric"
                          maxLength={16}
                          value={regBtnAccount}
                          onChange={(e) => setRegBtnAccount(e.target.value.replace(/\D/g, '').slice(0, 16))}
                          placeholder="10–16 digit no. rekening BTN"
                          className="w-full h-10 pl-9 pr-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm font-mono tabular-nums text-ink focus:border-brand focus:outline-none"
                        />
                      </div>
                    ) : (
                      <div className="text-xs text-positive font-medium flex items-center gap-1.5 py-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                        <span>Rekening simulasi BTN otomatis dibuat setelah daftar.</span>
                      </div>
                    )}
                    {regErrors.btnAccountNumber && (
                      <p className="text-[11px] text-btnred">{regErrors.btnAccountNumber}</p>
                    )}
                  </div>

                  {/* Email + Kata Sandi */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="reg-email" className="block text-xs font-medium text-ink mb-1">
                        Email aktif
                      </label>
                      <div className="relative">
                        <Mail
                          className="w-3.5 h-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          id="reg-email"
                          type="email"
                          autoComplete="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="nama@email.id"
                          className="w-full h-10 pl-9 pr-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm text-ink focus:border-brand focus:outline-none"
                        />
                      </div>
                      {regErrors.email && (
                        <p className="mt-1 text-[11px] text-btnred">{regErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="reg-pin" className="block text-xs font-medium text-ink mb-1">
                        Kata sandi / PIN (min. 6)
                      </label>
                      <div className="relative">
                        <Lock
                          className="w-3.5 h-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          id="reg-pin"
                          type="password"
                          autoComplete="new-password"
                          value={regPin}
                          onChange={(e) => setRegPin(e.target.value)}
                          placeholder="Minimal 6 karakter"
                          className="w-full h-10 pl-9 pr-3 rounded-control border border-control bg-sheet text-[15px] sm:text-sm text-ink focus:border-brand focus:outline-none"
                        />
                      </div>
                      {regErrors.pin && (
                        <p className="mt-1 text-[11px] text-btnred">{regErrors.pin}</p>
                      )}
                    </div>
                  </div>

                  {/* Back + Submit Action Row */}
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setRegStep(1)}
                      className="h-11 px-3.5 rounded-control border border-control bg-sheet hover:bg-well text-ink text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Kembali</span>
                    </button>
                    <button
                      type="submit"
                      className="flex-1 h-11 px-4 rounded-control bg-brand hover:bg-brand-hover text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <span className="truncate">Daftar Klaster {selectedRegZone.shortLabel}</span>
                      <ArrowRight className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              <p className="text-[11px] text-ink-secondary leading-snug text-center">
                Mode simulasi demo · biodata hanya tersimpan lokal di browser Anda.
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};
