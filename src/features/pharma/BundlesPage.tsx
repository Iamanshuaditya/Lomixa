import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Check, CreditCard, Zap, Crown } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Card, StatCard } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency, cn } from '@/lib/utils';

export function BundlesPage() {
  const { currentUser, bundlePlans, bundlePurchases, purchaseBundle } = useStore();
  const { toast } = useToast();
  const [showCheckout, setShowCheckout] = useState<string | null>(null);

  if (!currentUser) return null;

  const myPurchases = bundlePurchases.filter(bp => bp.organizationId === currentUser.organizationId);
  const totalCredits = myPurchases.reduce((s, p) => s + p.creditsTotal, 0);
  const usedCredits = myPurchases.reduce((s, p) => s + p.creditsUsed, 0);
  const remainingCredits = totalCredits - usedCredits;
  const selectedPlan = bundlePlans.find(p => p.id === showCheckout);

  const handlePurchase = () => {
    if (!selectedPlan || !currentUser.organizationId) return;
    purchaseBundle({
      organizationId: currentUser.organizationId,
      planId: selectedPlan.id,
      creditsTotal: selectedPlan.credits,
      creditsUsed: 0,
      purchasedAt: new Date().toISOString().split('T')[0],
    });
    toast('success', 'Bundle Purchased!', `${selectedPlan.credits} credits have been added to your account`);
    setShowCheckout(null);
  };

  const planIcons = [<Zap className="w-6 h-6" />, <ShoppingBag className="w-6 h-6" />, <Crown className="w-6 h-6" />];

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Visit Bundles</h1>
        <p className="text-slate-500 mt-1">Purchase visit credits for your team</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total Credits" value={totalCredits} icon={<CreditCard className="w-5 h-5" />} color="primary" />
        <StatCard label="Used Credits" value={usedCredits} icon={<ShoppingBag className="w-5 h-5" />} color="amber" />
        <StatCard label="Remaining" value={remainingCredits} icon={<Zap className="w-5 h-5" />} color="emerald" />
      </div>

      <h2 className="text-lg font-semibold text-slate-900">Choose a Plan</h2>
      <div className="grid md:grid-cols-3 gap-6">
        {bundlePlans.map((plan, i) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -5 }}
            className={cn(
              'bg-white rounded-2xl border-2 p-6 relative overflow-hidden',
              plan.isPopular ? 'border-primary-500 shadow-lg shadow-primary-500/10' : 'border-slate-200'
            )}
          >
            {plan.isPopular && (
              <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-primary-500 text-white text-xs font-semibold">
                Most Popular
              </div>
            )}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-100 to-cyan-100 flex items-center justify-center text-primary-600 mb-4">
              {planIcons[i]}
            </div>
            <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {formatCurrency(plan.price)}
              <span className="text-sm font-normal text-slate-500"> / bundle</span>
            </p>
            <p className="text-primary-600 font-medium mt-1">{plan.credits} credits</p>

            <ul className="mt-6 space-y-3">
              {plan.features.map((feature, fi) => (
                <li key={fi} className="flex items-center gap-2 text-sm text-slate-600">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>

            <Button
              className="w-full mt-6"
              variant={plan.isPopular ? 'primary' : 'outline'}
              onClick={() => setShowCheckout(plan.id)}
            >
              Select Plan
            </Button>
          </motion.div>
        ))}
      </div>

      {/* Purchase History */}
      {myPurchases.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">Purchase History</h2>
          <div className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Plan</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Credits</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Used</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {myPurchases.map(p => {
                  const plan = bundlePlans.find(bp => bp.id === p.planId);
                  return (
                    <tr key={p.id} className="border-t border-slate-100">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{plan?.name || 'Unknown'}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{p.creditsTotal}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{p.creditsUsed}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{p.purchasedAt}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      <Modal isOpen={!!showCheckout} onClose={() => setShowCheckout(null)} title="Confirm Purchase" size="sm">
        {selectedPlan && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-primary-100 flex items-center justify-center">
              <ShoppingBag className="w-8 h-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">{selectedPlan.name} Plan</h3>
            <p className="text-3xl font-bold text-slate-900">{formatCurrency(selectedPlan.price)}</p>
            <p className="text-sm text-slate-500">{selectedPlan.credits} visit credits</p>
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => setShowCheckout(null)}>Cancel</Button>
              <Button className="flex-1" onClick={handlePurchase}>Purchase</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
