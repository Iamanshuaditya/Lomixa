import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Plus, Search, Edit, Archive, Tag } from 'lucide-react';
import { useStore } from '@/store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

const categories = ['Cardiovascular', 'Neurology', 'Oncology', 'Dermatology', 'Endocrinology', 'Pulmonology', 'Gastroenterology', 'Immunology'];
const forms = ['Tablet', 'Capsule', 'Injectable', 'IV Infusion', 'Topical Cream', 'Inhaler', 'Syrup', 'Patch'];

export function ProductsPage() {
  const { currentUser, products, addProduct, updateProduct } = useStore();
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', category: '', form: '', description: '', indications: '', dosage: '' });

  if (!currentUser) return null;

  const myProducts = products.filter(p => (p.repId === currentUser.id || p.organizationId === currentUser.organizationId) && !p.isArchived);
  const archived = products.filter(p => (p.repId === currentUser.id || p.organizationId === currentUser.organizationId) && p.isArchived);

  const filtered = myProducts.filter(p => {
    if (!search) return true;
    return p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
  });

  const handleAdd = () => {
    addProduct({
      name: form.name, category: form.category, form: form.form,
      description: form.description, indications: form.indications, dosage: form.dosage,
      repId: currentUser.id, organizationId: currentUser.organizationId || '', isArchived: false,
    });
    toast('success', 'Product Added');
    setShowAdd(false);
    setForm({ name: '', category: '', form: '', description: '', indications: '', dosage: '' });
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="text-slate-500 mt-1">{myProducts.length} active products</p>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4" /> Add Product</Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500" />
      </div>

      {filtered.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((product, i) => (
            <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card hover>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-cyan-100 flex items-center justify-center">
                    <Package className="w-5 h-5 text-primary-600" />
                  </div>
                  <Badge variant="info">{product.category}</Badge>
                </div>
                <h3 className="font-semibold text-slate-900">{product.name}</h3>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">{product.description}</p>
                <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Tag className="w-3 h-3" /> {product.form}</span>
                  <span>{product.dosage}</span>
                </div>
                <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                  <Button variant="ghost" size="sm" onClick={() => toast('info', 'Edit coming soon')}><Edit className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => { updateProduct(product.id, { isArchived: true }); toast('info', 'Product Archived'); }}>
                    <Archive className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={<Package className="w-8 h-8" />} title="No products" description="Add products to attach to your visit bookings" action={{ label: 'Add Product', onClick: () => setShowAdd(true) }} />
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Product" size="md">
        <div className="space-y-4">
          <Input label="Product Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} options={categories.map(c => ({ value: c, label: c }))} />
            <Select label="Form" value={form.form} onChange={e => setForm({ ...form, form: e.target.value })} options={forms.map(f => ({ value: f, label: f }))} />
          </div>
          <Textarea label="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <Input label="Indications" value={form.indications} onChange={e => setForm({ ...form, indications: e.target.value })} />
          <Input label="Dosage" value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })} />
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Add Product</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
