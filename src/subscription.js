import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Purchases from 'react-native-purchases';
import * as cfg from './config';

const RC = cfg.REVENUECAT || {};
const ENT = RC.entitlement || 'premium';
const apiKey = () => (Platform.OS === 'ios' ? RC.ios : RC.android);
let configured = false;

// Tracks whether the signed-in person has an active yearly subscription (via RevenueCat).
export function usePremium(userId) {
  const enabled = !!apiKey();
  const [active, setActive] = useState(false), [pkg, setPkg] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const apply = info => setActive(!!info?.entitlements?.active?.[ENT]);

  useEffect(() => {
    if (!enabled) return undefined;
    if (!configured) { Purchases.configure({ apiKey: apiKey() }); configured = true; }
    const listener = info => apply(info);
    Purchases.addCustomerInfoUpdateListener(listener);
    (async () => {
      try {
        const o = await Purchases.getOfferings();
        setPkg(o.current?.annual || o.current?.availablePackages?.[0] || null);
        apply(await Purchases.getCustomerInfo());
      } catch (e) { setErr(e.message); }
    })();
    return () => { Purchases.removeCustomerInfoUpdateListener(listener); };
  }, [enabled]);

  // Tie purchases to the Supabase account so they follow the person across devices.
  useEffect(() => {
    if (!enabled || !configured) return;
    (async () => {
      try {
        if (userId) apply((await Purchases.logIn(userId)).customerInfo);
        else { if (!(await Purchases.isAnonymous())) await Purchases.logOut(); setActive(false); }
      } catch (e) { setErr(e.message); }
    })();
  }, [userId, enabled]);

  const buy = async () => {
    if (!pkg) return;
    setBusy(true); setErr('');
    try { apply((await Purchases.purchasePackage(pkg)).customerInfo); }
    catch (e) { if (!e.userCancelled) setErr(e.message); }
    setBusy(false);
  };
  const restore = async () => {
    setBusy(true); setErr('');
    try { apply(await Purchases.restorePurchases()); } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return { enabled, active, pkg, busy, err, buy, restore };
}
