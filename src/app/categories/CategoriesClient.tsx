"use client";

import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import ConfirmModal from "@/components/ConfirmModal";
import { FiPlus, FiEdit2, FiTrash2 } from "react-icons/fi";

interface CategoryWithCount {
  id: number;
  name: string;
  _count: { sites: number };
}

export default function CategoriesClient({
  categories: initialCategories,
}: {
  categories: CategoryWithCount[];
}) {
  const [categories, setCategories] = useState<CategoryWithCount[]>(initialCategories);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<CategoryWithCount | null>(null);
  const [name, setName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const openAdd = () => {
    setEditing(null);
    setName("");
    setShowModal(true);
  };

  const openEdit = (cat: CategoryWithCount) => {
    setEditing(cat);
    setName(cat.name);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      const res = await fetch(`/api/categories/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        setCategories(categories.map((c) => (c.id === editing.id ? { ...c, name } : c)));
      }
    } else {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        const created = await res.json();
        setCategories([...categories, { ...created, _count: { sites: 0 } }]);
      }
    }
    setShowModal(false);
  };

  const handleDelete = async (id: number) => {
    setDeleteTarget(id);
  };

  const confirmDelete = async () => {
    if (deleteTarget === null) return;
    const res = await fetch(`/api/categories/${deleteTarget}`, { method: "DELETE" });
    if (res.ok) {
      setCategories(categories.filter((c) => c.id !== deleteTarget));
    }
    setDeleteTarget(null);
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-h1">التصنيفات</h1>
        <button onClick={openAdd} className="btn-primary">
          <FiPlus size={16} className="ml-1" />
          إضافة تصنيف
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="card text-center py-12 text-gray-500">لا توجد تصنيفات بعد. أضف تصنيفك الأول!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="card flex items-center justify-between animate-slideUp">
              <div>
                <h3 className="font-medium">{cat.name}</h3>
                <p className="text-sm text-gray-500">{cat._count.sites} موقع</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(cat)} className="p-1.5 hover:bg-gray-100 rounded-full">
                  <FiEdit2 size={14} className="text-gray-500" />
                </button>
                <button onClick={() => handleDelete(cat.id)} className="p-1.5 hover:bg-gray-100 rounded-full">
                  <FiTrash2 size={14} className="text-red-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 animate-fadeIn" onClick={() => setShowModal(false)}>
          <div className="card w-full max-w-md mx-4 animate-slideUp" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-h3 mb-4">{editing ? "تعديل التصنيف" : "إضافة تصنيف جديد"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm mb-1">اسم التصنيف</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-[100px] text-sm focus:outline-none focus:border-accent" required />
              </div>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">إلغاء</button>
                <button type="submit" className="btn-primary">{editing ? "حفظ" : "إضافة"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title="حذف التصنيف؟"
        message="لا يمكن التراجع عن هذا الإجراء."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppLayout>
  );
}
