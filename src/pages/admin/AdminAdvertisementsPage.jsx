import { useEffect, useState } from "react";
import {
  FaBullhorn,
  FaEdit,
  FaImage,
  FaPlus,
  FaTrash,
  FaUpload,
} from "react-icons/fa";
import {
  AdminApiError,
  createAdvertisement,
  deleteAdvertisement,
  getAdminAdvertisements,
  getAdminErrorMessage,
  removeAdvertisementImage,
  updateAdvertisement,
  updateAdvertisementStatus,
  uploadAdvertisementImage,
} from "../../services/adminApi";
import { useAdminAuth } from "../../context/useAdminAuth";
import "./Admin.css";

const PLACEMENTS = [
  { value: "comic_hero", label: "Hero Komik" },
  { value: "comic_middle", label: "Tengah Komik" },
  { value: "comic_footer", label: "Footer Komik" },
];

const STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];

const emptyForm = {
  title: "",
  description: "",
  destination_url: "",
  placement: "comic_hero",
  sort_order: "0",
};

const getStatusLabel = (status) =>
  STATUSES.find((item) => item.value === status)?.label ?? status;

const AdminAdvertisementsPage = () => {
  const { refreshSession } = useAdminAuth();
  const [advertisements, setAdvertisements] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    placement: "",
  });
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setLoadError(null);

    getAdminAdvertisements(
      { ...filters, page, per_page: 15 },
      controller.signal
    )
      .then((response) => {
        if (!active) return;
        setAdvertisements(response.data);
        setMeta(response.meta);
      })
      .catch((error) => {
        if (error instanceof AdminApiError && error.status === 401) {
          void refreshSession();
          return;
        }
        if (active && !controller.signal.aborted) {
          setLoadError(error);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [filters, page, refreshKey, refreshSession]);

  const openCreateEditor = () => {
    setEditingAd(null);
    setForm(emptyForm);
    setFormError(null);
    setEditorOpen(true);
  };

  const openEditEditor = (advertisement) => {
    setEditingAd(advertisement);
    setForm({
      title: advertisement.title,
      description: advertisement.description ?? "",
      destination_url: advertisement.destination_url,
      placement: advertisement.placement,
      sort_order: String(advertisement.sort_order ?? 0),
    });
    setFormError(null);
    setEditorOpen(true);
  };

  const closeEditor = () => {
    if (saving) return;
    setEditorOpen(false);
    setEditingAd(null);
    setFormError(null);
  };

  const applyFilters = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setFilters({
      search: searchDraft.trim(),
      status: String(formData.get("status") ?? ""),
      placement: String(formData.get("placement") ?? ""),
    });
    setPage(1);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    setActionError(null);
    setSuccessMessage("");

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      destination_url: form.destination_url.trim(),
      placement: form.placement,
      sort_order: Number(form.sort_order),
    };

    try {
      if (editingAd) {
        await updateAdvertisement(editingAd.id, payload);
        setSuccessMessage("Perubahan iklan berhasil disimpan.");
      } else {
        await createAdvertisement({ ...payload, status: "draft" });
        setSuccessMessage("Iklan berhasil dibuat dalam status draft.");
      }
      setEditorOpen(false);
      setEditingAd(null);
      setRefreshKey((current) => current + 1);
    } catch (error) {
      if (error instanceof AdminApiError && error.status === 401) {
        void refreshSession();
        return;
      }
      setFormError(getAdminErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const runAction = async (advertisement, action, success) => {
    setBusyId(advertisement.id);
    setActionError(null);
    setSuccessMessage("");

    try {
      await action();
      setSuccessMessage(success);
      setRefreshKey((current) => current + 1);
    } catch (error) {
      if (error instanceof AdminApiError && error.status === 401) {
        void refreshSession();
        return;
      }
      setActionError(getAdminErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleImageUpload = (advertisement, event) => {
    const image = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!image) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(image.type)) {
      setActionError("Pilih gambar JPEG, PNG, atau WebP.");
      return;
    }
    if (image.size > 2 * 1024 * 1024) {
      setActionError("Ukuran gambar maksimal 2 MB.");
      return;
    }

    void runAction(
      advertisement,
      () => uploadAdvertisementImage(advertisement.id, image),
      "Banner berhasil diunggah."
    );
  };

  const handleStatusToggle = (advertisement) => {
    const nextStatus =
      advertisement.status === "active" ? "inactive" : "active";
    if (nextStatus === "active" && !advertisement.image_url) {
      setActionError("Unggah banner sebelum mengaktifkan iklan.");
      return;
    }

    void runAction(
      advertisement,
      () => updateAdvertisementStatus(advertisement.id, nextStatus),
      `Iklan berhasil diubah menjadi ${getStatusLabel(nextStatus).toLowerCase()}.`
    );
  };

  const handleImageRemove = (advertisement) => {
    if (!window.confirm(`Hapus banner untuk "${advertisement.title}"?`)) return;
    void runAction(
      advertisement,
      () => removeAdvertisementImage(advertisement.id),
      "Banner berhasil dihapus."
    );
  };

  const handleDelete = (advertisement) => {
    if (!window.confirm(`Hapus iklan "${advertisement.title}"?`)) return;
    void runAction(
      advertisement,
      () => deleteAdvertisement(advertisement.id),
      "Iklan berhasil dihapus."
    );
  };

  const retryLoad = () => setRefreshKey((current) => current + 1);
  const currentPage = meta?.current_page ?? page;
  const lastPage = meta?.last_page ?? 1;

  return (
    <section className="admin-ads" aria-labelledby="admin-ads-title">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Promosi di situs publik</p>
          <h1 id="admin-ads-title">Advertisement</h1>
          <p>Kelola banner untuk tiga posisi pada halaman komik.</p>
        </div>
        <button
          type="button"
          className="admin-button admin-button--primary"
          onClick={openCreateEditor}
        >
          <FaPlus aria-hidden="true" />
          Iklan baru
        </button>
      </div>

      <form className="admin-filters" onSubmit={applyFilters}>
        <label className="admin-filter-search">
          Cari judul
          <input
            type="search"
            name="search"
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            placeholder="Masukkan judul iklan"
          />
        </label>
        <label>
          Status
          <select name="status" defaultValue={filters.status}>
            <option value="">Semua status</option>
            {STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Posisi
          <select name="placement" defaultValue={filters.placement}>
            <option value="">Semua posisi</option>
            {PLACEMENTS.map((placement) => (
              <option key={placement.value} value={placement.value}>
                {placement.label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="admin-button admin-button--secondary">
          Terapkan
        </button>
      </form>

      {actionError && (
        <p className="admin-alert admin-alert--error" role="alert">
          {actionError}
        </p>
      )}
      {successMessage && (
        <p className="admin-alert admin-alert--success" role="status">
          {successMessage}
        </p>
      )}

      {loading && advertisements.length === 0 && (
        <div className="admin-empty" role="status">
          Memuat daftar iklan...
        </div>
      )}

      {loadError && (
        <div className="admin-alert admin-alert--error" role="alert">
          <span>{getAdminErrorMessage(loadError)}</span>
          <button
            type="button"
            className="admin-button admin-button--quiet"
            onClick={retryLoad}
          >
            Coba lagi
          </button>
        </div>
      )}

      {!loading && !loadError && advertisements.length === 0 && (
        <div className="admin-empty">
          <FaBullhorn aria-hidden="true" />
          <h2>Belum ada iklan</h2>
          <p>Buat iklan pertama. Data akan disimpan melalui Laravel API.</p>
          <button
            type="button"
            className="admin-button admin-button--primary"
            onClick={openCreateEditor}
          >
            <FaPlus aria-hidden="true" />
            Buat iklan
          </button>
        </div>
      )}

      {advertisements.length > 0 && (
        <div className={`admin-ad-list${loading ? " is-refreshing" : ""}`}>
          {advertisements.map((advertisement) => (
            <article className="admin-ad-card" key={advertisement.id}>
              <div className="admin-ad-card__image">
                {advertisement.image_url ? (
                  <img
                    src={advertisement.image_url}
                    alt={`Banner ${advertisement.title}`}
                  />
                ) : (
                  <span>
                    <FaImage aria-hidden="true" />
                    Belum ada banner
                  </span>
                )}
              </div>

              <div className="admin-ad-card__content">
                <div className="admin-ad-card__heading">
                  <div>
                    <span className={`admin-status admin-status--${advertisement.status}`}>
                      {getStatusLabel(advertisement.status)}
                    </span>
                    <h2>{advertisement.title}</h2>
                  </div>
                  <span className="admin-ad-card__order">
                    Urutan {advertisement.sort_order}
                  </span>
                </div>
                <p className="admin-ad-card__placement">
                  {PLACEMENTS.find((item) => item.value === advertisement.placement)?.label}
                  {advertisement.lifecycle_state
                    ? ` · ${advertisement.lifecycle_state}`
                    : ""}
                </p>
                {advertisement.description && (
                  <p className="admin-ad-card__description">
                    {advertisement.description}
                  </p>
                )}
                <a
                  className="admin-ad-card__destination"
                  href={advertisement.destination_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {advertisement.destination_url}
                </a>

                <div className="admin-ad-card__actions">
                  <button
                    type="button"
                    className="admin-button admin-button--secondary"
                    onClick={() => openEditEditor(advertisement)}
                    disabled={busyId === advertisement.id}
                  >
                    <FaEdit aria-hidden="true" />
                    Edit
                  </button>
                  <label className="admin-button admin-button--secondary admin-file-button">
                    <FaUpload aria-hidden="true" />
                    {advertisement.image_url ? "Ganti banner" : "Upload banner"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      aria-label={`Upload banner untuk ${advertisement.title}`}
                      onChange={(event) =>
                        handleImageUpload(advertisement, event)
                      }
                      disabled={busyId === advertisement.id}
                    />
                  </label>
                  {advertisement.image_url && (
                    <button
                      type="button"
                      className="admin-button admin-button--quiet"
                      onClick={() => handleImageRemove(advertisement)}
                      disabled={busyId === advertisement.id}
                    >
                      <FaImage aria-hidden="true" />
                      Hapus banner
                    </button>
                  )}
                  <button
                    type="button"
                    className="admin-button admin-button--quiet"
                    onClick={() => handleStatusToggle(advertisement)}
                    disabled={
                      busyId === advertisement.id ||
                      (advertisement.status !== "active" &&
                        !advertisement.image_url)
                    }
                    title={
                      advertisement.status !== "active" &&
                      !advertisement.image_url
                        ? "Upload banner sebelum mengaktifkan."
                        : undefined
                    }
                  >
                    {advertisement.status === "active"
                      ? "Nonaktifkan"
                      : "Aktifkan"}
                  </button>
                  <button
                    type="button"
                    className="admin-button admin-button--danger"
                    onClick={() => handleDelete(advertisement)}
                    disabled={busyId === advertisement.id}
                    aria-label={`Hapus iklan ${advertisement.title}`}
                  >
                    <FaTrash aria-hidden="true" />
                    Hapus iklan
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {meta && lastPage > 1 && (
        <nav className="admin-pagination" aria-label="Halaman daftar iklan">
          <button
            type="button"
            className="admin-button admin-button--secondary"
            disabled={currentPage <= 1 || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Sebelumnya
          </button>
          <span>
            Halaman {currentPage} dari {lastPage}
          </span>
          <button
            type="button"
            className="admin-button admin-button--secondary"
            disabled={currentPage >= lastPage || loading}
            onClick={() => setPage((current) => Math.min(lastPage, current + 1))}
          >
            Berikutnya
          </button>
        </nav>
      )}

      {editorOpen && (
        <div className="admin-modal-backdrop">
          <section
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-editor-title"
          >
            <div className="admin-modal__heading">
              <div>
                <p className="admin-eyebrow">
                  {editingAd ? "Perbarui data" : "Data baru"}
                </p>
                <h2 id="admin-editor-title">
                  {editingAd ? "Edit iklan" : "Buat iklan"}
                </h2>
              </div>
              <button
                type="button"
                className="admin-button admin-button--quiet"
                onClick={closeEditor}
                disabled={saving}
                aria-label="Tutup form"
              >
                Tutup
              </button>
            </div>

            {formError && (
              <p className="admin-alert admin-alert--error" role="alert">
                {formError}
              </p>
            )}

            <form className="admin-form admin-form--grid" onSubmit={handleSave}>
              <label className="admin-form__wide">
                Judul
                <input
                  type="text"
                  maxLength="150"
                  required
                  value={form.title}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="admin-form__wide">
                Deskripsi
                <textarea
                  rows="3"
                  maxLength="2000"
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="admin-form__wide">
                URL tujuan (HTTPS)
                <input
                  type="url"
                  required
                  maxLength="2048"
                  value={form.destination_url}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      destination_url: event.target.value,
                    }))
                  }
                  placeholder="https://..."
                />
              </label>
              <label>
                Posisi
                <select
                  value={form.placement}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      placement: event.target.value,
                    }))
                  }
                >
                  {PLACEMENTS.map((placement) => (
                    <option key={placement.value} value={placement.value}>
                      {placement.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Urutan
                <input
                  type="number"
                  min="0"
                  max="65535"
                  required
                  value={form.sort_order}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      sort_order: event.target.value,
                    }))
                  }
                />
              </label>
              {!editingAd && (
                <p className="admin-form__wide admin-form__note">
                  Iklan baru dibuat sebagai draft. Unggah banner dari daftar,
                  lalu aktifkan iklan.
                </p>
              )}
              <div className="admin-form__actions admin-form__wide">
                <button
                  type="button"
                  className="admin-button admin-button--secondary"
                  onClick={closeEditor}
                  disabled={saving}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="admin-button admin-button--primary"
                  disabled={saving}
                >
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
};

export default AdminAdvertisementsPage;
