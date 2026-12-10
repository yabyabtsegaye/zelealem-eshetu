/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { COFFEE_LOTS, CoffeeLot, ProcessMethod } from './data/coffeeLots';
import { Navbar } from './components/Navbar';
import { OriginHero } from './components/OriginHero';
import { HeritagePerformance } from './components/HeritagePerformance';
import { GlobalCoffeeMarket } from './components/GlobalCoffeeMarket';
import { LotExplorer } from './components/LotExplorer';
import { QualityLab } from './components/QualityLab';
import { ExportLogistics, SavedInquiry } from './components/ExportLogistics';
import { AuthDrawer, UserAccount } from './components/AuthDrawer';
import { Footer } from './components/Footer';

const SAMPLE_STORAGE_KEY = 'ze_coffee_sample_lots_v1';
const INQUIRY_STORAGE_KEY = 'ze_coffee_saved_inquiries_v1';
const ACCOUNTS_STORAGE_KEY = 'ze_coffee_accounts_v1';
const SESSION_STORAGE_KEY = 'ze_coffee_active_user_v1';
const SUPPLIER_LOTS_STORAGE_KEY = 'ze_coffee_supplier_lots_v1';

export default function App() {
  const [selectedRegionId, setSelectedRegionId] = useState<string>('yirgacheffe');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [processFilter, setProcessFilter] = useState<'All' | ProcessMethod>('All');
  const [gradeFilter, setGradeFilter] = useState<'All' | 'Specialty (G1–G2)' | 'Commercial (G3–G4)'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCuppingLotId, setActiveCuppingLotId] = useState<string>(COFFEE_LOTS[0].id);
  const [authDrawerOpen, setAuthDrawerOpen] = useState<boolean>(false);
  const [oauthUser, setOauthUser] = useState<UserAccount | null>(null);

  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    try {
      const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UserAccount[]) : [];
    } catch {
      return [];
    }
  });

  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [supplierLots, setSupplierLots] = useState<CoffeeLot[]>(() => {
    try {
      const raw = localStorage.getItem(SUPPLIER_LOTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CoffeeLot[]) : [];
    } catch {
      return [];
    }
  });

  const [sampleLotIds, setSampleLotIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAMPLE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [savedInquiries, setSavedInquiries] = useState<SavedInquiry[]>(() => {
    try {
      const raw = localStorage.getItem(INQUIRY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedInquiry[]) : [];
    } catch {
      return [];
    }
  });

  // Restore server-backed OAuth session (Google / Apple) if active
  useEffect(() => {
    fetch('/api/auth/status', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { connected?: boolean; user?: Omit<UserAccount, 'password'> | null } | null) => {
        if (data?.connected && data.user) {
          setOauthUser({ ...data.user, password: '' });
        }
      })
      .catch(() => {
        // Ignore offline/startup status fetch error
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage quota issues
    }
  }, [accounts]);

  useEffect(() => {
    try {
      if (currentUserId) {
        localStorage.setItem(SESSION_STORAGE_KEY, currentUserId);
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota issues
    }
  }, [currentUserId]);

  useEffect(() => {
    try {
      localStorage.setItem(SUPPLIER_LOTS_STORAGE_KEY, JSON.stringify(supplierLots));
    } catch {
      // Ignore storage quota issues
    }
  }, [supplierLots]);

  useEffect(() => {
    try {
      localStorage.setItem(SAMPLE_STORAGE_KEY, JSON.stringify(sampleLotIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [sampleLotIds]);

  useEffect(() => {
    try {
      localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(savedInquiries));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedInquiries]);

  const currentUser = useMemo(
    () => oauthUser ?? accounts.find((acc) => acc.id === currentUserId) ?? null,
    [oauthUser, accounts, currentUserId]
  );

  const allLots = useMemo(() => [...supplierLots, ...COFFEE_LOTS], [supplierLots]);

  const filteredLots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLots.filter((lot) => {
      if (regionFilter !== 'All' && lot.region !== regionFilter) return false;
      if (processFilter !== 'All' && lot.process !== processFilter) return false;
      if (
        gradeFilter === 'Specialty (G1–G2)' &&
        lot.grade !== 'Grade 1' &&
        lot.grade !== 'Grade 2'
      ) {
        return false;
      }
      if (
        gradeFilter === 'Commercial (G3–G4)' &&
        lot.grade !== 'Grade 3' &&
        lot.grade !== 'Grade 4'
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          lot.lotCode,
          lot.name,
          lot.region,
          lot.woreda,
          lot.washingStation,
          lot.tastingNotes.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allLots, regionFilter, processFilter, gradeFilter, searchQuery]);

  const sampleLots = useMemo(
    () => allLots.filter((lot) => sampleLotIds.includes(lot.id)),
    [allLots, sampleLotIds]
  );

  const handleToggleSampleLot = (lotId: string) => {
    setSampleLotIds((prev) =>
      prev.includes(lotId) ? prev.filter((id) => id !== lotId) : [...prev, lotId]
    );
  };

  const handleFilterLotsByRegion = (regionName: string) => {
    setRegionFilter(regionName);
    document.getElementById('lots')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInspectCupping = (lotId: string) => {
    setActiveCuppingLotId(lotId);
    document.getElementById('quality')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmitInquiry = (inquiry: SavedInquiry) => {
    setSavedInquiries((prev) => [inquiry, ...prev]);
  };

  const handleDeleteInquiry = (reference: string) => {
    setSavedInquiries((prev) => prev.filter((item) => item.reference !== reference));
  };

  const handleProceedFromDrawer = () => {
    setAuthDrawerOpen(false);
    document.getElementById('inquire')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSignIn = (user: UserAccount) => {
    setOauthUser(null);
    setCurrentUserId(user.id);
  };

  const handleSignUp = (user: UserAccount) => {
    setOauthUser(null);
    setAccounts((prev) => [user, ...prev]);
    setCurrentUserId(user.id);
  };

  const handleOAuthAuthenticated = (user: Omit<UserAccount, 'password'>) => {
    setCurrentUserId(null);
    setOauthUser({ ...user, password: '' });
  };

  const handleSignOut = async () => {
    setCurrentUserId(null);
    setOauthUser(null);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Ignore logout network error
    }
  };

  const handleAddSupplierLot = (lot: CoffeeLot) => {
    setSupplierLots((prev) => [lot, ...prev]);
  };

  const handleRemoveSupplierLot = (lotId: string) => {
    setSupplierLots((prev) => prev.filter((item) => item.id !== lotId));
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F8F5] text-[#161915]">
      <Navbar
        currentUser={currentUser}
        onOpenAuthDrawer={() => setAuthDrawerOpen(true)}
      />

      <main className="flex-1">
        <OriginHero
          selectedRegionId={selectedRegionId}
          onSelectRegion={setSelectedRegionId}
          onFilterLotsByRegion={handleFilterLotsByRegion}
        />

        <HeritagePerformance />

        <GlobalCoffeeMarket />

        <LotExplorer
          lots={filteredLots}
          selectedRegionFilter={regionFilter}
          onRegionFilterChange={setRegionFilter}
          selectedProcessFilter={processFilter}
          onProcessFilterChange={setProcessFilter}
          selectedGradeFilter={gradeFilter}
          onGradeFilterChange={setGradeFilter}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          sampleLotIds={sampleLotIds}
          onToggleSampleLot={handleToggleSampleLot}
          onInspectCupping={handleInspectCupping}
          activeCuppingLotId={activeCuppingLotId}
        />

        <QualityLab
          lots={allLots}
          activeLotId={activeCuppingLotId}
          onSelectLot={setActiveCuppingLotId}
          onAddSample={handleToggleSampleLot}
          sampleLotIds={sampleLotIds}
        />

        <ExportLogistics
          lots={allLots}
          sampleLots={sampleLots}
          savedInquiries={savedInquiries}
          onSubmitInquiry={handleSubmitInquiry}
          onDeleteInquiry={handleDeleteInquiry}
        />
      </main>

      <Footer />

      <AuthDrawer
        isOpen={authDrawerOpen}
        onClose={() => setAuthDrawerOpen(false)}
        currentUser={currentUser}
        accounts={accounts}
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
        onOAuthAuthenticated={handleOAuthAuthenticated}
        onSignOut={handleSignOut}
        sampleLots={sampleLots}
        onRemoveSample={handleToggleSampleLot}
        onClearSamples={() => setSampleLotIds([])}
        onProceedToInquiry={handleProceedFromDrawer}
        supplierLots={supplierLots}
        onAddSupplierLot={handleAddSupplierLot}
        onRemoveSupplierLot={handleRemoveSupplierLot}
      />
    </div>
  );
}
