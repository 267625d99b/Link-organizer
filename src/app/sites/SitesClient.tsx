"use client";

import { useState, useCallback } from "react";
import AppLayout from "@/components/AppLayout";
import ConfirmModal from "@/components/ConfirmModal";
import ToastContainer, { showToast } from "@/components/Toast";
import { useRealtime } from "@/lib/useRealtime";
import { FiExternalLink, FiEdit2, FiTrash2, FiPlus, FiSearch, FiGlobe, FiGrid, FiList, FiRefreshCw, FiAlertCircle, FiCheckCircle } from "react-icons/fi";

function getDomain(url: string): string | null {
  try { return new URL(url).hostname.replace(/^www\./, ""); }
  catch { return null; }
}

function getFaviconUrl(url: string): string {
  const domain = getDomain(url);
  if (!domain) return "";
  return `https://${domain}/favicon.ico`;
}

const FALLBACK_SOURCES = [
  (domain: string) => `https://icons.duckduckgo.com/ip3/${domain}.ico`,
  (domain: string) => `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
];

function FaviconImage({ image, url }: { image: string; url: string }) {
  const [src, setSrc] = useState(image);
  const [fallbackIndex, setFallbackIndex] = useState(0);

  const domain = (() => {
    try { return new URL(url).hostname.replace(/^www\./, ""); }
    catch { return null; }
  })();

  const handleError = () => {
    if (domain && fallbackIndex < FALLBACK_SOURCES.length) {
      const nextSrc = FALLBACK_SOURCES[fallbackIndex](domain);
      setFallbackIndex(fallbackIndex + 1);
      setSrc(nextSrc);
    } else {
      setSrc("");
    }
  };

  if (!src) {
    return (
      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
        <FiGlobe size={14} className="text-gray-400" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt=""
      className="w-8 h-8 rounded-full flex-shrink-0"
      onError={handleError}
    />
  );
}

interface Category {
  id: number;
  name: string;
}

interface Site {
  id: number;
  name: string;
  url: string;
  description: string;
  image: string;
  category: Category | null;
  categoryId: number | null;
  createdAt: string;
}

export default function SitesClient({
  sites: initialSites,
  categories,
}: {
  sites: Site[];
  categories: Category[];
}) {
  const [sites, setSites] = useState<Site[]>(initialSites);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Site | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", url: "", description: "", image: "", categoryId: "" });
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [fetchingInfo, setFetchingInfo] = useState(false);
  const [checkingLinks, setCheckingLinks] = useState(false);
  const [linkResults, setLinkResults] = useState<Record<number, boolean> | null>(null);

  const filteredSites = sites
    .filter((s) => {
      const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
      const matchCategory = !filterCategory || s.categoryId === Number(filterCategory);
      return matchSearch && matchCategory;
    })
    .sort((a, b) => {
      if (sort === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

  const refreshSites = useCallback(async () => {
    const res = await fetch("/api/sites");
    const data = await res.json();
    setSites(data);
  }, []);

  useRealtime((event) => {
    const msgs: Record<string, string> = {
      site_added: `تمت إضافة موقع جديد: ${event.name}`,
      site_updated: `تم تعديل موقع: ${event.name}`,
      site_deleted: "تم حذف موقع",
      category_added: `تمت إضافة تصنيف: ${event.name}`,
      category_updated: `تم تعديل تصنيف: ${event.name}`,
      category_deleted: "تم حذف تصنيف",
    };
    if (msgs[event.type]) showToast(msgs[event.type]);
    refreshSites();
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", url: "", description: "", image: "", categoryId: "" });
    setShowModal(true);
  };

  const openEdit = (site: Site) => {
    setEditing(site);
    setForm({
      name: site.name,
      url: site.url,
      description: site.description,
      image: site.image,
      categoryId: site.categoryId?.toString() || "",
    });
    setShowModal(true);
  };

  let debounceTimer: ReturnType<typeof setTimeout>;

  const handleUrlChange = (url: string) => {
    setForm((prev) => ({ ...prev, url, image: prev.image || getFaviconUrl(url) }));
    clearTimeout(debounceTimer);
    if (!url || editing) return;
    debounceTimer = setTimeout(async () => {
      setFetchingInfo(true);
      try {
        const res = await fetch("/api/fetch-site-info", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!data.title && !data.description) return;
        setForm((prev) => ({
          ...prev,
          name: prev.name || data.title || "",
          description: prev.description || data.description || "",
          image: prev.image || data.image || getFaviconUrl(url),
        }));
        if (categories.length > 0) {
          const catRes = await fetch("/api/suggest-category", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ categories, title: data.title, description: data.description, url }),
          });
          const catData = await catRes.json();
          if (catData.suggestedId) {
            setForm((prev) => ({ ...prev, categoryId: String(catData.suggestedId) }));
          }
        }
      } catch {}
      setFetchingInfo(false);
    }, 1200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const image = form.image || getFaviconUrl(form.url);
    const body = { ...form, image, categoryId: form.categoryId ? Number(form.categoryId) : null };
    if (editing) {
      const res = await fetch(`/api/sites/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const updated = await res.json();
        setSites(sites.map((s) => (s.id === updated.id ? updated : s)));
      }
    } else {
      const res = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const created = await res.json();
        setSites([created, ...sites]);
      }
    }
    setShowModal(false);
  };

  const handleDelete = async (id: number) => {
    setDeleteTarget(id);
  };

  const confirmDelete = async () => {
    if (deleteTarget === null) return;
    const res = await fetch(`/api/sites/${deleteTarget}`, { method: "DELETE" });
    if (res.ok) {
      setSites(sites.filter((s) => s.id !== deleteTarget));
    }
    setDeleteTarget(null);
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-h1">المواقع</h1>
        <button onClick={openAdd} className="btn-primary">
          <FiPlus size={16} className="ml-1" />
          إضافة موقع
        </button>
      </div>

      <div className="card mb-6">
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px] relative">
            <FiSearch size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="بحث باسم الموقع..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 px-4 py-2 border border-gray-300 rounded-[100px] text-sm focus:outline-none focus:border-accent"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-[100px] text-sm focus:outline-none focus:border-accent"
          >
            <option value="">كل التصنيفات</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-[100px] text-sm focus:outline-none focus:border-accent"
          >
            <option value="newest">الأحدث أولاً</option>
            <option value="oldest">الأقدم أولاً</option>
          </select>
          <div className="flex gap-1 bg-gray-100 rounded-[100px] p-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-[100px] text-sm transition-all ${viewMode === "grid" ? "bg-white text-accent shadow-sm" : "text-gray-500 hover:text-text"}`}
            >
              <FiGrid size={16} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-[100px] text-sm transition-all ${viewMode === "list" ? "bg-white text-accent shadow-sm" : "text-gray-500 hover:text-text"}`}
            >
              <FiList size={16} />
            </button>
          </div>
          <button
            onClick={async () => {
              setCheckingLinks(true);
              setLinkResults(null);
              const res = await fetch("/api/check-links");
              const data = await res.json();
              const map: Record<number, boolean> = {};
              data.details.forEach((d: { id: number; ok: boolean }) => { map[d.id] = d.ok; });
              setLinkResults(map);
              setCheckingLinks(false);
            }}
            disabled={checkingLinks}
            className="px-4 py-2 border border-gray-300 rounded-[100px] text-sm text-text hover:bg-gray-50 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <FiRefreshCw size={14} className={checkingLinks ? "animate-spin" : ""} />
            {checkingLinks ? "جاري الفحص..." : "فحص الروابط"}
          </button>
        </div>
      </div>

      {linkResults && (
        <div className="flex items-center gap-4 mb-4 text-sm">
          <span className="flex items-center gap-1.5 text-green-600">
            <FiCheckCircle size={14} /> {Object.values(linkResults).filter(Boolean).length} شغال
          </span>
          <span className="flex items-center gap-1.5 text-red-500">
            <FiAlertCircle size={14} /> {Object.values(linkResults).filter((v) => !v).length} معطل
          </span>
          <button onClick={() => setLinkResults(null)} className="btn-link">إخفاء</button>
        </div>
      )}

      {filteredSites.length === 0 ? (
        <div className="card text-center py-12 text-gray-500">
          {search || filterCategory ? "لا توجد نتائج للبحث" : "لا توجد مواقع بعد. أضف موقعك الأول!"}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredSites.map((site) => (
            <a
              key={site.id}
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group card animate-slideUp p-5 flex flex-col items-center justify-center text-center gap-3 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer relative"
            >
              <FaviconImage image={site.image} url={site.url} />
              <div className="min-w-0">
                <p className="text-sm font-medium text-text truncate max-w-[140px]">{site.name}</p>
                {site.description && <p className="text-xs text-gray-400 line-clamp-1 mt-1">{site.description}</p>}
              </div>
              {site.category && (
                <span className="text-[10px] bg-[#0b57d0]/8 text-accent/80 px-2 py-0.5 rounded-full">{site.category.name}</span>
              )}
              {linkResults && linkResults[site.id] !== undefined && (
                <span className={`absolute top-2 right-2 w-2.5 h-2.5 rounded-full ${linkResults[site.id] ? "bg-green-500" : "bg-red-500"}`} />
              )}
              <div className="absolute top-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={(e) => { e.preventDefault(); openEdit(site); }} className="p-1.5 bg-white/90 backdrop-blur rounded-full shadow-sm hover:bg-white">
                  <FiEdit2 size={13} className="text-gray-500" />
                </button>
                <button onClick={(e) => { e.preventDefault(); handleDelete(site.id); }} className="p-1.5 bg-white/90 backdrop-blur rounded-full shadow-sm hover:bg-white">
                  <FiTrash2 size={13} className="text-red-400" />
                </button>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-right text-xs font-medium text-gray-500 px-5 py-3 w-[35%]">الموقع</th>
                <th className="text-right text-xs font-medium text-gray-500 px-5 py-3 w-[25%]">الرابط</th>
                <th className="text-right text-xs font-medium text-gray-500 px-5 py-3 w-[15%]">التصنيف</th>
                <th className="text-left text-xs font-medium text-gray-500 px-5 py-3 w-[25%]">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredSites.map((site) => (
                <tr key={site.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors last:border-0 animate-slideUp">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <FaviconImage image={site.image} url={site.url} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-text truncate">{site.name}</p>
                        {site.description && <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">{site.description}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <a href={site.url} target="_blank" rel="noopener noreferrer" className="text-xs text-accent hover:underline truncate block max-w-[200px]">
                      {site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                    </a>
                  </td>
                  <td className="px-5 py-4">
                    {site.category ? (
                      <span className="inline-flex items-center gap-1.5 text-xs bg-[#0b57d0]/8 text-accent px-3 py-1.5 rounded-full font-medium">
                        {site.category.name}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <a href={site.url} target="_blank" rel="noopener noreferrer" className="btn-primary !min-w-0 !min-h-0 !px-4 !py-1.5 text-xs">
                        فتح
                      </a>
                      <button onClick={() => openEdit(site)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <FiEdit2 size={15} className="text-gray-400" />
                      </button>
                      <button onClick={() => handleDelete(site.id)} className="p-2 hover:bg-red-50 rounded-full transition-colors">
                        <FiTrash2 size={15} className="text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 animate-fadeIn" onClick={() => setShowModal(false)}>
          <div className="card w-full max-w-lg mx-4 animate-slideUp" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-h3 mb-4">{editing ? "تعديل الموقع" : "إضافة موقع جديد"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm mb-1">اسم الموقع</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-[100px] text-sm focus:outline-none focus:border-accent" required />
              </div>
              <div className="relative">
                <label className="block text-sm mb-1">الرابط</label>
                <div className="relative">
                  <input type="url" value={form.url} onChange={(e) => handleUrlChange(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-[100px] text-sm focus:outline-none focus:border-accent" required />
                  {fetchingInfo && (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2">
                      <div className="w-4 h-4 border-2 border-gray-300 border-t-accent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
              </div>
              <div className="relative">
                <label className="block text-sm mb-1">التصنيف</label>
                <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-[100px] text-sm focus:outline-none focus:border-accent">
                  <option value="">بدون تصنيف</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {form.categoryId && !editing && (
                  <span className="absolute left-3 top-8 text-[10px] text-accent">مقترح تلقائي</span>
                )}
              </div>
              <div>
                <label className="block text-sm mb-1">الوصف</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-accent" rows={3} />
              </div>
              <div>
                <label className="block text-sm mb-1">صورة (رابط)</label>
                <input type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-[100px] text-sm focus:outline-none focus:border-accent" />
              </div>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">إلغاء</button>
                <button type="submit" className="btn-primary">{editing ? "حفظ التعديلات" : "إضافة"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title="حذف الموقع؟"
        message="لا يمكن التراجع عن هذا الإجراء."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppLayout>
  );
}
