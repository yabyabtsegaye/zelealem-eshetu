import { FormEvent, useEffect, useRef, useState } from 'react';
import { X, Building2, Sprout, LogOut, Plus, Trash2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CoffeeGrade, CoffeeLot, ORIGIN_REGIONS, ProcessMethod } from '../data/coffeeLots';

export type AccountRole = 'buyer' | 'supplier';

export interface UserAccount {
  id: string;
  provider?: 'email' | 'google' | 'apple';
  role: AccountRole;
  fullName: string;
  email: string;
  password: string;
  organization: string;
  location: string; // Destination Port for buyer, Sourcing Region for supplier
  createdAt: string;
}

interface AuthDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  accounts: UserAccount[];
  onSignIn: (user: UserAccount) => void;
  onSignUp: (user: UserAccount) => void;
  onOAuthAuthenticated: (oauthUser: Omit<UserAccount, 'password'>) => void;
  onSignOut: () => void;
  sampleLots: CoffeeLot[];
  onRemoveSample: (lotId: string) => void;
  onClearSamples: () => void;
  onProceedToInquiry: () => void;
  supplierLots: CoffeeLot[];
  onAddSupplierLot: (lot: CoffeeLot) => void;
  onRemoveSupplierLot: (lotId: string) => void;
}

type CoffeeTypeOption =
  | 'Washed Specialty Arabica'
  | 'Sun-Dried Natural Arabica'
  | 'Anaerobic Micro-Lot'
  | 'Honey Process Arabica'
  | 'Commercial Green Arabica';

type AmountUnitOption = '60kg Bags' | 'Metric Tons (MT)' | '30kg Cartons';

export function AuthDrawer({
  isOpen,
  onClose,
  currentUser,
  accounts,
  onSignIn,
  onSignUp,
  onOAuthAuthenticated,
  onSignOut,
  sampleLots,
  onRemoveSample,
  onClearSamples,
  onProceedToInquiry,
  supplierLots,
  onAddSupplierLot,
  onRemoveSupplierLot,
}: AuthDrawerProps) {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [selectedRole, setSelectedRole] = useState<AccountRole>('buyer');

  // Auth form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [location, setLocation] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [oauthConnecting, setOauthConnecting] = useState<'google' | 'apple' | null>(null);

  // Supplier New Lot form fields
  const [lotName, setLotName] = useState('');
  const [coffeeType, setCoffeeType] = useState<CoffeeTypeOption>('Washed Specialty Arabica');
  const [supplierContact, setSupplierContact] = useState('');
  const [lotRegion, setLotRegion] = useState(ORIGIN_REGIONS[0].name);
  const [lotOriginDetail, setLotOriginDetail] = useState('');
  const [availableAmount, setAvailableAmount] = useState('120');
  const [amountUnit, setAmountUnit] = useState<AmountUnitOption>('60kg Bags');
  const [lotGrade, setLotGrade] = useState<CoffeeGrade>('Grade 1');
  const [lotAltitude, setLotAltitude] = useState('1,950–2,100 m');
  const [pricePerFeresula, setPricePerFeresula] = useState('18500');
  const [lotNotes, setLotNotes] = useState('Bergamot, Honey, Jasmine');
  const [supplierNotice, setSupplierNotice] = useState<string | null>(null);
  const [supplierError, setSupplierError] = useState<string | null>(null);

  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const syncOAuthStatus = async () => {
    try {
      const res = await fetch('/api/auth/status', { credentials: 'include' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        connected: boolean;
        user?: Omit<UserAccount, 'password'> | null;
      };
      if (data.connected && data.user) {
        onOAuthAuthenticated(data.user);
      }
    } catch {
      // Ignore transient check failure
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        popupRef.current = null;
        setOauthConnecting(null);
        setAuthError(null);
        syncOAuthStatus();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        setOauthConnecting(null);
        setAuthError(
          typeof event.data?.error === 'string'
            ? event.data.error
            : 'External sign-in failed.'
        );
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
  }, []);

  useEffect(() => {
    if (currentUser && currentUser.role === 'supplier') {
      setSupplierContact((prev) => (prev.trim() ? prev : currentUser.email));
      setLotOriginDetail((prev) => (prev.trim() ? prev : currentUser.location));
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const resetAuthForm = () => {
    setAuthError(null);
    setFullName('');
    setEmail('');
    setPassword('');
    setOrganization('');
    setLocation('');
  };

  const handleOAuthLogin = async (provider: 'google' | 'apple') => {
    setAuthError(null);
    setOauthConnecting(provider);

    try {
      const resp = await fetch(
        `/api/auth/url?provider=${provider}&role=${selectedRole}`,
        { credentials: 'include' }
      );
      const data = (await resp.json()) as {
        url?: string;
        error?: string;
        callbackUrl?: string;
      };

      if (!resp.ok || !data.url) {
        setOauthConnecting(null);
        const cbHint = data.callbackUrl ? ` Callback URL: ${data.callbackUrl}` : '';
        setAuthError((data.error || 'Unable to start sign-in flow.') + cbHint);
        return;
      }

      const popup = window.open(data.url, 'oauth_popup', 'width=600,height=700');
      if (!popup) {
        setOauthConnecting(null);
        setAuthError('Popups are blocked. Please allow popups for this site to sign in.');
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        setOauthConnecting(null);
        await syncOAuthStatus();
      }, 500);
    } catch {
      setOauthConnecting(null);
      setAuthError('Unable to reach authentication server.');
    }
  };

  const handleAuthSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(normalizedEmail)) {
      setAuthError('Please enter a valid business email address.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    if (authMode === 'signin') {
      const match = accounts.find(
        (acc) => acc.email.toLowerCase() === normalizedEmail && acc.role === selectedRole
      );
      if (!match) {
        setAuthError(
          `No ${selectedRole === 'buyer' ? 'Buyers' : 'Suppliers'} account found for this email. Switch to Create Account to register.`
        );
        return;
      }
      if (match.password !== password) {
        setAuthError('Incorrect password for this account.');
        return;
      }
      onSignIn(match);
      resetAuthForm();
      return;
    }

    if (fullName.trim().length < 2) {
      setAuthError('Please enter your full name.');
      return;
    }
    if (organization.trim().length < 2) {
      setAuthError(
        selectedRole === 'buyer'
          ? 'Please enter your roastery or importing company.'
          : 'Please enter your washing station or cooperative name.'
      );
      return;
    }
    if (location.trim().length < 2) {
      setAuthError(
        selectedRole === 'buyer'
          ? 'Please specify your destination port or country.'
          : 'Please specify your Ethiopian woreda or growing region.'
      );
      return;
    }

    const existing = accounts.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail && acc.role === selectedRole
    );
    if (existing) {
      setAuthError(
        `A ${selectedRole === 'buyer' ? 'Buyers' : 'Suppliers'} account with this email already exists. Please sign in.`
      );
      return;
    }

    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      provider: 'email',
      role: selectedRole,
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      organization: organization.trim(),
      location: location.trim(),
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    onSignUp(newUser);
    resetAuthForm();
  };

  const deriveProcessFromCoffeeType = (type: CoffeeTypeOption): ProcessMethod => {
    if (type === 'Anaerobic Micro-Lot') return 'Anaerobic';
    if (type === 'Sun-Dried Natural Arabica') return 'Natural';
    return 'Washed';
  };

  const handleCreateSupplierLot = (e: FormEvent) => {
    e.preventDefault();
    setSupplierNotice(null);
    setSupplierError(null);

    if (!currentUser) return;
    if (lotName.trim().length < 3) {
      setSupplierError('Please enter a coffee lot name (at least 3 characters).');
      return;
    }
    if (supplierContact.trim().length < 5) {
      setSupplierError('Please provide a valid supplier contact (phone or email).');
      return;
    }
    if (lotOriginDetail.trim().length < 2) {
      setSupplierError('Please specify the origin woreda or washing station zone.');
      return;
    }

    const numericAmount = Number(availableAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setSupplierError('Please enter a valid available amount greater than 0.');
      return;
    }

    const feresulaEtb = Number(pricePerFeresula);
    if (!Number.isFinite(feresulaEtb) || feresulaEtb <= 0) {
      setSupplierError('Please enter a valid price per feresula.');
      return;
    }

    const bagWeightKg = amountUnit === '30kg Cartons' ? 30 : 60;
    const bagsNum =
      amountUnit === 'Metric Tons (MT)'
        ? Math.max(1, Math.round((numericAmount * 1000) / 60))
        : Math.max(1, Math.round(numericAmount));

    const derivedProcess = deriveProcessFromCoffeeType(coffeeType);
    // Approximate USD/lb conversion from ETB per 17kg feresula for freight estimator compatibility
    const approxFobUsdLb = Math.max(2.0, Number((feresulaEtb / 130 / 37.4786).toFixed(2)));
    const parsedNotes = lotNotes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newLot: CoffeeLot = {
      id: `lot-sup-${Date.now()}`,
      lotCode: `ZE-${lotRegion.slice(0, 3).toUpperCase()}-${Math.floor(2700 + Math.random() * 299)}`,
      name: lotName.trim(),
      region: lotRegion,
      woreda: lotOriginDetail.trim(),
      washingStation: currentUser.organization,
      process: derivedProcess,
      grade: lotGrade,
      altitudeMasl: lotAltitude.trim() || '1,950–2,100 m',
      varietals: 'Ethiopian Heirloom',
      scaScore: lotGrade === 'Grade 1' ? 88.25 : lotGrade === 'Grade 2' ? 85.75 : 83.5,
      moisturePct: '11.0%',
      waterActivity: '0.55 aw',
      screenSize: '15–17',
      defectsPer300g: lotGrade === 'Grade 1' ? 2 : 5,
      bagsAvailable: bagsNum,
      bagWeightKg,
      fobPriceUsdLb: approxFobUsdLb,
      harvestWindow: 'Dec – Feb',
      shipmentReady: 'Booked for Cupping & Evaluation',
      dryingDays: derivedProcess === 'Washed' ? '12 days raised beds' : '19 days shaded beds',
      tastingNotes: parsedNotes.length > 0 ? parsedNotes : ['Floral', 'Citrus', 'Sweet Cacao'],
      cuppingScores: {
        fragrance: 8.7,
        acidity: 8.6,
        sweetness: 8.8,
        body: 8.5,
        cleanCup: 8.7,
        aftertaste: 8.6,
      },
      summary: `${coffeeType} from ${lotRegion} (${lotOriginDetail.trim()}) · ${numericAmount} ${amountUnit} · ${feresulaEtb.toLocaleString()} ETB/Feresula via ${currentUser.organization}.`,
      coffeeType,
      supplierContact: supplierContact.trim(),
      pricePerFeresulaEtb: feresulaEtb,
    };

    onAddSupplierLot(newLot);
    setLotName('');
    setSupplierNotice(
      `Lot ${newLot.lotCode} (${coffeeType} · ${feresulaEtb.toLocaleString()} ETB/Feresula) booked for cupping and evaluation.`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-drawer-title"
    >
      <div
        className="fixed inset-0 bg-[#141914]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#D7DDD1] flex flex-col justify-between shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-[#E1E5DC] flex items-center justify-between">
          <div>
            <h2 id="auth-drawer-title" className="font-display text-xl font-semibold text-[#161915]">
              {currentUser
                ? currentUser.role === 'buyer'
                  ? 'Buyers Account'
                  : 'Suppliers Account'
                : 'Partner Sign In'}
            </h2>
            <p className="text-xs text-[#525B51] mt-0.5">
              {currentUser
                ? `${currentUser.organization} · ${currentUser.location}`
                : 'Zelealem Eshetu Coffee Exporter Portal'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in drawer"
            className="p-2 rounded-md text-[#525B51] hover:bg-[#F7F8F5] hover:text-[#161915] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!currentUser ? (
            <div>
              {/* Account Role Selection: Buyers Account vs Suppliers Account */}
              <div className="mb-5">
                <span className="text-xs font-medium text-[#525B51] block mb-2">
                  Select Account Type
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('buyer');
                      setAuthError(null);
                    }}
                    className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      selectedRole === 'buyer'
                        ? 'border-[#3F6212] bg-[#F7F8F5]'
                        : 'border-[#E1E5DC] bg-white hover:border-[#C2CBB9]'
                    }`}
                  >
                    <Building2
                      className={`w-4 h-4 mb-2 ${
                        selectedRole === 'buyer' ? 'text-[#3F6212]' : 'text-[#525B51]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-[#161915] block">
                      Buyers Account
                    </span>
                    <span className="text-[11px] text-[#525B51] block mt-0.5">
                      Roasters &amp; importers
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('supplier');
                      setAuthError(null);
                    }}
                    className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      selectedRole === 'supplier'
                        ? 'border-[#3F6212] bg-[#F7F8F5]'
                        : 'border-[#E1E5DC] bg-white hover:border-[#C2CBB9]'
                    }`}
                  >
                    <Sprout
                      className={`w-4 h-4 mb-2 ${
                        selectedRole === 'supplier' ? 'text-[#3F6212]' : 'text-[#525B51]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-[#161915] block">
                      Suppliers Account
                    </span>
                    <span className="text-[11px] text-[#525B51] block mt-0.5">
                      Mills &amp; cooperatives
                    </span>
                  </button>
                </div>
              </div>

              {/* Mode Switch: Sign In vs Create Account */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#ECEFE8] rounded-lg mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setAuthError(null);
                  }}
                  className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    authMode === 'signin'
                      ? 'bg-white text-[#161915] shadow-xs'
                      : 'text-[#525B51] hover:text-[#161915]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthError(null);
                  }}
                  className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    authMode === 'signup'
                      ? 'bg-white text-[#161915] shadow-xs'
                      : 'text-[#525B51] hover:text-[#161915]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Social Sign-In Options: Google & Apple */}
              <div className="space-y-2.5 mb-5">
                <button
                  type="button"
                  onClick={() => handleOAuthLogin('google')}
                  disabled={oauthConnecting !== null}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 text-xs font-semibold bg-white text-[#161915] border border-[#D7DDD1] rounded-md hover:bg-[#F7F8F5] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>
                    {oauthConnecting === 'google'
                      ? 'Connecting Google...'
                      : `${authMode === 'signin' ? 'Sign in' : 'Sign up'} with Google`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOAuthLogin('apple')}
                  disabled={oauthConnecting !== null}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 text-xs font-semibold bg-[#161915] text-white border border-[#161915] rounded-md hover:bg-[#2A3127] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                  </svg>
                  <span>
                    {oauthConnecting === 'apple'
                      ? 'Connecting Apple...'
                      : `${authMode === 'signin' ? 'Sign in' : 'Sign up'} with Apple`}
                  </span>
                </button>
              </div>

              <div className="relative flex items-center py-2 mb-4">
                <div className="flex-grow border-t border-[#E1E5DC]" />
                <span className="shrink mx-3 text-[11px] text-[#525B51]">
                  or continue with business email
                </span>
                <div className="flex-grow border-t border-[#E1E5DC]" />
              </div>

              {authError && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-xs font-medium text-red-800 break-words"
                >
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-3.5" noValidate>
                {authMode === 'signup' && (
                  <>
                    <div>
                      <label
                        htmlFor="auth-fullname"
                        className="text-xs font-medium text-[#464E44] block mb-1"
                      >
                        Full Name *
                      </label>
                      <input
                        id="auth-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Dawit Bekele"
                        className="w-full px-3.5 py-2 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-org"
                        className="text-xs font-medium text-[#464E44] block mb-1"
                      >
                        {selectedRole === 'buyer'
                          ? 'Roastery / Importer Company *'
                          : 'Washing Station / Cooperative *'}
                      </label>
                      <input
                        id="auth-org"
                        type="text"
                        required
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder={
                          selectedRole === 'buyer'
                            ? 'e.g. Nordic Roast Collective'
                            : 'e.g. Gedeb Highland Farmers Union'
                        }
                        className="w-full px-3.5 py-2 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-loc"
                        className="text-xs font-medium text-[#464E44] block mb-1"
                      >
                        {selectedRole === 'buyer'
                          ? 'Destination Port / Country *'
                          : 'Ethiopian Woreda / Zone *'}
                      </label>
                      <input
                        id="auth-loc"
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder={
                          selectedRole === 'buyer'
                            ? 'e.g. Hamburg, Germany'
                            : 'e.g. Kochere, Yirgacheffe'
                        }
                        className="w-full px-3.5 py-2 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="auth-email" className="text-xs font-medium text-[#464E44] block mb-1">
                    Business Email *
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      selectedRole === 'buyer'
                        ? 'buying@roastery.com'
                        : 'station@ethiopiacoffee.et'
                    }
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="text-xs font-medium text-[#464E44] block mb-1"
                  >
                    Password *
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 text-sm font-semibold bg-[#3F6212] text-white rounded-md hover:bg-[#365314] transition-colors cursor-pointer mt-2"
                >
                  {authMode === 'signin'
                    ? `Sign In to ${selectedRole === 'buyer' ? 'Buyers' : 'Suppliers'} Account`
                    : `Create ${selectedRole === 'buyer' ? 'Buyers' : 'Suppliers'} Account`}
                </button>
              </form>
            </div>
          ) : currentUser.role === 'buyer' ? (
            /* Signed-In Buyers Dashboard inside Drawer */
            <div className="space-y-6">
              <div className="rounded-lg bg-[#F7F8F5] border border-[#E1E5DC] p-4">
                <p className="text-xs text-[#525B51] mb-0.5">
                  Signed in as Buyer
                  {currentUser.provider && currentUser.provider !== 'email'
                    ? ` · ${currentUser.provider === 'google' ? 'Google' : 'Apple'}`
                    : ''}
                </p>
                <p className="font-display text-base font-semibold text-[#161915]">
                  {currentUser.fullName}
                </p>
                <p className="text-xs text-[#464E44] mt-0.5">
                  {currentUser.email} · Port: {currentUser.location}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-base font-semibold text-[#161915]">
                    Your 300g Sample Box ({sampleLots.length})
                  </h3>
                  {sampleLots.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearSamples}
                      className="text-xs text-[#525B51] hover:text-[#161915] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {sampleLots.length === 0 ? (
                  <div className="rounded-lg border border-[#E1E5DC] bg-[#F7F8F5] p-5 text-center">
                    <p className="text-xs text-[#525B51] mb-3">
                      Add lots from the Harvest Explorer to build your cupping sample shipment.
                    </p>
                    <a
                      href="#lots"
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#161915] text-white rounded-md"
                    >
                      Browse Harvest Lots
                    </a>
                  </div>
                ) : (
                  <ul className="divide-y divide-[#E1E5DC] border border-[#E1E5DC] rounded-lg px-3">
                    {sampleLots.map((lot) => (
                      <li key={lot.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-mono text-[#3F6212]">{lot.lotCode}</p>
                          <p className="text-sm font-medium text-[#161915] truncate">{lot.name}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveSample(lot.id)}
                          aria-label={`Remove ${lot.name}`}
                          className="p-1.5 text-[#6B746A] hover:text-red-700 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {sampleLots.length > 0 && (
                <button
                  type="button"
                  onClick={onProceedToInquiry}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold bg-[#3F6212] text-white rounded-md hover:bg-[#365314] transition-colors cursor-pointer"
                >
                  <span>Dispatch Samples to {currentUser.location}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          ) : (
            /* Signed-In Suppliers Dashboard inside Drawer */
            <div className="space-y-5">
              <div className="rounded-lg bg-[#F7F8F5] border border-[#E1E5DC] p-4">
                <p className="text-xs text-[#525B51] mb-0.5">
                  Signed in as Supplier
                  {currentUser.provider && currentUser.provider !== 'email'
                    ? ` · ${currentUser.provider === 'google' ? 'Google' : 'Apple'}`
                    : ''}
                </p>
                <p className="font-display text-base font-semibold text-[#161915]">
                  {currentUser.fullName}
                </p>
                <p className="text-xs text-[#464E44] mt-0.5">
                  {currentUser.organization} · {currentUser.location}
                </p>
              </div>

              {supplierNotice && (
                <div
                  role="status"
                  className="p-3 rounded-lg bg-[#ECFCCB] border border-[#BEF264] text-xs text-[#1A2E05] flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#3F6212] shrink-0" aria-hidden="true" />
                  <span>{supplierNotice}</span>
                </div>
              )}

              {supplierError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
                >
                  {supplierError}
                </div>
              )}

              <form onSubmit={handleCreateSupplierLot} className="space-y-3.5" noValidate>
                <h3 className="font-display text-base font-semibold text-[#161915]">
                  Submit Coffee Lot Supply
                </h3>

                <div>
                  <label htmlFor="sup-lot-name" className="text-xs font-medium text-[#464E44] block mb-1">
                    Lot Name *
                  </label>
                  <input
                    id="sup-lot-name"
                    type="text"
                    required
                    value={lotName}
                    onChange={(e) => setLotName(e.target.value)}
                    placeholder="e.g. Uraga High Elevation Natural"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                  />
                </div>

                <div>
                  <label htmlFor="sup-coffee-type" className="text-xs font-medium text-[#464E44] block mb-1">
                    Coffee Type *
                  </label>
                  <select
                    id="sup-coffee-type"
                    value={coffeeType}
                    onChange={(e) => setCoffeeType(e.target.value as CoffeeTypeOption)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                  >
                    <option value="Washed Specialty Arabica">Washed Specialty Arabica</option>
                    <option value="Sun-Dried Natural Arabica">Sun-Dried Natural Arabica</option>
                    <option value="Anaerobic Micro-Lot">Anaerobic Micro-Lot</option>
                    <option value="Honey Process Arabica">Honey Process Arabica</option>
                    <option value="Commercial Green Arabica">Commercial Green Arabica</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sup-contact" className="text-xs font-medium text-[#464E44] block mb-1">
                    Supplier Contact (Phone / Email) *
                  </label>
                  <input
                    id="sup-contact"
                    type="text"
                    required
                    value={supplierContact}
                    onChange={(e) => setSupplierContact(e.target.value)}
                    placeholder="e.g. +251 911 240 800 · station@ethiopiacoffee.et"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sup-region" className="text-xs font-medium text-[#464E44] block mb-1">
                      Origin Region *
                    </label>
                    <select
                      id="sup-region"
                      value={lotRegion}
                      onChange={(e) => setLotRegion(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-[#D7DDD1] rounded-md text-[#161915]"
                    >
                      {ORIGIN_REGIONS.map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="sup-origin-detail" className="text-xs font-medium text-[#464E44] block mb-1">
                      Origin Woreda / Zone *
                    </label>
                    <input
                      id="sup-origin-detail"
                      type="text"
                      required
                      value={lotOriginDetail}
                      onChange={(e) => setLotOriginDetail(e.target.value)}
                      placeholder="e.g. Gedeb, Worka"
                      className="w-full px-2.5 py-2 text-xs bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sup-amount" className="text-xs font-medium text-[#464E44] block mb-1">
                      Available Amount *
                    </label>
                    <input
                      id="sup-amount"
                      type="number"
                      min={1}
                      step="any"
                      required
                      value={availableAmount}
                      onChange={(e) => setAvailableAmount(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                    />
                  </div>

                  <div>
                    <label htmlFor="sup-amount-unit" className="text-xs font-medium text-[#464E44] block mb-1">
                      Unit
                    </label>
                    <select
                      id="sup-amount-unit"
                      value={amountUnit}
                      onChange={(e) => setAmountUnit(e.target.value as AmountUnitOption)}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-[#D7DDD1] rounded-md text-[#161915]"
                    >
                      <option value="60kg Bags">60kg Bags</option>
                      <option value="Metric Tons (MT)">Metric Tons (MT)</option>
                      <option value="30kg Cartons">30kg Cartons</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="sup-feresula" className="text-xs font-medium text-[#464E44] block mb-1">
                    Price per Feresula (ETB / 17kg) *
                  </label>
                  <input
                    id="sup-feresula"
                    type="number"
                    step="50"
                    min={1}
                    required
                    value={pricePerFeresula}
                    onChange={(e) => setPricePerFeresula(e.target.value)}
                    placeholder="e.g. 18500"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sup-grade" className="text-xs font-medium text-[#464E44] block mb-1">
                      Grade
                    </label>
                    <select
                      id="sup-grade"
                      value={lotGrade}
                      onChange={(e) => setLotGrade(e.target.value as CoffeeGrade)}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-[#D7DDD1] rounded-md text-[#161915]"
                    >
                      <option value="Grade 1">Grade 1</option>
                      <option value="Grade 2">Grade 2</option>
                      <option value="Grade 3">Grade 3</option>
                      <option value="Grade 4">Grade 4</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="sup-alt" className="text-xs font-medium text-[#464E44] block mb-1">
                      Altitude
                    </label>
                    <input
                      id="sup-alt"
                      type="text"
                      value={lotAltitude}
                      onChange={(e) => setLotAltitude(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs font-mono bg-white border border-[#D7DDD1] rounded-md text-[#161915]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="sup-notes" className="text-xs font-medium text-[#464E44] block mb-1">
                    Tasting Notes (comma separated)
                  </label>
                  <input
                    id="sup-notes"
                    type="text"
                    value={lotNotes}
                    onChange={(e) => setLotNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D7DDD1] rounded-md text-[#161915]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-semibold bg-[#161915] text-white rounded-md hover:bg-[#2A3127] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Book for Cupping and Evaluation</span>
                </button>
              </form>

              {supplierLots.length > 0 && (
                <div className="pt-4 border-t border-[#E1E5DC]">
                  <h4 className="text-xs font-semibold text-[#161915] mb-2.5">
                    Booked for Cupping &amp; Evaluation ({supplierLots.length})
                  </h4>
                  <ul className="divide-y divide-[#E1E5DC] border border-[#E1E5DC] rounded-lg px-3">
                    {supplierLots.map((lot) => (
                      <li key={lot.id} className="py-2.5 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-mono text-[#3F6212]">
                            {lot.lotCode} · {lot.coffeeType ?? lot.process}
                          </p>
                          <p className="text-xs font-medium text-[#161915] truncate">{lot.name}</p>
                          <p className="text-[11px] text-[#525B51] font-mono tabular-nums">
                            {lot.region} ({lot.woreda}) · {lot.bagsAvailable} × {lot.bagWeightKg}kg
                            {lot.pricePerFeresulaEtb
                              ? ` · ${lot.pricePerFeresulaEtb.toLocaleString()} ETB/Feresula`
                              : ''}
                          </p>
                          {lot.supplierContact && (
                            <p className="text-[11px] text-[#464E44] truncate">
                              Contact: {lot.supplierContact}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveSupplierLot(lot.id)}
                          aria-label={`Remove ${lot.name}`}
                          className="p-1.5 text-[#6B746A] hover:text-red-700 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-[#E1E5DC] bg-[#F7F8F5] flex items-center justify-between">
          {currentUser ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#464E44] hover:text-[#161915] cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          ) : (
            <span className="text-xs text-[#525B51]">
              {accounts.length} registered partner {accounts.length === 1 ? 'account' : 'accounts'}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[#3F6212] hover:underline cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
